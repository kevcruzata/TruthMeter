/*
 * ADC_Sensors.h - 10-bit Analog Sensor Driver (B29 Pulse & B31 NTC Temp)
 * Pins (PMOD A): JA4 = RG6 (AN16), JA8 = RG7 (AN17)
 */

#ifndef ADC_SENSORS_H
#define ADC_SENSORS_H

#include <p32xxxx.h>
#include <stdint.h>

#define ADC_PIN_PULSE 3  // RB3 / AN3 (J4 Pin 8: AIN1 - Heartbeat B29)
#define ADC_PIN_TEMP  5  // RB5 / AN5 (J4 Pin 2: BIN2 - NTC 10k B31)

void ADC_Init(void);
uint16_t ADC_ReadRaw(uint8_t channel);
float ADC_ReadTempCelsius(void);

#endif /* ADC_SENSORS_H */
