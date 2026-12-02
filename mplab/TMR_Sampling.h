/*
 * TMR_Sampling.h - 50 Hz (20 ms) Hardware Timer & Simple Delays
 */

#ifndef TMR_SAMPLING_H
#define TMR_SAMPLING_H

#include <p32xxxx.h>
#include <stdint.h>

// Set to 1 every 20 ms by the Timer1 interrupt
extern volatile uint8_t tmr_ready_20ms;

void TMR_Init50Hz(void);
void TMR_DelayUs(unsigned int us);
void TMR_DelayMs(unsigned int ms);

#endif /* TMR_SAMPLING_H */
