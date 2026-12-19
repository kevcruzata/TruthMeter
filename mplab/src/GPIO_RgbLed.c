#include "GPIO_RgbLed.h"

// set the led pins as outputs and turn the led off
void GPIO_RgbInit(void)
{
    ANSELDbits.ANSD2 = 0;   // digital
    ANSELDbits.ANSD3 = 0;   // digital

    TRISDbits.TRISD2  = 0;  // red
    TRISDbits.TRISD12 = 0;  // green
    TRISDbits.TRISD3  = 0;  // blue

    GPIO_RgbSetColor(0, 0, 0);
}

// turn each color on (1) or off (0)
void GPIO_RgbSetColor(uint8_t red, uint8_t green, uint8_t blue)
{
    LATDbits.LATD2  = (red   ? 1 : 0);
    LATDbits.LATD12 = (green ? 1 : 0);
    LATDbits.LATD3  = (blue  ? 1 : 0);
}
