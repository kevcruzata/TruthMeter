/*
 * SPI_Flash.h - Onboard 4 MB SPI Flash Driver (S25FL132K)
 * Pins: RF2 (SDO1), RF7 (SDI1), RF6 (SCK1), RF8 (CS)
 */

#ifndef SPI_FLASH_H
#define SPI_FLASH_H

#include <p32xxxx.h>
#include <stdint.h>

#define FLASH_CS  LATFbits.LATF8
#define FLASH_TCS TRISFbits.TRISF8

void SPI_FlashInit(void);
uint8_t SPI_ReadDeviceID(void);
void SPI_WaitUntilReady(void);
void SPI_EraseSector4K(uint32_t address);
void SPI_EraseAll(void);
void SPI_WriteByte(uint32_t address, uint8_t value);
void SPI_WritePage(uint32_t address, const uint8_t *data, uint16_t length);
uint8_t SPI_ReadByte(uint32_t address);

#endif /* SPI_FLASH_H */
