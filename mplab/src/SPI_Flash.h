// SPI_Flash.h - 4 MB flash memory on the board (S25FL132K) using SPI1
// SDO = RF2, SDI = RF7, SCK = RF6, CS = RF8

#ifndef SPI_FLASH_H
#define SPI_FLASH_H

#include <p32xxxx.h>
#include <stdint.h>

#define FLASH_CS  LATFbits.LATF8   // chip select pin (0 = selected)
#define FLASH_TCS TRISFbits.TRISF8 // direction of the CS pin

void SPI_FlashInit(void);
uint8_t SPI_ReadDeviceID(void);
void SPI_WaitUntilReady(void);
void SPI_EraseSector4K(uint32_t address);
void SPI_EraseAll(void);
void SPI_WriteByte(uint32_t address, uint8_t value);
void SPI_WritePage(uint32_t address, const uint8_t *data, uint16_t length);
uint8_t SPI_ReadByte(uint32_t address);

#endif /* SPI_FLASH_H */
