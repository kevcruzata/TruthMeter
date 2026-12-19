// PWM_Audio.h - speaker on the board (OC1 + Timer3), pin RB14

#ifndef PWM_AUDIO_H
#define PWM_AUDIO_H

#include <p32xxxx.h>
#include <stdint.h>

void PWM_AudioInit(void);
void PWM_AudioBeep(uint16_t freq_hz, uint16_t duration_ms);

#endif /* PWM_AUDIO_H */
