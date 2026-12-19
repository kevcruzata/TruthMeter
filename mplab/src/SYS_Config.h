// SYS_Config.h - clock and config bits for the Basys MX3 (PIC32MX370F512L)
// include this only in main.c!
// CPU clock = 80 MHz, peripheral clock = 20 MHz

#ifndef SYS_CONFIG_H
#define SYS_CONFIG_H

#include <p32xxxx.h>

// DEVCFG3
#pragma config FSRSSEL = PRIORITY_7     // shadow registers priority
#pragma config PMDL1WAY = OFF           // can change peripheral disable more than once
#pragma config IOL1WAY = OFF            // can change pin mapping more than once

// DEVCFG2: 8 MHz / 2 * 20 / 1 = 80 MHz
#pragma config FPLLIDIV = DIV_2         // 8 MHz / 2 = 4 MHz
#pragma config FPLLMUL = MUL_20         // 4 MHz * 20 = 80 MHz
#pragma config FPLLODIV = DIV_1         // stays 80 MHz

// DEVCFG1
#pragma config FNOSC = PRIPLL           // use crystal + PLL
#pragma config FSOSCEN = OFF            // no secondary oscillator
#pragma config IESO = OFF
#pragma config POSCMOD = XT             // crystal mode
#pragma config OSCIOFNC = OFF
#pragma config FPBDIV = DIV_4           // peripheral clock = 80 / 4 = 20 MHz
#pragma config FCKSM = CSDCMD
#pragma config WDTPS = PS1048576
#pragma config WINDIS = OFF
#pragma config FWDTEN = OFF             // watchdog off

// DEVCFG0
#pragma config DEBUG = OFF
#pragma config JTAGEN = OFF             // JTAG off so we can use RA0, RA1, RA4, RA5
#pragma config ICESEL = ICS_PGx1        // debugger pins
#pragma config PWP = OFF
#pragma config BWP = OFF
#pragma config CP = OFF

#define SYSCLK_HZ 80000000UL
#define PBCLK_HZ  20000000UL

#endif /* SYS_CONFIG_H */
