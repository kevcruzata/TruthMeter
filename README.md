# TruthMeter — Interfaccia Web PC (Basys MX3)

Interfaccia web **Tailwind CSS + Liquid Glass** per **TruthMeter**, poligrafo digitale didattico basato su scheda **Digilent Basys MX3 (PIC32MX370F512L)**.
Funziona localmente su **macOS** e **Windows** aprendo direttamente `index.html` in **Google Chrome** o **Microsoft Edge** tramite **Web Serial API** (oppure in modalità **Simulatore** senza hardware collegato).

---

## Sezioni dell'Interfaccia

1. **Frequenza Cardiaca** — Lettura BPM in tempo reale dal sensore ottico B29 con riferimento baseline.
2. **Temperatura** — Temperatura del dito in °C (1 decimale) dal termistore B31 con riferimento baseline.
3. **Oscilloscopio** — Tracciato PPG in tempo reale (`0–1023`) con auto-scala, scelta finestra campioni (`200`/`400`/`800`), pausa e pulizia grafico.
4. **Memoria Flash** — Scaricamento (`'D'`), cancellazione protetta da conferma modale (`'E'`), grafico di replay, tabella campioni ed esportazione CSV.

---

## Protocollo UART (`PIC32 <-> PC` · `UART4`, 8N1, `115200` / `9600` baud)

### Comandi TX (1 singolo byte ASCII)
- `'S'` — Avvia sessione / acquisizione
- `'P'` — Ferma sessione (Stop)
- `'R'` — Avvia calibrazione iniziale (Reset Baseline)
- `'D'` — Scarica dati dalla memoria Flash SPI
- `'E'` — Cancella memoria Flash SPI (previa conferma modale)

### Telemetria RX
- **Live:** `ADC,BPM,TEMP,STATO\n` (`STATO`: `0` = OK, `1` = Movimento I2C, `2` = Calibrazione, `3` = Idle)
- **Flash SPI:** righe `F,ADC,BPM,TEMP,STATO` racchiuse tra `FLASH_START` e `FLASH_END`.

---

## Struttura dei File

- `index.html` — Layout Tailwind CSS + Liquid Glass e modale di conferma
- `style.css` — Superfici traslucide Liquid Glass, sfere ambientali e animazioni
- `serial.js` — `SerialManager` (Web Serial API) e `UARTParser`
- `chart.js` — Grafici Canvas trasparenti (`PPGChart` e `FlashChart`)
- `simulator.js` — Simulatore UART4 integrato
- `app.js` — Controller UI e gestione stato/esportazione CSV
