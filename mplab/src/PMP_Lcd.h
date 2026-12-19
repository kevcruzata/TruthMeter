// PMP_Lcd.h - the 2x16 LCD on the board, driven with the PMP

#ifndef PMP_LCD_H
#define PMP_LCD_H

#include <p32xxxx.h>
#include <stdint.h>

void PMP_LcdInit(void);
void PMP_LcdClear(void);
void PMP_LcdSetCursor(uint8_t row, uint8_t col);
void PMP_LcdPutChar(char c);
void PMP_LcdPrint(const char *str);
void PMP_LcdPrintAt(uint8_t row, uint8_t col, const char *str);

#endif /* PMP_LCD_H */