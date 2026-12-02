/*
 * SYS_Config.h - System Clock & Microcontroller Configuration Bits
 * Board: Digilent Basys MX3 (PIC32MX370F512L)
 *
 * NOTE: Include this file ONLY ONCE in main.c.
 * Clocks: SYSCLK = 80 MHz, PBCLK = 20 MHz (FPBDIV = DIV_4)
 */

#ifndef SYS_CONFIG_H
#define SYS_CONFIG_H

#include <p32xxxx.h>

// DEVCFG3
#pragma config FSRSSEL = PRIORITY_7     // Shadow register set priority
#pragma config PMDL1WAY = OFF           // Allow multiple peripheral disable changes
#pragma config IOL1WAY = OFF            // Allow multiple pin remapping (PPS) changes

// DEVCFG2: 8 MHz crystal / 2 * 20 / 1 = 80 MHz CPU clock
#pragma config FPLLIDIV = DIV_2         // Input divider: 8 MHz / 2 = 4 MHz
#pragma config FPLLMUL = MUL_20         // Multiplier: 4 MHz * 20 = 80 MHz
#pragma config FPLLODIV = DIV_1         // Output divider: 80 MHz

// DEVCFG1
#pragma config FNOSC = PRIPLL           // Use primary crystal with PLL
#pragma config FSOSCEN = OFF            // Secondary oscillator off
#pragma config IESO = OFF               // Internal/external switch-over off
#pragma config POSCMOD = XT             // External crystal mode
#pragma config OSCIOFNC = OFF           // CLKO output off
#pragma config FPBDIV = DIV_4           // Peripheral clock = 80 MHz / 4 = 20 MHz
#pragma config FCKSM = CSDCMD           // Clock switching disabled
#pragma config WDTPS = PS1048576        // Watchdog timer postscaler
#pragma config WINDIS = OFF             // Watchdog window off
#pragma config FWDTEN = OFF             // Watchdog timer disabled

// DEVCFG0
#pragma config DEBUG = OFF              // Background debugger off
#pragma config JTAGEN = OFF             // JTAG off (frees RA0, RA1, RA4, RA5)
#pragma config ICESEL = ICS_PGx1        // Debugger pins PGEC1/PGED1
#pragma config PWP = OFF                // Program flash write protect off
#pragma config BWP = OFF                // Boot flash write protect off
#pragma config CP = OFF                 // Code protect off

#define SYSCLK_HZ 80000000UL
#define PBCLK_HZ  20000000UL

#endif /* SYS_CONFIG_H */
