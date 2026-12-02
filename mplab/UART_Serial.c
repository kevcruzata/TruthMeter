#include "UART_Serial.h"

#define PBCLK_HZ    20000000UL
#define RX_BUF_SIZE 64

static volatile char rx_buffer[RX_BUF_SIZE];
static volatile uint8_t rx_head = 0;
static volatile uint8_t rx_tail = 0;

// Sets up UART4 on RF12/RF13 with receive interrupt enabled
void UART_Init(unsigned long baud)
{
    TRISFbits.TRISF12 = 0;  // RF12 = TX output
    TRISFbits.TRISF13 = 1;  // RF13 = RX input

    RPF12R = 0x02;          // Map RF12 -> U4TX
    U4RXR  = 0x09;          // Map U4RX -> RF13

    U4MODE = 0;
    U4STA  = 0;

    // High-speed mode (BRGH = 1): U4BRG = (20,000,000 / (4 * 115200)) - 1 = 42
    U4MODEbits.BRGH = 1;
    U4BRG = (PBCLK_HZ / (4UL * baud)) - 1;

    U4STAbits.URXEN = 1;
    U4STAbits.UTXEN = 1;

    IFS2bits.U4RXIF = 0;
    IPC9bits.U4IP = 3;      // Priority 3
    IPC9bits.U4IS = 0;
    IEC2bits.U4RXIE = 1;    // Enable RX interrupt

    U4MODEbits.ON = 1;
}

// Sends one character over USB-UART
void UART_SendChar(char c)
{
    while (U4STAbits.UTXBF);
    U4TXREG = c;
}

// Sends a null-terminated text string
void UART_SendString(const char *text)
{
    while (*text) {
        UART_SendChar(*text++);
    }
}

// Returns 1 if there is at least one unread character from the PC
uint8_t UART_HasData(void)
{
    return (rx_head != rx_tail);
}

// Reads and removes the oldest character from the receive buffer
char UART_GetChar(void)
{
    if (rx_head == rx_tail) return 0;
    char c = rx_buffer[rx_tail];
    rx_tail = (rx_tail + 1) % RX_BUF_SIZE;
    return c;
}

// UART4 RX ISR: saves incoming bytes from the Web UI into rx_buffer
void __attribute__((interrupt(IPL3SOFT), vector(_UART_4_VECTOR))) UART4_ISR(void)
{
    if (IFS2bits.U4RXIF) {
        while (U4STAbits.URXDA) {
            char c = U4RXREG;
            uint8_t next = (rx_head + 1) % RX_BUF_SIZE;
            if (next != rx_tail) {
                rx_buffer[rx_head] = c;
                rx_head = next;
            }
        }
        IFS2bits.U4RXIF = 0;
    }
}
