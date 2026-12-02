#include "PMP_Lcd.h"
#include "TMR_Sampling.h"

#define LCD_CMD  0          // RS = 0 (Instruction Register)
#define LCD_DATA 1          // RS = 1 (Data Register)
#define PMDATA   PMDIN      // PMP Data Register

// Reads either the status/busy byte (addr = 0) or DDRAM data (addr = 1)
static uint8_t PMP_LcdRead(uint8_t addr)
{
    volatile uint8_t dummy;
    while (PMMODEbits.BUSY);
    PMADDR = addr;
    dummy = PMDATA;         // Trigger PMP read cycle
    while (PMMODEbits.BUSY);
    return (uint8_t)PMDATA;
}

// Returns non-zero while the KS0066U LCD controller is busy (bit 7 == 1)
static uint8_t PMP_LcdIsBusy(void)
{
    return (PMP_LcdRead(LCD_CMD) & 0x80);
}

// Writes a command (addr = 0) or character (addr = 1) to the LCD
static void PMP_LcdWrite(uint8_t addr, uint8_t value)
{
    while (PMP_LcdIsBusy());
    while (PMMODEbits.BUSY);
    PMADDR = addr;
    PMDATA = value;
}

// Configures digital pins and PMP Master Mode 1, then initializes the 2x16 LCD
void PMP_LcdInit(void)
{
    // Disable analog functions on LCD pins (RB15 and RE2..RE7)
    ANSELBbits.ANSB15 = 0;
    ANSELE = 0x0000;

    // Set control pins (RB15, RD4, RD5) and data bus (RE0..RE7) as outputs
    TRISBbits.TRISB15 = 0;
    TRISDbits.TRISD4  = 0;
    TRISDbits.TRISD5  = 0;
    TRISE = 0x0000;

    // Configure PMP: 8-bit demultiplexed Master Mode 1 with maximum wait states
    PMCON  = 0x83BF;        // PMP ON, PTWREN & PTRDEN enabled, active-high strobe
    PMMODE = 0x03FF;        // Master Mode 1, 8-bit data, max wait states (4/15/4 Tpb)
    PMAEN  = 0x0001;        // Enable PMA0 (RB15 -> RS)

    TMR_DelayMs(35);        // Power-up delay (> 30 ms)

    PMADDR = LCD_CMD;
    PMDATA = 0x38;          // 8-bit interface, 2 lines, 5x8 font
    TMR_DelayMs(1);

    PMDATA = 0x0C;          // Display ON, cursor OFF, blink OFF
    TMR_DelayMs(1);

    PMDATA = 0x01;          // Clear display
    TMR_DelayMs(2);

    PMDATA = 0x06;          // Entry mode: auto-increment cursor, no display shift
    TMR_DelayMs(2);
}

// Clears all text on the screen and returns cursor to (0, 0)
void PMP_LcdClear(void)
{
    PMP_LcdWrite(LCD_CMD, 0x01);
    TMR_DelayMs(2);
}

// Moves the cursor to row (0 or 1) and column (0..15)
void PMP_LcdSetCursor(uint8_t row, uint8_t col)
{
    uint8_t base = (row == 0) ? 0x00 : 0x40;
    if (col > 15) col = 15;
    PMP_LcdWrite(LCD_CMD, 0x80 | (base + col));
}

// Prints one ASCII character at the current cursor position
void PMP_LcdPutChar(char c)
{
    PMP_LcdWrite(LCD_DATA, (uint8_t)c);
}

// Prints a null-terminated text string
void PMP_LcdPrint(const char *str)
{
    while (*str) {
        PMP_LcdPutChar(*str++);
    }
}

// Moves cursor to (row, col) and prints a text string
void PMP_LcdPrintAt(uint8_t row, uint8_t col, const char *str)
{
    PMP_LcdSetCursor(row, col);
    PMP_LcdPrint(str);
}