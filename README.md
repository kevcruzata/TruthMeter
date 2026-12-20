# TruthMeter - Lie Detector (Basys MX3)

Sistema Lie Detector basato su scheda **Digilent Basys MX3** con interfaccia web (**Google Chrome** / **Microsoft Edge** via **Web Serial API** su macOS e Windows) e modalità **Simulatore** integrata.

Progetto ProMC 2026-2027 di Voltjan Dollamaja | Kevin Cruzata | Natalia Cvetkov | Studenti I2A | SUPSI-DTI.

## Struttura delle Cartelle

- `web/`: interfaccia web e documentazione interattiva (`web/index.html` e `web/docs.html`).
- `mplab/`: progetto firmware MPLAB X per PIC32MX370F512L.

## Funzionalità dell'Interfaccia Web (`web/`)

1. **Frequenza Cardiaca e Temperatura:** letture in tempo reale dal sensore ottico **B29** e dal termistore **B31 (NTC 10k)** con riferimento Baseline.
2. **Valutazione Stress / Verdetto:** calcolo dello stress basato su aumento BPM (`+10 BPM`) e calo temperatura (`-0.3 °C`), con rilevamento automatico del movimento tramite accelerometro I2C (`STATO = 4`).
3. **Cronometro Sessione e Marcatori Domanda (`Segna Domanda`):** timer ad alta precisione e marcatori `D1, D2...` sui grafici per evidenziare le domande durante il test.
4. **Oscilloscopio e Andamento BPM / Temperatura:** tracciato ottico PPG grezzo (`0-1023`) e grafico a doppio asse con linee di riferimento Baseline e marcatori domanda.
5. **Salvataggio (Flash SPI):** download dalla memoria Flash (`S25FL132K`), cancellazione protetta ed esportazione CSV.
6. **Terminale Seriale ed Esportazione CSV:** log `[HH:MM:SS.mmm]` UART4 ed export `.csv` con colonne:
   `Timestamp_ISO,Tempo_Relativo_ms,ADC,BPM,Temp_C,Stato,Evento_Domanda`

## Protocollo UART (`PIC32 <-> PC` | `UART4`, 8N1, `115200` baud)

- **Comandi TX (1 carattere ASCII):** `S` (Avvia), `P` (Pausa), `R` (Calibra 10 s), `D` (Scarica Flash), `E` (Cancella Flash).
- **Telemetria Live (ogni 20 ms):** `ADC,BPM,TEMP,STATO\n` (`0` = Pronto, `1` = Calibrazione, `2` = Verità / Calmo, `3` = Bugia / Stress, `4` = Movimento).
- **Salvataggio Flash SPI:** righe `F,ADC,BPM,TEMP,STATO` racchiuse tra `FLASH_START` e `FLASH_END`.
