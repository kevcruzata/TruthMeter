#include "TMR_Sampling.h"

volatile uint8_t tmr_ready_20ms = 0;

// start Timer1 with an interrupt every 20 ms
void TMR_Init50Hz(void)
{
    T1CON = 0;
    T1CONbits.TCKPS = 2;    // prescaler 1:64, 20 MHz / 64 = 312500 Hz
    TMR1 = 0;
    PR1 = 6250 - 1;         // 312500 * 0.02 s = 6250 ticks

    IPC1bits.T1IP = 4;      // priority 4
    IPC1bits.T1IS = 0;
    IFS0bits.T1IF = 0;      // clear flag
    IEC0bits.T1IE = 1;      // enable interrupt

    T1CONbits.ON = 1;
}

// Timer1 interrupt, runs every 20 ms
void __attribute__((interrupt(IPL4SOFT), vector(_TIMER_1_VECTOR))) Timer1_ISR(void)
{
    tmr_ready_20ms = 1;
    IFS0bits.T1IF = 0;      // must clear the flag
}

// wait 'us' microseconds (core timer runs at 40 MHz)
void TMR_DelayUs(unsigned int us)
{
    unsigned int start = _CP0_GET_COUNT();
    unsigned int wait = us * 40U; // 40 ticks = 1 us
    while ((_CP0_GET_COUNT() - start) < wait);
}

// wait 'ms' milliseconds
void TMR_DelayMs(unsigned int ms)
{
    while (ms--) {
        TMR_DelayUs(1000);
    }
}
