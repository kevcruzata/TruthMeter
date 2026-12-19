#include "UART_Serial.h"

#define PBCLK_HZ    20000000UL
#define RX_BUF_SIZE 64

// buffer for received chars (filled by the interrupt)
static volatile char rx_buffer[RX_BUF_SIZE];
static volatile uint8_t rx_head = 0;
static volatile uint8_t rx_tail = 0;

// set up UART4 and turn on the receive interrupt
void UART_Init(unsigned long baud)
{
    TRISFbits.TRISF12 = 0;  // TX output
    TRISFbits.TRISF13 = 1;  // RX input

    RPF12R = 0x02;          // RF12 = U4TX
    U4RXR  = 0x09;          // U4RX = RF13

    U4MODE = 0;
    U4STA  = 0;

    // high speed mode: BRG = 20 MHz / (4 * baud) - 1
    U4MODEbits.BRGH = 1;
    U4BRG = (PBCLK_HZ / (4UL * baud)) - 1;

    U4STAbits.URXEN = 1;    // RX on
    U4STAbits.UTXEN = 1;    // TX on

    IFS2bits.U4RXIF = 0;
    IPC9bits.U4IP = 3;      // priority 3
    IPC9bits.U4IS = 0;
    IEC2bits.U4RXIE = 1;    // enable RX interrupt

    U4MODEbits.ON = 1;
}

// send one char
void UART_SendChar(char c)
{
    while (U4STAbits.UTXBF); // wait if TX buffer is full
    U4TXREG = c;
}

// send a string
void UART_SendString(const char *text)
{
    while (*text) {
        UART_SendChar(*text++);
    }
}

// returns 1 if there is a char to read
uint8_t UART_HasData(void)
{
    return (rx_head != rx_tail);
}

// get the oldest char from the buffer (0 if empty)
char UART_GetChar(void)
{
    if (rx_head == rx_tail) return 0;
    char c = rx_buffer[rx_tail];
    rx_tail = (rx_tail + 1) % RX_BUF_SIZE;
    return c;
}

// UART4 interrupt: put every received char in the buffer
void __attribute__((interrupt(IPL3SOFT), vector(_UART_4_VECTOR))) UART4_ISR(void)
{
    if (IFS2bits.U4RXIF) {
        while (U4STAbits.URXDA) {
            char c = U4RXREG;
            uint8_t next = (rx_head + 1) % RX_BUF_SIZE;
            if (next != rx_tail) { // skip if buffer is full
                rx_buffer[rx_head] = c;
                rx_head = next;
            }
        }
        IFS2bits.U4RXIF = 0;
    }
}
