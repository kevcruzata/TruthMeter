/*
 * I2C_Accel.h - Onboard MMA8652FC 3-Axis Accelerometer Driver (I2C1)
 * Pins: RG2 (SCL1), RG3 (SDA1), Address: 0x1D
 */

#ifndef I2C_ACCEL_H
#define I2C_ACCEL_H

#include <p32xxxx.h>
#include <stdint.h>

#define ACCEL_ADDR 0x1D

void I2C_AccelInit(void);
void I2C_AccelReadXYZ(int16_t *x, int16_t *y, int16_t *z);
uint8_t I2C_AccelDetectMotion(uint16_t threshold);

#endif /* I2C_ACCEL_H */
