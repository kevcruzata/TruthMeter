#include "TMR_Sampling.h"

volatile uint8_t tmr_ready_20ms = 0;

// Starts Timer1 to trigger an interrupt every 20 ms (50 Hz)
void TMR_Init50Hz(void)
{
    T1CON = 0;
    T1CONbits.TCKPS = 2;    // 1:64 prescaler (20 MHz / 64 = 312,500 Hz)
    TMR1 = 0;
    PR1 = 6250 - 1;         // 312,500 Hz * 0.020 s = 6,250 ticks

    IPC1bits.T1IP = 4;      // Interrupt priority 4
    IPC1bits.T1IS = 0;
    IFS0bits.T1IF = 0;      // Clear flag
    IEC0bits.T1IE = 1;      // Enable Timer1 interrupt

    T1CONbits.ON = 1;
}

// Timer1 ISR: runs automatically every 20 ms
void __attribute__((interrupt(IPL4SOFT), vector(_TIMER_1_VECTOR))) Timer1_ISR(void)
{
    tmr_ready_20ms = 1;
    IFS0bits.T1IF = 0;      // Always clear interrupt flag
}

// Waits for a given number of microseconds using the CPU Core Timer (SYSCLK / 2 = 40 MHz)
void TMR_DelayUs(unsigned int us)
{
    unsigned int start = _CP0_GET_COUNT();
    unsigned int wait = us * 40U;
    while ((_CP0_GET_COUNT() - start) < wait);
}

// Waits for a given number of milliseconds
void TMR_DelayMs(unsigned int ms)
{
    while (ms--) {
        TMR_DelayUs(1000);
    }
}
