// GPIO_RgbLed.h - the RGB led on the board (LD8)
// red = RD2, green = RD12, blue = RD3

#ifndef GPIO_RGBLED_H
#define GPIO_RGBLED_H

#include <p32xxxx.h>
#include <stdint.h>

void GPIO_RgbInit(void);
void GPIO_RgbSetColor(uint8_t red, uint8_t green, uint8_t blue);

#endif /* GPIO_RGBLED_H */
