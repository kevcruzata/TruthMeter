#include "ADC_Sensors.h"
#include "TMR_Sampling.h"
#include <math.h>

// Configures RG6 (AN16) and RG7 (AN17) as analog inputs and turns on ADC1
void ADC_Init(void)
{
    TRISGbits.TRISG6 = 1;
    TRISGbits.TRISG7 = 1;
    ANSELGbits.ANSG6 = 1;   // Analog mode ON
    ANSELGbits.ANSG7 = 1;   // Analog mode ON

    AD1CON1 = 0x0000;       // Manual sample & convert, 10-bit integer output
    AD1CON2 = 0x0000;       // Use 3.3V AVDD and GND as reference
    AD1CON3 = 0x0002;       // Conversion clock TAD
    AD1CSSL = 0x0000;

    AD1CON1bits.ON = 1;
}

// Reads a 10-bit value (0 to 1023) from the selected analog channel
uint16_t ADC_ReadRaw(uint8_t channel)
{
    AD1CHS = ((uint32_t)channel << 16);
    AD1CON1bits.SAMP = 1;   // Start charging sample capacitor
    TMR_DelayUs(10);        // Short wait for stable reading
    AD1CON1bits.SAMP = 0;   // Start conversion

    while (!AD1CON1bits.DONE);
    return (uint16_t)ADC1BUF0;
}

// Reads the B31 10k NTC thermistor and converts it to degrees Celsius
float ADC_ReadTempCelsius(void)
{
    uint16_t raw = ADC_ReadRaw(ADC_PIN_TEMP);
    if (raw == 0 || raw >= 1023) return 0.0f;   // Guard against unplugged sensor

    float r_ntc = 10000.0f * ((float)raw / (1023.0f - (float)raw));
    float temp = logf(r_ntc / 10000.0f) / 3950.0f;
    temp += 1.0f / (25.0f + 273.15f);
    return (1.0f / temp) - 273.15f;
}
