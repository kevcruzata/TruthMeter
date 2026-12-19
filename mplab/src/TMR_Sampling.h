// TMR_Sampling.h - 20 ms timer (50 Hz) and simple delays

#ifndef TMR_SAMPLING_H
#define TMR_SAMPLING_H

#include <p32xxxx.h>
#include <stdint.h>

// becomes 1 every 20 ms (set in the Timer1 interrupt)
extern volatile uint8_t tmr_ready_20ms;

void TMR_Init50Hz(void);
void TMR_DelayUs(unsigned int us);
void TMR_DelayMs(unsigned int ms);

#endif /* TMR_SAMPLING_H */
