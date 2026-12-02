/*
 * GPIO_RgbLed.h - Onboard RGB LED (LD8) Driver
 * Pins: RD2 (Red), RD12 (Green), RD3 (Blue)
 */

#ifndef GPIO_RGBLED_H
#define GPIO_RGBLED_H

#include <p32xxxx.h>
#include <stdint.h>

void GPIO_RgbInit(void);
void GPIO_RgbSetColor(uint8_t red, uint8_t green, uint8_t blue);

#endif /* GPIO_RGBLED_H */
