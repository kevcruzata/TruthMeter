#include "I2C_Accel.h"
#include <stdlib.h>

#define PBCLK_HZ 20000000UL

// send start
static void I2C_Start(void)
{
    I2C1CONbits.SEN = 1;
    while (I2C1CONbits.SEN);
}

// send repeated start
static void I2C_Restart(void)
{
    I2C1CONbits.RSEN = 1;
    while (I2C1CONbits.RSEN);
}

// send stop
static void I2C_Stop(void)
{
    I2C1CONbits.PEN = 1;
    while (I2C1CONbits.PEN);
}

// send one byte
static void I2C_Write(uint8_t data)
{
    I2C1TRN = data;
    while (I2C1STATbits.TRSTAT); // wait until sent
}

// read one byte, then send ACK (more bytes) or NACK (last byte)
static uint8_t I2C_Read(uint8_t send_ack)
{
    I2C1CONbits.RCEN = 1;
    while (!I2C1STATbits.RBF); // wait for the byte
    uint8_t val = I2C1RCV;
    I2C1CONbits.ACKDT = (send_ack ? 0 : 1); // 0 = ACK, 1 = NACK
    I2C1CONbits.ACKEN = 1;
    while (I2C1CONbits.ACKEN);
    return val;
}

// start I2C at 100 kHz and wake up the accelerometer
void I2C_AccelInit(void)
{
    I2C1CON = 0;
    I2C1BRG = (PBCLK_HZ / (2UL * 100000UL)) - 2; // 100 kHz
    I2C1CONbits.ON = 1;

    // write 0x01 to CTRL_REG1 (0x2A) = active mode
    I2C_Start();
    I2C_Write((ACCEL_ADDR << 1) | 0);
    I2C_Write(0x2A);
    I2C_Write(0x01);
    I2C_Stop();
}

// read X, Y, Z (12-bit signed)
void I2C_AccelReadXYZ(int16_t *x, int16_t *y, int16_t *z)
{
    uint8_t raw[6];
    int i;

    I2C_Start();
    I2C_Write((ACCEL_ADDR << 1) | 0);       // write mode
    I2C_Write(0x01);                        // first register = OUT_X_MSB
    I2C_Restart();
    I2C_Write((ACCEL_ADDR << 1) | 1);       // read mode

    for (i = 0; i < 5; i++) {
        raw[i] = I2C_Read(1);
    }
    raw[5] = I2C_Read(0);                   // last byte gets NACK
    I2C_Stop();

    // join MSB and LSB, shift right 4 because data is 12-bit
    *x = (int16_t)((raw[0] << 8) | raw[1]) >> 4;
    *y = (int16_t)((raw[2] << 8) | raw[3]) >> 4;
    *z = (int16_t)((raw[4] << 8) | raw[5]) >> 4;
}

// returns 1 if the board moved more than 'threshold' since last time
uint8_t I2C_AccelDetectMotion(uint16_t threshold)
{
    static int16_t last_x = 0, last_y = 0, last_z = 0; // keeps last reading
    int16_t x, y, z;
    I2C_AccelReadXYZ(&x, &y, &z);

    // total change on all 3 axes
    uint32_t diff = (uint32_t)(abs(x - last_x) + abs(y - last_y) + abs(z - last_z));
    last_x = x;
    last_y = y;
    last_z = z;

    return (diff > threshold) ? 1 : 0;
}
