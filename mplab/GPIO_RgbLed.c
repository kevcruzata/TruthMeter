#include "GPIO_RgbLed.h"

// Configures the RGB LED pins as digital outputs and turns the LED off
void GPIO_RgbInit(void)
{
    ANSELDbits.ANSD2 = 0;   // Digital mode
    ANSELDbits.ANSD3 = 0;   // Digital mode

    TRISDbits.TRISD2  = 0;  // Red
    TRISDbits.TRISD12 = 0;  // Green
    TRISDbits.TRISD3  = 0;  // Blue

    GPIO_RgbSetColor(0, 0, 0);
}

// Turns each color channel ON (1) or OFF (0)
void GPIO_RgbSetColor(uint8_t red, uint8_t green, uint8_t blue)
{
    LATDbits.LATD2  = (red   ? 1 : 0);
    LATDbits.LATD12 = (green ? 1 : 0);
    LATDbits.LATD3  = (blue  ? 1 : 0);
}
