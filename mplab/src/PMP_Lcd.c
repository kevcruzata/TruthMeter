#include "PMP_Lcd.h"
#include "TMR_Sampling.h"

#define LCD_CMD  0          // RS = 0, command
#define LCD_DATA 1          // RS = 1, character
#define PMDATA   PMDIN

// read from the LCD (addr 0 = busy flag, addr 1 = data)
static uint8_t PMP_LcdRead(uint8_t addr)
{
    volatile uint8_t dummy;
    while (PMMODEbits.BUSY);
    PMADDR = addr;
    dummy = PMDATA;         // dummy read starts the real read
    while (PMMODEbits.BUSY);
    return (uint8_t)PMDATA;
}

// returns not 0 while the LCD is busy (bit 7)
static uint8_t PMP_LcdIsBusy(void)
{
    return (PMP_LcdRead(LCD_CMD) & 0x80);
}

// send a command (addr 0) or a character (addr 1) to the LCD
static void PMP_LcdWrite(uint8_t addr, uint8_t value)
{
    while (PMP_LcdIsBusy()); // wait for the LCD
    while (PMMODEbits.BUSY); // wait for the PMP
    PMADDR = addr;
    PMDATA = value;
}

// set up the pins and the PMP, then start the LCD
void PMP_LcdInit(void)
{
    // LCD pins must be digital
    ANSELBbits.ANSB15 = 0;
    ANSELE = 0x0000;

    // control pins and data pins are outputs
    TRISBbits.TRISB15 = 0;
    TRISDbits.TRISD4  = 0;
    TRISDbits.TRISD5  = 0;
    TRISE = 0x0000;

    PMCON  = 0x83BF;        // PMP on, read and write strobes on
    PMMODE = 0x03FF;        // master mode 1, 8-bit, slowest timing
    PMAEN  = 0x0001;        // PMA0 (RB15) is the RS pin

    TMR_DelayMs(35);        // LCD needs > 30 ms after power on

    PMADDR = LCD_CMD;
    PMDATA = 0x38;          // 8-bit, 2 lines, 5x8 font
    TMR_DelayMs(1);

    PMDATA = 0x0C;          // display on, no cursor
    TMR_DelayMs(1);

    PMDATA = 0x01;          // clear
    TMR_DelayMs(2);

    PMDATA = 0x06;          // cursor moves right after each char
    TMR_DelayMs(2);
}

// clear the screen, cursor goes to (0, 0)
void PMP_LcdClear(void)
{
    PMP_LcdWrite(LCD_CMD, 0x01);
    TMR_DelayMs(2);
}

// move the cursor to row (0 or 1) and column (0 to 15)
void PMP_LcdSetCursor(uint8_t row, uint8_t col)
{
    uint8_t base = (row == 0) ? 0x00 : 0x40; // row 2 starts at 0x40
    if (col > 15) col = 15;
    PMP_LcdWrite(LCD_CMD, 0x80 | (base + col));
}

// print one character
void PMP_LcdPutChar(char c)
{
    PMP_LcdWrite(LCD_DATA, (uint8_t)c);
}

// print a string
void PMP_LcdPrint(const char *str)
{
    while (*str) {
        PMP_LcdPutChar(*str++);
    }
}

// print a string at (row, col)
void PMP_LcdPrintAt(uint8_t row, uint8_t col, const char *str)
{
    PMP_LcdSetCursor(row, col);
    PMP_LcdPrint(str);
}