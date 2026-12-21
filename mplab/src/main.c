// main.c - TruthMeter (lie detector)
//
// sends to PC every 20 ms: "ADC,BPM,TEMP,STATE\n"
// commands from PC: R = calibrate (10 s), S = start test, P = pause,
//                   D = download flash, E = erase flash

#include <p32xxxx.h>
#include <stdint.h>
#include <stdio.h>
#include "ADC_Sensors.h"
#include "GPIO_RgbLed.h"
#include "I2C_Accel.h"
#include "PWM_Audio.h"
#include "SPI_Flash.h"
#include "TMR_Sampling.h"
#include "UART_Serial.h"
#include "PMP_Lcd.h"

// Clock and config bits for Basys MX3 (SYSCLK = 80 MHz, PBCLK = 20 MHz)
#pragma config FSRSSEL = PRIORITY_7     // shadow register set priority
#pragma config PMDL1WAY = OFF           // allow peripheral disable changes
#pragma config IOL1WAY = OFF            // allow multiple pin remaps

#pragma config FPLLIDIV = DIV_2         // 8 MHz crystal / 2 = 4 MHz
#pragma config FPLLMUL = MUL_20         // 4 MHz * 20 = 80 MHz
#pragma config FPLLODIV = DIV_1         // keep 80 MHz CPU clock

#pragma config FNOSC = PRIPLL           // use external crystal with PLL
#pragma config FSOSCEN = OFF            // secondary oscillator off
#pragma config IESO = OFF
#pragma config POSCMOD = XT             // crystal mode
#pragma config OSCIOFNC = OFF
#pragma config FPBDIV = DIV_4           // peripheral clock = 80 / 4 = 20 MHz
#pragma config FCKSM = CSDCMD
#pragma config WDTPS = PS1048576
#pragma config WINDIS = OFF
#pragma config FWDTEN = OFF             // watchdog off

#pragma config DEBUG = OFF
#pragma config JTAGEN = OFF             // disable JTAG to free GPIO pins
#pragma config ICESEL = ICS_PGx1        // debugger channel 1
#pragma config PWP = OFF
#pragma config BWP = OFF
#pragma config CP = OFF

#define SYSCLK_HZ 80000000UL
#define PBCLK_HZ  20000000UL

// states (same numbers as the web page)
#define STATE_IDLE 0        // waiting
#define STATE_CALIBRATING 1 // 10 s calibration
#define STATE_CALM 2        // truth
#define STATE_STRESS 3      // lie
#define STATE_MOTION 4      // board is moving

// 4 bytes per sample, 1200 samples = 24 s
#define MAX_FLASH_SAMPLES 1200
#define BYTES_PER_SAMPLE 4

static uint8_t current_state = STATE_IDLE;
static uint16_t calib_ticks = 0;

// normal values saved after calibration
static float baseline_bpm = 72.0f;
static float baseline_temp = 32.0f;
static float calib_bpm_sum = 0.0f;
static float calib_temp_sum = 0.0f;

// pulse variables
static uint16_t ticks_since_beat = 0;
static uint8_t pulse_high = 0;
static uint8_t current_bpm = 72;

// how many samples are saved in flash
static uint32_t flash_sample_count = 0;

// save one sample (ADC high, ADC low, BPM, state) in flash
static void LogSampleToFlash(uint16_t adc, uint8_t bpm, uint8_t state) {
  if (flash_sample_count >= MAX_FLASH_SAMPLES) // flash area is full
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

// send all saved samples to the PC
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

// erase the first 8 KB of flash for a new recording
static void ClearFlashStorage(void) {
  SPI_EraseSector4K(0x000000);
  SPI_EraseSector4K(0x001000);
  flash_sample_count = 0;
}

// find heart beats in the pulse signal and update the BPM
static void UpdateBpm(uint16_t adc_pulse) {
    static int32_t  dc_avg = 0;
    static uint8_t  initialized = 0;
    static uint8_t  beat_detected = 0;
    static uint16_t ticks_since_beat = 0;

    ticks_since_beat++;

    // first time or bad reading: reset the average
    if (!initialized || adc_pulse < 20 || adc_pulse > 1000) {
        dc_avg = (int32_t)adc_pulse << 4; // average is stored x16
        initialized = 1;
        beat_detected = 0;
        return;
    }

    // slow average, then signal minus average = the pulse wave
    dc_avg = dc_avg - (dc_avg >> 4) + (int32_t)adc_pulse;
    int16_t ac_signal = (int16_t)adc_pulse - (int16_t)(dc_avg >> 4);

    // new beat if signal goes up and at least 360 ms passed (max 166 BPM)
    if (ac_signal >= 2 && !beat_detected && ticks_since_beat >= 18) {
        beat_detected = 1;
        if (ticks_since_beat <= 100) { // only 30 to 166 BPM
            uint8_t instant_bpm = (uint8_t)(3000U / ticks_since_beat); // 3000 = 50 ticks * 60 s
            current_bpm = (uint8_t)((current_bpm + instant_bpm) / 2U); // smooth it
        }
        ticks_since_beat = 0;
    } else if (ac_signal <= -1) {
        beat_detected = 0; // signal went down, ready for next beat
    }
}

// check the commands from the PC
static void HandleCommands(void) {
  while (UART_HasData()) {
    char cmd = UART_GetChar();

    if (cmd == 'R') { // calibrate
      current_state = STATE_CALIBRATING;
      calib_ticks = 0;
      calib_bpm_sum = 0.0f;
      calib_temp_sum = 0.0f;
      GPIO_RgbSetColor(0, 0, 1); // blue
      PWM_AudioBeep(800, 80);
    } else if (cmd == 'S') { // start test
      current_state = STATE_CALM;
      ClearFlashStorage();
      GPIO_RgbSetColor(0, 1, 0); // green
      PWM_AudioBeep(1000, 80);
    } else if (cmd == 'P') { // pause
      current_state = STATE_IDLE;
      GPIO_RgbSetColor(0, 0, 0); // off
    } else if (cmd == 'D') {     // download flash
      DownloadFlashToPC();
    } else if (cmd == 'E') { // erase flash
      ClearFlashStorage();
    }
  }
}

int main(void) {
  char tx_line[48];

  // set up everything
  GPIO_RgbInit();
  TMR_Init50Hz();
  UART_Init(115200);
  ADC_Init();
  SPI_FlashInit();
  I2C_AccelInit();
  PWM_AudioInit();

  // turn on interrupts (needed for Timer1 and UART)
  INTCONbits.MVEC = 1;
  __builtin_enable_interrupts();

  // show startup screen for 2 s before the beep
  PMP_LcdInit();
  PMP_LcdPrintAt(0, 0, "TruthMeter Ready");
  PMP_LcdPrintAt(1, 0, "Waiting USB...  ");
  TMR_DelayMs(2000);

  // beep and green flash once ready
  GPIO_RgbSetColor(0, 1, 0);
  PWM_AudioBeep(1200, 100);
  TMR_DelayMs(200);
  GPIO_RgbSetColor(0, 0, 0);

  while (1) {
    HandleCommands();

    if (tmr_ready_20ms) { // runs every 20 ms
      tmr_ready_20ms = 0;

      // read the sensors
      uint16_t adc_pulse = ADC_ReadRaw(ADC_PIN_PULSE);
      float temp_c = ADC_ReadTempCelsius();
      uint8_t moving = I2C_AccelDetectMotion(150);

      UpdateBpm(adc_pulse);

      if (current_state == STATE_CALIBRATING) {
        calib_bpm_sum += (float)current_bpm;
        calib_temp_sum += temp_c;
        calib_ticks++;

        // after 10 s (500 x 20 ms) save the average as normal values
        if (calib_ticks >= 500) {
          baseline_bpm = calib_bpm_sum / 500.0f;
          baseline_temp = calib_temp_sum / 500.0f;
          current_state = STATE_IDLE; // wait for start
          GPIO_RgbSetColor(0, 1, 1);  // cyan = ready
          PWM_AudioBeep(1500, 120);
        }
      } else if (current_state == STATE_CALM || current_state == STATE_STRESS ||
                 current_state == STATE_MOTION) {
        // moving > stress > calm
        if (moving) {
          current_state = STATE_MOTION;
          GPIO_RgbSetColor(1, 1, 0); // yellow = moving
        } else if ((float)current_bpm > (baseline_bpm + 10.0f) ||
                   temp_c < (baseline_temp - 0.3f)) { // BPM +10 or temp -0.3C = stress
          current_state = STATE_STRESS;
          GPIO_RgbSetColor(1, 0, 0); // red = lie
        } else {
          current_state = STATE_CALM;
          GPIO_RgbSetColor(0, 1, 0); // green = truth
        }

        // save to flash
        LogSampleToFlash(adc_pulse, current_bpm, current_state);
      }

      // send data to the PC
      sprintf(tx_line, "%u,%u,%.1f,%u\n", adc_pulse, current_bpm, temp_c,
              current_state);
      UART_SendString(tx_line);

      // update the LCD every 15 ticks (300 ms)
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
