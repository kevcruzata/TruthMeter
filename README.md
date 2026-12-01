# TruthMeter — Interfaccia Web PC (Basys MX3)

Interfaccia web locale per **TruthMeter**, poligrafo digitale didattico basato su scheda **Digilent Basys MX3 (PIC32MX370F512L)**.
Funziona completamente in locale su **macOS** e **Windows** senza server né dipendenze esterne, aprendo direttamente `index.html` in un browser Chromium (**Google Chrome** o **Microsoft Edge**) tramite la **Web Serial API**.

---

## Avvio Rapido

1. Apri `index.html` con **Google Chrome** o **Microsoft Edge** (doppio click sul file o trascinamento nella finestra del browser).
2. Seleziona il Baud Rate (`115200` predefinito o `9600`, formato `8N1`).
3. Collega la **Basys MX3** via USB (`UART4`) e premi **Connetti USB**.
4. In alternativa, senza hardware collegato, premi **Simulatore** per testare grafici, allarmi e download Flash.

---

## Protocollo UART (`PIC32 <-> PC`)

### Comandi TX (PC -> PIC32, 1 singolo byte ASCII)
- `'S'` — Avvia sessione / acquisizione
- `'P'` — Ferma sessione (Stop)
- `'R'` — Avvia calibrazione iniziale (Reset Baseline)
- `'D'` — Scarica dati dalla memoria Flash SPI (`Dump`)
- `'E'` — Cancella memoria Flash SPI (`Erase`, protetto da conferma modale)

### Telemetria RX (PIC32 -> PC, righe CSV terminate da `\n`)
- **Flusso Live:** `ADC,BPM,TEMP,STATO\n`
  - `ADC`: intero `0–1023` (sensore ottico PPG B29)
  - `BPM`: intero (frequenza cardiaca)
  - `TEMP`: float con 1 decimale (temperatura dito in °C dal termistore B31)
  - `STATO`:
    - `0` = Acquisizione OK
    - `1` = Misura disturbata (movimento rilevato dall'accelerometro I2C)
    - `2` = Calibrazione iniziale (Baseline)
    - `3` = Preparazione / Idle
- **Download Flash SPI:**
  ```text
  FLASH_START
  F,512,75,32.4,0
  F,524,75,32.4,0
  ...
  FLASH_END
  ```

---

## Struttura dei File

- `index.html` — Struttura HTML5 dell'interfaccia e finestra modale di conferma
- `style.css` — Tema laboratorio scuro con CSS Variables, Grid/Flexbox e animazioni
- `serial.js` — `SerialManager` (Web Serial API 8N1, gestione disconnessioni USB) e `UARTParser`
- `chart.js` — Grafici HTML5 Canvas ad alta risoluzione (`PPGChart`, `TrendChart`, `FlashChart`)
- `simulator.js` — Simulatore UART4 integrato con scenari (`normal`, `stress`, `motion`, `calibration`)
- `app.js` — Controller UI, calcolo baseline e indice didattico di alterazione, esportazione CSV
