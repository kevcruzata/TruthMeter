// UART_Serial.h - USB serial with UART4 (115200 baud)
// TX = RF12, RX = RF13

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
