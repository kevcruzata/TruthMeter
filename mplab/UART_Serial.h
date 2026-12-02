/*
 * UART_Serial.h - USB-UART4 Communication (115200 baud)
 * Pins: RF12 (TX), RF13 (RX)
 */

#ifndef UART_SERIAL_H
#define UART_SERIAL_H

#include <p32xxxx.h>
#include <stdint.h>

void UART_Init(unsigned long baud);
void UART_SendChar(char c);
void UART_SendString(const char *text);
uint8_t UART_HasData(void);
char UART_GetChar(void);

#endif /* UART_SERIAL_H */
