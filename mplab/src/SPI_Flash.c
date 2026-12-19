#include "SPI_Flash.h"

// send one byte and get one byte back
static uint8_t SPI_Transfer(uint8_t data)
{
    while (!SPI1STATbits.SPITBE);
    SPI1BUF = data;
    while (!SPI1STATbits.SPIRBF); // wait for the answer
    return (uint8_t)SPI1BUF;
}

// set up SPI1 as master at 1.25 MHz
void SPI_FlashInit(void)
{
    TRISFbits.TRISF2 = 0;   // SDO output
    TRISFbits.TRISF7 = 1;   // SDI input
    TRISFbits.TRISF6 = 0;   // SCK output

    RPF2R = 0x08;           // RF2 = SDO1
    SDI1R = 0x0F;           // SDI1 = RF7

    FLASH_TCS = 0;          // CS output
    FLASH_CS  = 1;          // chip not selected

    SPI1CON = 0x8120;       // SPI on, master, 8-bit, mode 0
    SPI1BRG = 7;            // 20 MHz / 16 = 1.25 MHz
}

// wait until the flash is done writing or erasing
void SPI_WaitUntilReady(void)
{
    uint8_t status;
    do {
        FLASH_CS = 0;
        SPI_Transfer(0x05);         // read status
        status = SPI_Transfer(0x00);
        FLASH_CS = 1;
    } while (status & 0x01);        // bit 0 = still busy
}

// read the chip ID (0x15 means it works)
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

// erase 4 KB at 'address' (must erase before writing again)
void SPI_EraseSector4K(uint32_t address)
{
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // write enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x20);             // sector erase
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    FLASH_CS = 1;

    SPI_WaitUntilReady();
}

// erase the whole chip (slow, a few seconds)
void SPI_EraseAll(void)
{
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // write enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x60);             // chip erase
    FLASH_CS = 1;

    SPI_WaitUntilReady();
}

// write one byte at 'address'
void SPI_WriteByte(uint32_t address, uint8_t value)
{
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // write enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x02);             // page program
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    SPI_Transfer(value);
    FLASH_CS = 1;
}

// write many bytes (max 256, must stay in one page)
void SPI_WritePage(uint32_t address, const uint8_t *data, uint16_t length)
{
    uint16_t i;
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x06);             // write enable
    FLASH_CS = 1;

    FLASH_CS = 0;
    SPI_Transfer(0x02);             // page program
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    for (i = 0; i < length; i++) {
        SPI_Transfer(data[i]);
    }
    FLASH_CS = 1;
}

// read one byte at 'address'
uint8_t SPI_ReadByte(uint32_t address)
{
    uint8_t value;
    SPI_WaitUntilReady();

    FLASH_CS = 0;
    SPI_Transfer(0x03);             // read
    SPI_Transfer((address >> 16) & 0xFF);
    SPI_Transfer((address >> 8) & 0xFF);
    SPI_Transfer(address & 0xFF);
    value = SPI_Transfer(0x00);
    FLASH_CS = 1;

    return value;
}
