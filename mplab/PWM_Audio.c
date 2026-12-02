#include "PWM_Audio.h"
#include "TMR_Sampling.h"

#define PBCLK_HZ 20000000UL

// Sets up RB14 with OC1 and Timer3 for audio beeps (starts muted)
void PWM_AudioInit(void)
{
    TRISBbits.TRISB14 = 0;
    ANSELBbits.ANSB14 = 0;  // Digital mode
    RPB14R = 0x0C;          // Map RB14 -> OC1

    T3CON = 0;
    T3CONbits.TCKPS = 3;    // 1:8 prescaler (20 MHz / 8 = 2.5 MHz)
    PR3 = 2499;             // Default 1 kHz
    TMR3 = 0;

    OC1CON = 0;
    OC1CONbits.OCM = 6;     // PWM mode
    OC1CONbits.OCTSEL = 1;  // Use Timer3
    OC1RS = 0;              // Muted
    OC1R  = 0;

    T3CONbits.ON  = 1;
    OC1CONbits.ON = 1;
}

// Plays a tone at 'freq_hz' for 'duration_ms' milliseconds
void PWM_AudioBeep(uint16_t freq_hz, uint16_t duration_ms)
{
    if (freq_hz == 0) {
        OC1RS = 0;
        return;
    }

    uint32_t period = (PBCLK_HZ / 8UL) / freq_hz;
    PR3 = (uint16_t)(period - 1);
    OC1RS = (uint16_t)(period / 2); // 50% duty cycle
    TMR_DelayMs(duration_ms);
    OC1RS = 0;                      // Mute
}
