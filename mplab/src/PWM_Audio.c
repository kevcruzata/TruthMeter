#include "PWM_Audio.h"
#include "TMR_Sampling.h"

#define PBCLK_HZ 20000000UL

// set up the speaker pin with PWM (starts silent)
void PWM_AudioInit(void)
{
    TRISBbits.TRISB14 = 0;  // output
    ANSELBbits.ANSB14 = 0;  // digital
    RPB14R = 0x0C;          // RB14 = OC1

    T3CON = 0;
    T3CONbits.TCKPS = 3;    // prescaler 1:8, 20 MHz / 8 = 2.5 MHz
    PR3 = 2499;             // 1 kHz
    TMR3 = 0;

    OC1CON = 0;
    OC1CONbits.OCM = 6;     // PWM mode
    OC1CONbits.OCTSEL = 1;  // use Timer3
    OC1RS = 0;              // silent
    OC1R  = 0;

    T3CONbits.ON  = 1;
    OC1CONbits.ON = 1;
}

// play a sound at 'freq_hz' for 'duration_ms'
void PWM_AudioBeep(uint16_t freq_hz, uint16_t duration_ms)
{
    if (freq_hz == 0) {
        OC1RS = 0;
        return;
    }

    uint32_t period = (PBCLK_HZ / 8UL) / freq_hz;
    PR3 = (uint16_t)(period - 1);   // set the frequency
    OC1RS = (uint16_t)(period / 2); // 50% duty
    TMR_DelayMs(duration_ms);
    OC1RS = 0;                      // stop sound
}
