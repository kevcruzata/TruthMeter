// ADC_Sensors.h - reads the pulse sensor (B29) and the temp sensor (B31)
// pulse on RB3 (AN3), temp on RB5 (AN5)

#ifndef ADC_SENSORS_H
#define ADC_SENSORS_H

#include <p32xxxx.h>
#include <stdint.h>

#define ADC_PIN_PULSE 3  // AN3 = pulse sensor
#define ADC_PIN_TEMP  5  // AN5 = temp sensor (10k NTC)

void ADC_Init(void);
uint16_t ADC_ReadRaw(uint8_t channel);
float ADC_ReadTempCelsius(void);

#endif /* ADC_SENSORS_H */
