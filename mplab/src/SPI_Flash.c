#include "SPI_Flash.h"

// Sends one byte over SPI1 and returns the received byte
static uint8_t SPI_Transfer(uint8_t data)
{
    while (!SPI1STATbits.SPITBE);
    SPI1BUF = data;
    while (!SPI1STATbits.SPIRBF);
    return (uint8_t)SPI1BUF;
}

// Sets up SPI1 in Master Mode 0 at 1.25 MHz (PBCLK = 20 MHz)
void SPI_FlashInit(void)
{
    TRISFbits.TRISF2 = 0;   // SDO1 output
    TRISFbits.TRISF7 = 1;   // SDI1 input
    TRISFbits.TRISF6 = 0;   // SCK1 output

    RPF2R = 0x08;           // Map RF2 -> SDO1
    SDI1R = 0x0F;           // Map SDI1 -> RF7

    FLASH_TCS = 0;          // CS output
    FLASH_CS  = 1;          // Deselect chip

    SPI1CON = 0x8120;       // SPI1 ON, 8-bit Master, CKE=1, CKP=0
    SPI1BRG = 7;            // 20 MHz / (2 * (7 + 1)) = 1.25 MHz
}

// Waits until the Flash finishes its previous write or erase (WIP bit == 0)
void SPI_WaitUntilReady(void)
{
    uint8_t status;
    do {
        FLASH_CS = 0;
        SPI_Transfer(0x05);         // Read Status Register-1
        status = SPI_Transfer(0x00);
        FLASH_CS = 1;
    } while (status & 0x01);        // Bit 0 = Write In Progress (WIP)
}

// Reads the Flash chip ID (should return 0x15 if working)
uint8_t SPI_ReadDeviceID(void)
{
    uint8_t id;
    FLASH_CS = 0;
    SPI_Transfer(0xAB);
    SPI_Transfer(0x00);
    SPI_Transfer(0x00);
    SPI_Transfer(0x00);
    id = SPI_Transfer(0x00);
    FLASH_CS = 1;
    return id;
}

// Erases one 4 KB sector (fast, ~50 ms). Required before rewriting memory.
void SPI_EraseSector4K(uint32_t address)
{
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // Write Enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x20);             // 4 KB Sector Erase
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    FLASH_CS = 1;

    SPI_WaitUntilReady();
}

// Erases the entire 4 MB Flash chip (takes several seconds)
void SPI_EraseAll(void)
{
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // Write Enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x60);             // Full Chip Erase
    FLASH_CS = 1;

    SPI_WaitUntilReady();
}

// Writes a single byte to a 24-bit Flash address
void SPI_WriteByte(uint32_t address, uint8_t value)
{
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // Write Enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x02);             // Page Program
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    SPI_Transfer(value);
    FLASH_CS = 1;
}

// Writes up to 256 bytes inside a single Flash page
void SPI_WritePage(uint32_t address, const uint8_t *data, uint16_t length)
{
    uint16_t i;
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // Write Enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x02);             // Page Program
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    for (i = 0; i < length; i++) {
        SPI_Transfer(data[i]);
    }
    FLASH_CS = 1;
}

// Reads one byte from a 24-bit Flash address
uint8_t SPI_ReadByte(uint32_t address)
{
    uint8_t value;
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x03);             // Read Data
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    value = SPI_Transfer(0x00);
    FLASH_CS = 1;

    return value;
}
