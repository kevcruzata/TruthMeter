# TruthMeter (Web App)

Interfaccia web locale per visualizzare in tempo reale onda PPG, BPM, temperatura cutanea, verdetto e storico Flash dalla scheda **Basys MX3**.

## Utilizzo rapido
1. Apri `index.html` con **Google Chrome** o **Microsoft Edge** (nessuna installazione richiesta).
2. Premi **Inizia il test**, poi **Connetti USB** e scegli la Basys MX3 (su Windows: `USB Serial Port (COM...)`).
3. **Calibra:** chi viene controllato tiene le dita ferme su B29 e B31. L'operatore preme **Calibra** (10 s, LED blu poi ciano).
4. **Test:** l'operatore preme **Avvia** (verde) e usa **Segna Domanda** (`D1`, `D2`...) mentre fa le domande.
5. **Salvataggio:** premi **Stop** (rosso), apri **Salvataggio**, premi **Scarica** e poi **Esporta CSV**.
6. **Senza scheda:** usa il pulsante **Simulatore** per provare l'interfaccia con dati simulati.

## Avvertenze
- **Browser supportati:** solo **Chrome** o **Edge** desktop (Firefox e Safari non supportano la Web Serial API).
- **Porta corretta:** collega il cavo dati alla porta **UART** della Basys MX3 (non **DEBUG**).
- **Connessione bloccata:** chiudi eventuali altri programmi seriali (es. terminali COM) prima di connetterti.
- **Immagini e documentazione:** mantieni `index.html`, `docs.html`, gli script `.js`, `style.css` e la cartella `img/` insieme nella stessa directory.
