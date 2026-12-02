/*
 * ADC_Sensors.h - 10-bit Analog Sensor Driver (B29 Pulse & B31 NTC Temp)
 * Pins (PMOD A): JA4 = RG6 (AN16), JA8 = RG7 (AN17)
 */

#ifndef ADC_SENSORS_H
#define ADC_SENSORS_H

#include <p32xxxx.h>
#include <stdint.h>

#define ADC_PIN_PULSE 16    // AN16 (RG6 / JA4)
#define ADC_PIN_TEMP  17    // AN17 (RG7 / JA8)

void ADC_Init(void);
uint16_t ADC_ReadRaw(uint8_t channel);
float ADC_ReadTempCelsius(void);

#endif /* ADC_SENSORS_H */
