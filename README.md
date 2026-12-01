# TruthMeter — Lie Detector (Basys MX3)

Interfaccia web **Dark Mode Pure-Blur Glass** basata su **Tailwind CSS** e font **Inter** per **TruthMeter**, sistema lie detector su scheda **Digilent Basys MX3 (PIC32MX370F512L)**.
Funziona localmente su **macOS** e **Windows** aprendo direttamente `index.html` in **Google Chrome** o **Microsoft Edge** tramite **Web Serial API** (oppure in modalità **Simulatore** senza hardware collegato).

Progetti in ProMC 2026-2027 di Voltjan Dollamaja · Kevin Cruzata · Natalia Cvetkov · studenti - I2A.

---

## Sezioni dell'Interfaccia (richiudibili singolarmente)

1. **Frequenza Cardiaca** — Lettura BPM in tempo reale dal sensore ottico B29 con riferimento baseline.
2. **Temperatura** — Temperatura del dito in °C (1 decimale) dal termistore B31 con riferimento baseline.
3. **Oscilloscopio** — Tracciato PPG in tempo reale (`0–1023`) con auto-scala, finestra campioni (`200`/`400`/`800`), pausa e pulizia grafico.
4. **Andamento BPM e Temperatura** — Grafico a doppio asse con linee di riferimento Baseline attivabili/disattivabili.
5. **Salvataggio** — Scaricamento, cancellazione protetta da conferma modale, grafico di replay, tabella campioni ed esportazione CSV dalla memoria Flash SPI (chiusa per default).
6. **Terminale Seriale** — Monitor UART4 in fondo alla pagina con legenda comandi e invio diretto comandi TX (chiuso per default).

---

## Protocollo UART (`PIC32 <-> PC` · `UART4`, 8N1, `115200` / `9600` baud)

- **Comandi TX (1 singolo byte ASCII):** `'S'` (Avvia), `'P'` (Stop), `'R'` (Calibra), `'D'` (Scarica Salvataggio), `'E'` (Cancella Salvataggio).
- **Telemetria Live:** `ADC,BPM,TEMP,STATO\n` (`STATO`: `0` = OK, `1` = Movimento I2C, `2` = Calibrazione, `3` = Idle).
- **Salvataggio Flash SPI:** righe `F,ADC,BPM,TEMP,STATO` racchiuse tra `FLASH_START` e `FLASH_END`.
