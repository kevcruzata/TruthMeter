# TruthMeter — Lie Detector (Basys MX3)

Interfaccia web **Dark Mode Liquid Glass** basata su **Tailwind CSS** per **TruthMeter**, sistema lie detector su scheda **Digilent Basys MX3 (PIC32MX370F512L)**.
Funziona localmente su **macOS** e **Windows** aprendo direttamente `index.html` in **Google Chrome** o **Microsoft Edge** tramite **Web Serial API** (oppure in modalità **Simulatore** senza hardware collegato).

---

## Sezioni dell'Interfaccia (nascondibili singolarmente)

1. **Frequenza Cardiaca** — Lettura BPM in tempo reale dal sensore ottico B29 con riferimento baseline.
2. **Temperatura** — Temperatura del dito in °C (1 decimale) dal termistore B31 con riferimento baseline.
3. **Oscilloscopio** — Tracciato PPG in tempo reale (`0–1023`) con auto-scala, finestra campioni (`200`/`400`/`800`), pausa e pulizia grafico.
4. **Memoria Flash** — Scaricamento, cancellazione protetta da conferma modale, grafico di replay, tabella campioni ed esportazione CSV.
5. **Terminale Seriale** — Monitor UART4 in fondo alla pagina con filtro dati live e invio diretto comandi TX.

---

## Protocollo UART (`PIC32 <-> PC` · `UART4`, 8N1, `115200` / `9600` baud)

- **Comandi TX (1 singolo byte ASCII):** `'S'` (Avvia), `'P'` (Stop), `'R'` (Calibra), `'D'` (Scarica Flash), `'E'` (Cancella Flash).
- **Telemetria Live:** `ADC,BPM,TEMP,STATO\n` (`STATO`: `0` = OK, `1` = Movimento I2C, `2` = Calibrazione, `3` = Idle).
- **Flash SPI:** righe `F,ADC,BPM,TEMP,STATO` racchiuse tra `FLASH_START` e `FLASH_END`.

---

## Struttura dei File

- `index.html` — Layout Tailwind CSS + Dark Liquid Glass con intestazione centrata `basys_mx3.png`
- `style.css` — Gradiente verde scuro, superfici Liquid Glass scure e animazioni
- `serial.js` — `SerialManager` (Web Serial API) e `UARTParser`
- `chart.js` — Grafici Canvas trasparenti (`PPGChart` e `FlashChart`)
- `simulator.js` — Simulatore UART4 integrato
- `app.js` — Controller UI, gestione visibilità sezioni, terminale seriale ed esportazione CSV
