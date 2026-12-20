# TruthMeter (Firmware MPLAB X)

Firmware per **Digilent Basys MX3** (PIC32MX370F512L, SYSCLK 80 MHz, PBCLK 20 MHz).

## Requisiti
- MPLAB X IDE + compilatore **XC32**
- Scheda Basys MX3, sensore battito **B29**, sensore temperatura **B31**, 6 cavetti jumper, 2 cavi micro-USB

## Collegamenti rapidi
- **B29 (Battito):** `+5V -> 3V3` (header I2C, colonna destra), `GND -> GND` (I2C, destra), `AOUT -> AIN1 (RB3)` (connettore Analog Discovery 2 sul retro, fila superiore, 4° pin da sinistra). `DOUT` libero.
- **B31 (Temperatura):** `+5V -> 3V3` (header I2C, colonna sinistra), `GND -> GND` (I2C, sinistra), `OUT -> BIN2 (RB5)` (connettore Analog Discovery 2 sul retro, fila superiore, 1° pin da sinistra).

## Programmazione
1. Collega un cavo micro-USB alla porta **DEBUG** e porta **POWER** su **ON**.
2. Apri questa cartella (`mplab`) in MPLAB X IDE.
3. Esegui **Clean and Build**, poi **Make and Program Device**.
4. All'avvio l'LCD mostra `TruthMeter Ready` per 2 s, poi suona un beep e il LED lampeggia verde.
5. Collega il secondo cavo micro-USB alla porta **UART** per la comunicazione con la web app (115200 baud, 8N1).

## Avvertenze
- **Alimentazione sensori a 3,3 V:** collega sempre `+5V` dei sensori ai pin `3V3` della Basys MX3 (l'ADC usa riferimento 3,3 V).
- **Driver motori:** `RB3` (`AIN1`) e `RB5` (`BIN2`) sono condivisi con il driver motori. Non collegare nulla al morsetto `MOTOR OUT`.
- **Movimento:** tieni ferma la scheda durante calibrazione e test. L'accelerometro sospende la valutazione se rileva movimento.
- **Flash SPI:** salva fino a 1200 campioni (24 s a 50 Hz). Ogni avvio (`S`) sovrascrive la sessione precedente.
