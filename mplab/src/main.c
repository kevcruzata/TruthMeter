/*
 * main.c - TruthMeter Polygraph Firmware
 * Board: Digilent Basys MX3 (PIC32MX370F512L)
 *
 * UART Protocol (115200 baud):
 *   TX -> "ADC,BPM,TEMP,STATE\n" every 20 ms (50 Hz)
 *   RX <- 'R' = Calibrate (10s), 'S' = Start Live Test, 'P' = Pause,
 *         'D' = Download Flash Data, 'E' = Erase Flash
 */

#include <stdint.h>
#include <stdio.h>
#include "ADC_Sensors.h"
#include "GPIO_RgbLed.h"
#include "I2C_Accel.h"
#include "PWM_Audio.h"
#include "SPI_Flash.h"
#include "SYS_Config.h"
#include "TMR_Sampling.h"
#include "UART_Serial.h"
#include "PMP_Lcd.h"

// System states (matching Web UI badges)
#define STATE_IDLE 0        // Waiting / Ready
#define STATE_CALIBRATING 1 // 10-second baseline calibration
#define STATE_CALM 2        // Live test: Truth / Calm
#define STATE_STRESS 3      // Live test: Lie / Stress
#define STATE_MOTION 4      // Movement detected by accelerometer

// Flash logging settings (4 bytes per sample, max 1200 samples = 24s at 50 Hz)
#define MAX_FLASH_SAMPLES 1200
#define BYTES_PER_SAMPLE 4

static uint8_t current_state = STATE_IDLE;
static uint16_t calib_ticks = 0;

// Baseline values locked after 10s calibration
static float baseline_bpm = 72.0f;
static float baseline_temp = 32.0f;
static float calib_bpm_sum = 0.0f;
static float calib_temp_sum = 0.0f;

// Simple pulse peak detection variables
static uint16_t ticks_since_beat = 0;
static uint8_t pulse_high = 0;
static uint8_t current_bpm = 72;

// Flash storage tracking
static uint32_t flash_sample_count = 0;

// Saves 1 sample (4 bytes: ADC_H, ADC_L, BPM, STATE) into SPI Flash
static void LogSampleToFlash(uint16_t adc, uint8_t bpm, uint8_t state) {
  if (flash_sample_count >= MAX_FLASH_SAMPLES)
    return;

  uint32_t addr = flash_sample_count * BYTES_PER_SAMPLE;
  uint8_t packet[4];
  packet[0] = (uint8_t)((adc >> 8) & 0xFF);
  packet[1] = (uint8_t)(adc & 0xFF);
  packet[2] = bpm;
  packet[3] = state;

  SPI_WritePage(addr, packet, 4);
  flash_sample_count++;
}

// Sends all saved Flash samples to the Web UI over UART
static void DownloadFlashToPC(void) {
  char line[48];
  uint32_t i;

  UART_SendString("FLASH_START\n");
  for (i = 0; i < flash_sample_count; i++) {
    uint32_t addr = i * BYTES_PER_SAMPLE;
    uint16_t adc = ((uint16_t)SPI_ReadByte(addr) << 8) | SPI_ReadByte(addr + 1);
    uint8_t bpm = SPI_ReadByte(addr + 2);
    uint8_t st = SPI_ReadByte(addr + 3);

    sprintf(line, "%u,%u,%.1f,%u\n", adc, bpm, baseline_temp, st);
    UART_SendString(line);
  }
  UART_SendString("FLASH_END\n");
}

// Erases the first 2 sectors (8 KB) of Flash for a new recording
static void ClearFlashStorage(void) {
  SPI_EraseSector4K(0x000000);
  SPI_EraseSector4K(0x001000);
  flash_sample_count = 0;
}

// Updates BPM using a simple threshold crossing on the B29 pulse signal
static void UpdateBpm(uint16_t adc_pulse) {
    static uint16_t sig_max = 0;
    static uint16_t sig_min = 1023;
    static uint8_t  beat_detected = 0;
    static uint16_t ticks_since_beat = 0;

    ticks_since_beat++;

    // Slowly decay max and min so the envelope adapts to finger placement
    if (sig_max > 0) sig_max--;
    if (sig_min < 1023) sig_min++;

    if (adc_pulse > sig_max) sig_max = adc_pulse;
    if (adc_pulse < sig_min) sig_min = adc_pulse;

    uint16_t amplitude = (sig_max > sig_min) ? (sig_max - sig_min) : 0;
    uint16_t thresh_high = sig_min + (amplitude * 3) / 5; // 60% up
    uint16_t thresh_low  = sig_min + (amplitude * 2) / 5; // 40% up

    // Require at least 15 ADC counts of pulse swing and 300 ms refractory period (max 200 BPM)
    if (amplitude >= 15 && adc_pulse > thresh_high && !beat_detected && ticks_since_beat >= 15) {
        beat_detected = 1;

        if (ticks_since_beat <= 100) { // Valid range: 30 to 200 BPM
            uint16_t instant_bpm = 3000U / ticks_since_beat; // 60s / (ticks * 0.02s)
            current_bpm = (uint16_t)((current_bpm * 3U + instant_bpm) / 4U); // Smooth average
        }
        ticks_since_beat = 0;
    } else if (adc_pulse < thresh_low) {
        beat_detected = 0;
    }
}

// Handles single-character commands received from the Web UI
static void HandleCommands(void) {
  while (UART_HasData()) {
    char cmd = UART_GetChar();

    if (cmd == 'R') { // Calibra (10 seconds)
      current_state = STATE_CALIBRATING;
      calib_ticks = 0;
      calib_bpm_sum = 0.0f;
      calib_temp_sum = 0.0f;
      GPIO_RgbSetColor(0, 0, 1); // Blue
      PWM_AudioBeep(800, 80);
    } else if (cmd == 'S') { // Avvia (Start live test)
      current_state = STATE_CALM;
      ClearFlashStorage();
      GPIO_RgbSetColor(0, 1, 0); // Green
      PWM_AudioBeep(1000, 80);
    } else if (cmd == 'P') { // Pausa / Stop
      current_state = STATE_IDLE;
      GPIO_RgbSetColor(0, 0, 0); // Off
    } else if (cmd == 'D') {     // Scarica Flash
      DownloadFlashToPC();
    } else if (cmd == 'E') { // Cancella Flash
      ClearFlashStorage();
    }
  }
}

int main(void) {
  char tx_line[48];

  // 1. Initialize all peripherals
  GPIO_RgbInit();
  TMR_Init50Hz();
  UART_Init(115200);
  ADC_Init();
  SPI_FlashInit();
  I2C_AccelInit();
  PWM_AudioInit();

  // 2. Enable multi-vector interrupts (required for Timer1 and UART4)
  INTCONbits.MVEC = 1;
  __builtin_enable_interrupts();

  // Startup beep & brief green flash
  GPIO_RgbSetColor(0, 1, 0);
  PWM_AudioBeep(1200, 100);
  TMR_DelayMs(200);
  GPIO_RgbSetColor(0, 0, 0);

  PMP_LcdInit();
  PMP_LcdPrintAt(0, 0, "TruthMeter Ready");
  PMP_LcdPrintAt(1, 0, "Waiting USB...  ");

  // 3. Main loop (runs sensor work every 20 ms = 50 Hz)
  while (1) {
    HandleCommands();

    if (tmr_ready_20ms) {
      tmr_ready_20ms = 0;

      // Read sensors
      uint16_t adc_pulse = ADC_ReadRaw(ADC_PIN_PULSE);
      float temp_c = ADC_ReadTempCelsius();
      uint8_t moving = I2C_AccelDetectMotion(150);

      UpdateBpm(adc_pulse);

      // State machine logic
      if (current_state == STATE_CALIBRATING) {
        calib_bpm_sum += (float)current_bpm;
        calib_temp_sum += temp_c;
        calib_ticks++;

        // Stop automatically after 10 seconds (500 ticks at 50 Hz)
        if (calib_ticks >= 500) {
          baseline_bpm = calib_bpm_sum / 500.0f;
          baseline_temp = calib_temp_sum / 500.0f;
          current_state = STATE_IDLE; // Wait for user to click 'Avvia'
          GPIO_RgbSetColor(0, 1, 1);  // Cyan = Ready
          PWM_AudioBeep(1500, 120);
        }
      } else if (current_state == STATE_CALM || current_state == STATE_STRESS ||
                 current_state == STATE_MOTION) {
        if (moving) {
          current_state = STATE_MOTION;
          GPIO_RgbSetColor(1, 1, 0); // Yellow = Motion
        } else if ((float)current_bpm > (baseline_bpm + 12.0f) ||
                   temp_c < (baseline_temp - 0.5f)) {
          current_state = STATE_STRESS;
          GPIO_RgbSetColor(1, 0, 0); // Red = Stress / Lie
        } else {
          current_state = STATE_CALM;
          GPIO_RgbSetColor(0, 1, 0); // Green = Calm / Truth
        }

        // Log live test data to SPI Flash
        LogSampleToFlash(adc_pulse, current_bpm, current_state);
      }

      // Send live packet to Web UI: "ADC,BPM,TEMP,STATE\n"
      sprintf(tx_line, "%u,%u,%.1f,%u\n", adc_pulse, current_bpm, temp_c,
              current_state);
      UART_SendString(tx_line);

      // Outputs on LCD
      static uint8_t lcd_ticks = 0;
      if (++lcd_ticks >= 15) {
        lcd_ticks = 0;
        char lcd_line[17];
        const char *st_txt = (current_state == STATE_CALIBRATING) ? "CALIBRA"
                             : (current_state == STATE_CALM)      ? "VERITA "
                             : (current_state == STATE_STRESS)    ? "BUGIA  "
                             : (current_state == STATE_MOTION)    ? "MOTO   "
                                                                  : "PRONTO ";

        sprintf(lcd_line, "Stato: %-9s", st_txt);
        PMP_LcdPrintAt(0, 0, lcd_line);

        sprintf(lcd_line, "BPM:%3u T:%4.1fC ", current_bpm, temp_c);
        PMP_LcdPrintAt(1, 0, lcd_line);
      }
    }
  }

  return 0;
}
