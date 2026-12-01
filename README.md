# TruthMeter — Lie Detector (Basys MX3)

Sistema Lie Detector basato su scheda **Digilent Basys MX3 (PIC32MX370F512L)** con interfaccia web locale (**Google Chrome** / **Microsoft Edge** via **Web Serial API** su macOS e Windows) e modalità **Simulatore** integrata.

Progetti in ProMC 2026-2027 di Voltjan Dollamaja · Kevin Cruzata · Natalia Cvetkov · Studenti I2A · SUPSI-DTI.

---

## Struttura delle Cartelle

- `web/` — Interfaccia web locale: aprire `web/index.html` in Chrome o Edge per avviare **TruthMeter**.
- `mplab/` — Cartella dedicata al progetto firmware MPLAB X per PIC32MX370F512L.

---

## Funzionalità dell'Interfaccia Web (`web/`)

1. **Frequenza Cardiaca & Temperatura** — Letture in tempo reale dal sensore ottico **B29** e dal termistore **B31 (NTC 10k)** con riferimento Baseline.
2. **Valutazione Stress / Verdetto** — Indice di Stress (%) combinato su $\Delta\text{BPM}$ (`+10 BPM` default, finestra di stabilità **2 s**) e $\Delta T$ (`-0.3 °C` default), con sospensione automatica su artefatto motorio (`STATO === 1`, $> 0.12\text{ g}$).
3. **Cronometro Sessione & Marcatori Domanda (`🚩 Segna Domanda`)** — Timer ad alta precisione (`performance.now()`, `MM:SS.d`) e marcatori `D1, D2...` disegnati come linee verticali tratteggiate ambra sui grafici per evidenziare la latenza fisiologica (3–10 s).
4. **Oscilloscopio & Andamento BPM / Temperatura** — Tracciato ottico PPG grezzo (`0–1023`) e grafico a doppio asse con linee di riferimento Baseline, Soglie e marcatori domanda.
5. **Salvataggio (Flash SPI)** — Download dalla memoria Flash (`S25FL132K`), ricostruzione automatica dei timestamp in base alla frequenza di campionamento (`100/50/25/10 Hz`), cancellazione protetta ed esportazione CSV.
6. **Terminale Seriale & Esportazione CSV** — Log `[HH:MM:SS.mmm]` UART4 ed export `.csv` con colonne:
   `Timestamp_ISO,Tempo_Relativo_ms,ADC,BPM,Temp_C,Stato,Evento_Domanda`

---

## Protocollo UART (`PIC32 <-> PC` · `UART4`, 8N1, `115200` / `9600` baud)

- **Comandi TX (1 singolo byte ASCII):** `'S'` (Avvia), `'P'` (Stop), `'R'` (Calibra), `'D'` (Scarica Salvataggio), `'E'` (Cancella Salvataggio).
- **Telemetria Live:** `ADC,BPM,TEMP,STATO\n` (`STATO`: `0` = OK, `1` = Movimento I2C, `2` = Calibrazione, `3` = Idle).
- **Salvataggio Flash SPI:** righe `F,ADC,BPM,TEMP,STATO` racchiuse tra `FLASH_START` e `FLASH_END`.
