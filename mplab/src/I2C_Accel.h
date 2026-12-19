// I2C_Accel.h - accelerometer on the board (MMA8652FC) using I2C1
// SCL = RG2, SDA = RG3

#ifndef I2C_ACCEL_H
#define I2C_ACCEL_H

#include <p32xxxx.h>
#include <stdint.h>

#define ACCEL_ADDR 0x1D  // I2C address of the accelerometer

void I2C_AccelInit(void);
void I2C_AccelReadXYZ(int16_t *x, int16_t *y, int16_t *z);
uint8_t I2C_AccelDetectMotion(uint16_t threshold);

#endif /* I2C_ACCEL_H */
