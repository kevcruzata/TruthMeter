#include "ADC_Sensors.h"
#include "TMR_Sampling.h"
#include <math.h>

// set up RB3 and RB5 as analog inputs and turn on the ADC
void ADC_Init(void) {
  ANSELBbits.ANSB3 = 1; // analog
  TRISBbits.TRISB3 = 1; // input

  ANSELBbits.ANSB5 = 1;
  TRISBbits.TRISB5 = 1;

  AD1CON1 = 0x0000; // manual sampling, 10-bit result
  AD1CON2 = 0x0000; // reference = 3.3V and GND
  AD1CON3 = 0x0002; // ADC clock
  AD1CSSL = 0x0000;

  AD1CON1bits.ON = 1; // turn on ADC
}

// read one channel, gives a number from 0 to 1023
uint16_t ADC_ReadRaw(uint8_t channel) {
  AD1CHS = ((uint32_t)channel << 16); // pick the channel
  AD1CON1bits.SAMP = 1; // start sampling
  TMR_DelayUs(10);      // wait a bit
  AD1CON1bits.SAMP = 0; // start converting

  while (!AD1CON1bits.DONE) // wait until done
    ;
  return (uint16_t)ADC1BUF0;
}

// read the NTC and turn it into degrees C
float ADC_ReadTempCelsius(void) {
  uint16_t raw = ADC_ReadRaw(ADC_PIN_TEMP);
  if (raw == 0 || raw >= 1023)
    return 0.0f; // sensor not connected

  // NTC resistance, then beta formula (B = 3950, 10k at 25C)
  float r_ntc = 10000.0f * ((float)raw / (1023.0f - (float)raw));
  float temp = logf(r_ntc / 10000.0f) / 3950.0f;
  temp += 1.0f / (25.0f + 273.15f);
  return (1.0f / temp) - 273.15f; // kelvin to celsius
}
