(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  var STATUS_INFO = {
    0: {
      code: 'STATO 0',
      title: 'Acquisizione OK',
      desc: 'Segnale ottico PPG e termistore stabili. Misura biometrica valida.',
      cssClass: 'status-ok',
      label: 'OK'
    },
    1: {
      code: 'STATO 1',
      title: 'Misura Disturbata (Movimento)',
      desc: 'Movimento rilevato dall\'accelerometro I2C: attendere stabilizzazione della mano.',
      cssClass: 'status-motion',
      label: 'Disturbata'
    },
    2: {
      code: 'STATO 2',
      title: 'Calibrazione Iniziale (Baseline)',
      desc: 'Acquisizione parametri di riferimento a riposo in corso. Mantenere il dito fermo.',
      cssClass: 'status-calibrating',
      label: 'Calibrazione'
    },
    3: {
      code: 'STATO 3',
      title: 'Preparazione / Idle',
      desc: 'Sistema in attesa. Premi Avvia (\'S\') per iniziare l\'acquisizione.',
      cssClass: 'status-idle',
      label: 'Idle'
    }
  };

  function initApp() {
    var TM = global.TruthMeter;

    // DOM Elements
    var els = {
      baudSelect: document.getElementById('baud-select'),
      btnConnect: document.getElementById('btn-connect'),
      btnConnectLabel: document.getElementById('btn-connect-label'),
      btnSimulator: document.getElementById('btn-simulator'),
      btnSimulatorLabel: document.getElementById('btn-simulator-label'),
      connBadge: document.getElementById('connection-badge'),
      connText: document.getElementById('connection-text'),
      browserWarning: document.getElementById('browser-warning'),

      cmdButtons: Array.prototype.slice.call(document.querySelectorAll('.cmd-btn')),
      cmdStart: document.getElementById('cmd-start'),
      cmdStop: document.getElementById('cmd-stop'),
      cmdBaseline: document.getElementById('cmd-baseline'),
      cmdDump: document.getElementById('cmd-dump'),
      cmdErase: document.getElementById('cmd-erase'),

      simStrip: document.getElementById('simulator-strip'),
      simScenarioBtns: Array.prototype.slice.call(document.querySelectorAll('.sim-scenario-btn')),

      sampleCount: document.getElementById('sample-count'),
      sampleRate: document.getElementById('sample-rate'),

      statusStrip: document.getElementById('status-strip'),
      statusCodeBadge: document.getElementById('status-code-badge'),
      statusTitle: document.getElementById('status-title'),
      statusDesc: document.getElementById('status-description'),

      heartIcon: document.getElementById('heart-icon'),
      kpiBpm: document.getElementById('kpi-bpm'),
      kpiBpmDelta: document.getElementById('kpi-bpm-delta'),
      kpiBpmBase: document.getElementById('kpi-bpm-base'),
      kpiTemp: document.getElementById('kpi-temp'),
      kpiTempDelta: document.getElementById('kpi-temp-delta'),
      kpiTempBase: document.getElementById('kpi-temp-base'),
      kpiAdc: document.getElementById('kpi-adc'),
      adcBar: document.getElementById('adc-bar'),
      kpiAdcRange: document.getElementById('kpi-adc-range'),
      kpiStress: document.getElementById('kpi-stress'),
      stressBar: document.getElementById('stress-bar'),
      stressBadge: document.getElementById('stress-badge'),
      btnManualBaseline: document.getElementById('btn-manual-baseline'),

      chkAutoscale: document.getElementById('chk-autoscale'),
      ppgWindow: document.getElementById('ppg-window'),
      btnPauseChart: document.getElementById('btn-pause-chart'),
      btnClearChart: document.getElementById('btn-clear-chart'),
      btnExportLive: document.getElementById('btn-export-live'),

      ppgCanvas: document.getElementById('ppg-canvas'),
      trendCanvas: document.getElementById('trend-canvas'),
      flashCanvas: document.getElementById('flash-canvas'),

      flashStatusBadge: document.getElementById('flash-status-badge'),
      btnExportFlash: document.getElementById('btn-export-flash'),
      flashCount: document.getElementById('flash-count'),
      flashBpmSummary: document.getElementById('flash-bpm-summary'),
      flashTempSummary: document.getElementById('flash-temp-summary'),
      flashMotionCount: document.getElementById('flash-motion-count'),
      flashTableBody: document.getElementById('flash-table-body'),
      flashTableNote: document.getElementById('flash-table-note'),

      chkLogRaw: document.getElementById('chk-log-raw'),
      btnClearLog: document.getElementById('btn-clear-log'),
      uartLog: document.getElementById('uart-log'),

      toastContainer: document.getElementById('toast-container'),
      eraseModal: document.getElementById('erase-modal'),
      btnEraseCancel: document.getElementById('btn-erase-cancel'),
      btnEraseConfirm: document.getElementById('btn-erase-confirm')
    };

    // Charts
    var ppgChart = new TM.PPGChart(els.ppgCanvas, { maxSamples: 400, autoScale: true });
    var trendChart = new TM.TrendChart(els.trendCanvas, { maxPoints: 240 });
    var flashChart = new TM.FlashChart(els.flashCanvas);

    // Application State
    var state = {
      transport: 'none', // 'none' | 'serial' | 'simulator'
      liveSamples: [],
      flashRecords: [],
      recentTimestamps: [],
      recentOkWindow: [],
      adcMin: 1023,
      adcMax: 0,
      lastStatus: 3,
      lastTrendPushAt: 0,
      baseline: {
        bpm: null,
        temp: null,
        bpmSum: 0,
        tempSum: 0,
        count: 0,
        calibrating: false
      }
    };

    // Check Web Serial support
    var serialSupported = TM.SerialManager.isSupported();
    if (!serialSupported) {
      els.browserWarning.classList.remove('hidden');
      els.btnConnect.disabled = true;
      els.btnConnect.title = 'Web Serial API non disponibile in questo browser';
    }

    // UART Parser wired to both SerialManager and Simulator
    var parser = new TM.UARTParser({
      onSample: handleLiveSample,
      onFlashStart: handleFlashStart,
      onFlashProgress: handleFlashProgress,
      onFlashEnd: handleFlashEnd,
      onRawLine: handleRawLine
    });

    // Serial Manager
    var serialManager = new TM.SerialManager({
      onConnect: function (info) {
        state.transport = 'serial';
        parser.reset();
        updateConnectionUI();
        appendLog('INFO', 'Porta seriale aperta a ' + info.baudRate + ' baud (8N1).');
        showToast('Basys MX3 connessa (' + info.baudRate + ' baud).', 'success');
      },
      onChunk: function (text) {
        parser.feed(text);
      },
      onError: function (msg) {
        appendLog('ERR', msg);
      },
      onDisconnect: function (reason) {
        if (state.transport === 'serial') {
          state.transport = 'none';
        }
        parser.reset();
        updateConnectionUI();
        updateSystemStatus(3);
        els.heartIcon.classList.remove('beating');
        appendLog('WARN', reason || 'Disconnesso.');
        showToast(reason || 'Dispositivo seriale disconnesso.', 'warning');
      }
    });

    // Simulator
    var simulator = new TM.Simulator({
      onChunk: function (text) {
        parser.feed(text);
      },
      onScenarioAutoChange: function (scenarioName) {
        syncScenarioButtons(scenarioName);
      }
    });

    // --- UI Helpers ---

    function formatClock(date) {
      var d = date || new Date();
      var hh = String(d.getHours()).padStart(2, '0');
      var mm = String(d.getMinutes()).padStart(2, '0');
      var ss = String(d.getSeconds()).padStart(2, '0');
      return hh + ':' + mm + ':' + ss;
    }

    function appendLog(kind, message) {
      var div = document.createElement('div');
      var cls = 'log-info';
      if (kind === 'TX') cls = 'log-tx';
      else if (kind === 'RX') cls = 'log-rx';
      else if (kind === 'WARN') cls = 'log-warn';
      else if (kind === 'ERR') cls = 'log-err';

      div.className = 'log-entry ' + cls;

      var timeSpan = document.createElement('span');
      timeSpan.className = 'log-time';
      timeSpan.textContent = '[' + formatClock() + ']';

      var dirSpan = document.createElement('span');
      dirSpan.className = 'log-dir';
      dirSpan.textContent = kind;

      var msgSpan = document.createElement('span');
      msgSpan.textContent = message;

      div.appendChild(timeSpan);
      div.appendChild(dirSpan);
      div.appendChild(msgSpan);

      els.uartLog.appendChild(div);

      // Keep bounded to 200 log entries
      while (els.uartLog.childElementCount > 200) {
        els.uartLog.removeChild(els.uartLog.firstElementChild);
      }
      els.uartLog.scrollTop = els.uartLog.scrollHeight;
    }

    function showToast(message, variant) {
      var toast = document.createElement('div');
      toast.className = 'toast' + (variant ? ' toast-' + variant : '');
      toast.textContent = message;
      els.toastContainer.appendChild(toast);

      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 4200);
    }

    function updateConnectionUI() {
      var isSerial = state.transport === 'serial';
      var isSim = state.transport === 'simulator';
      var isConnected = isSerial || isSim;

      els.baudSelect.disabled = isSerial;

      if (isSerial) {
        els.btnConnectLabel.textContent = 'Disconnetti';
        els.btnConnect.classList.remove('btn-primary');
        els.btnConnect.classList.add('btn-danger');
        els.btnConnect.disabled = false;

        els.btnSimulator.disabled = true;
        els.btnSimulator.setAttribute('aria-pressed', 'false');
        els.btnSimulator.classList.remove('btn-active-sim');
        els.btnSimulatorLabel.textContent = 'Simulatore';
        els.simStrip.classList.add('hidden');

        els.connBadge.className = 'conn-badge conn-connected';
        els.connText.textContent = 'USB Connesso (' + els.baudSelect.value + ')';
      } else if (isSim) {
        els.btnConnect.disabled = true;
        els.btnConnectLabel.textContent = 'Connetti USB';
        els.btnConnect.classList.remove('btn-danger');
        els.btnConnect.classList.add('btn-primary');

        els.btnSimulator.disabled = false;
        els.btnSimulator.setAttribute('aria-pressed', 'true');
        els.btnSimulator.classList.add('btn-active-sim');
        els.btnSimulatorLabel.textContent = 'Esci da Simulatore';
        els.simStrip.classList.remove('hidden');

        els.connBadge.className = 'conn-badge conn-sim';
        els.connText.textContent = 'Modalità Simulatore';
      } else {
        els.btnConnect.disabled = !serialSupported;
        els.btnConnectLabel.textContent = 'Connetti USB';
        els.btnConnect.classList.remove('btn-danger');
        els.btnConnect.classList.add('btn-primary');

        els.btnSimulator.disabled = false;
        els.btnSimulator.setAttribute('aria-pressed', 'false');
        els.btnSimulator.classList.remove('btn-active-sim');
        els.btnSimulatorLabel.textContent = 'Simulatore';
        els.simStrip.classList.add('hidden');

        els.connBadge.className = 'conn-badge conn-disconnected';
        els.connText.textContent = 'Disconnesso';
      }

      for (var i = 0; i < els.cmdButtons.length; i++) {
        els.cmdButtons[i].disabled = !isConnected;
      }
    }

    function updateSystemStatus(statusCode) {
      var info = STATUS_INFO[statusCode] || STATUS_INFO[3];
      els.statusStrip.className = 'status-strip ' + info.cssClass;
      els.statusCodeBadge.textContent = info.code;
      els.statusTitle.textContent = info.title;
      els.statusDesc.textContent = info.desc;
    }

    function syncScenarioButtons(scenarioName) {
      for (var i = 0; i < els.simScenarioBtns.length; i++) {
        var btn = els.simScenarioBtns[i];
        if (btn.getAttribute('data-scenario') === scenarioName) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      }
    }

    // --- Baseline & Alteration Index ---

    function resetBaselineAccumulator() {
      state.baseline.bpmSum = 0;
      state.baseline.tempSum = 0;
      state.baseline.count = 0;
      state.baseline.calibrating = true;
    }

    function lockBaselineFromAccumulator() {
      if (state.baseline.count > 0) {
        state.baseline.bpm = Math.round(state.baseline.bpmSum / state.baseline.count);
        state.baseline.temp = Number((state.baseline.tempSum / state.baseline.count).toFixed(1));
        trendChart.setBaseline(state.baseline.bpm, state.baseline.temp);
        els.kpiBpmBase.textContent = 'Baseline: ' + state.baseline.bpm + ' BPM';
        els.kpiTempBase.textContent = 'Baseline: ' + state.baseline.temp.toFixed(1) + ' °C';
        appendLog(
          'INFO',
          'Baseline fissata: ' + state.baseline.bpm + ' BPM, ' + state.baseline.temp.toFixed(1) + ' °C (' + state.baseline.count + ' campioni).'
        );
      }
      state.baseline.calibrating = false;
    }

    function fixBaselineManually() {
      if (state.recentOkWindow.length === 0) {
        showToast('Nessun campione valido (STATO 0) disponibile per fissare la baseline.', 'warning');
        return;
      }
      var bSum = 0;
      var tSum = 0;
      for (var i = 0; i < state.recentOkWindow.length; i++) {
        bSum += state.recentOkWindow[i].bpm;
        tSum += state.recentOkWindow[i].temp;
      }
      state.baseline.bpm = Math.round(bSum / state.recentOkWindow.length);
      state.baseline.temp = Number((tSum / state.recentOkWindow.length).toFixed(1));
      state.baseline.calibrating = false;
      trendChart.setBaseline(state.baseline.bpm, state.baseline.temp);
      els.kpiBpmBase.textContent = 'Baseline: ' + state.baseline.bpm + ' BPM';
      els.kpiTempBase.textContent = 'Baseline: ' + state.baseline.temp.toFixed(1) + ' °C';
      appendLog(
        'INFO',
        'Baseline manuale impostata: ' + state.baseline.bpm + ' BPM, ' + state.baseline.temp.toFixed(1) + ' °C.'
      );
      showToast('Baseline aggiornata dai campioni recenti.', 'success');
    }

    function updateDeltaBadge(el, delta, unit, decimals) {
      if (delta === null || !Number.isFinite(delta)) {
        el.textContent = 'Δ --';
        el.className = 'delta-badge tabular';
        return;
      }
      var sign = delta > 0 ? '+' : '';
      var formatted = decimals > 0 ? delta.toFixed(decimals) : String(Math.round(delta));
      el.textContent = 'Δ ' + sign + formatted + ' ' + unit;

      if (Math.abs(delta) < (decimals > 0 ? 0.2 : 3)) {
        el.className = 'delta-badge delta-neutral tabular';
      } else if (delta > 0) {
        el.className = 'delta-badge delta-up tabular';
      } else {
        el.className = 'delta-badge delta-down tabular';
      }
    }

    function updateAlterationIndex(sample) {
      if (sample.status === 1) {
        els.kpiStress.textContent = '--';
        els.stressBar.style.width = '100%';
        els.stressBar.style.backgroundColor = 'var(--accent-amber)';
        els.stressBadge.textContent = 'Artefatto Movimento';
        els.stressBadge.className = 'stress-badge stress-motion';
        return;
      }

      if (sample.status === 2) {
        els.kpiStress.textContent = '--';
        els.stressBar.style.width = '0%';
        els.stressBadge.textContent = 'Calibrazione in corso...';
        els.stressBadge.className = 'stress-badge stress-waiting';
        return;
      }

      if (state.baseline.bpm === null || state.baseline.temp === null) {
        els.kpiStress.textContent = '--';
        els.stressBar.style.width = '0%';
        els.stressBadge.textContent = 'In attesa di baseline';
        els.stressBadge.className = 'stress-badge stress-waiting';
        return;
      }

      // Didactic composite index: BPM increase (+30 BPM => 75 pts) + peripheral temp drop (-1.5°C => 25 pts)
      var dBpm = Math.max(0, sample.bpm - state.baseline.bpm);
      var dTempDrop = Math.max(0, state.baseline.temp - sample.temp);
      var bpmScore = Math.min(75, (dBpm / 30) * 75);
      var tempScore = Math.min(25, (dTempDrop / 1.5) * 25);
      var index = Math.min(100, Math.round(bpmScore + tempScore));

      els.kpiStress.textContent = String(index);
      els.stressBar.style.width = index + '%';

      if (index < 25) {
        els.stressBar.style.backgroundColor = 'var(--accent-emerald)';
        els.stressBadge.textContent = 'Stabile';
        els.stressBadge.className = 'stress-badge stress-low';
      } else if (index < 60) {
        els.stressBar.style.backgroundColor = 'var(--accent-amber)';
        els.stressBadge.textContent = 'Variazione Moderata';
        els.stressBadge.className = 'stress-badge stress-med';
      } else {
        els.stressBar.style.backgroundColor = 'var(--accent-red)';
        els.stressBadge.textContent = 'Alterazione Elevata';
        els.stressBadge.className = 'stress-badge stress-high';
      }
    }

    // --- Telemetry Handlers ---

    function handleLiveSample(sample) {
      var now = Date.now();

      if (els.chkLogRaw.checked) {
        appendLog('RX', sample.raw);
      }

      // Track live history & rate
      state.liveSamples.push(sample);
      if (state.liveSamples.length > 20000) {
        state.liveSamples.shift();
      }
      els.sampleCount.textContent = String(state.liveSamples.length);
      els.btnExportLive.disabled = false;

      state.recentTimestamps.push(now);
      while (state.recentTimestamps.length > 0 && now - state.recentTimestamps[0] > 1000) {
        state.recentTimestamps.shift();
      }
      els.sampleRate.textContent = state.recentTimestamps.length.toFixed(1) + ' Hz';

      // Status transitions & Baseline accumulation
      if (sample.status === 2) {
        if (!state.baseline.calibrating) {
          resetBaselineAccumulator();
        }
        if (sample.bpm > 0) {
          state.baseline.bpmSum += sample.bpm;
          state.baseline.tempSum += sample.temp;
          state.baseline.count += 1;
        }
      } else if (state.lastStatus === 2 && sample.status === 0) {
        lockBaselineFromAccumulator();
      }

      if (sample.status === 0 && sample.bpm > 0) {
        state.recentOkWindow.push(sample);
        if (state.recentOkWindow.length > 50) {
          state.recentOkWindow.shift();
        }
      }

      state.lastStatus = sample.status;
      updateSystemStatus(sample.status);

      // Update KPI Cards
      els.kpiBpm.textContent = String(sample.bpm);
      els.kpiTemp.textContent = sample.temp.toFixed(1);
      els.kpiAdc.textContent = String(sample.adc);
      els.adcBar.style.width = ((sample.adc / 1023) * 100).toFixed(1) + '%';

      if (sample.adc < state.adcMin) state.adcMin = sample.adc;
      if (sample.adc > state.adcMax) state.adcMax = sample.adc;
      els.kpiAdcRange.textContent = 'Min/Max: ' + state.adcMin + ' / ' + state.adcMax;

      if (sample.status === 0 || sample.status === 2) {
        els.heartIcon.classList.add('beating');
      } else {
        els.heartIcon.classList.remove('beating');
      }

      var bpmDelta = state.baseline.bpm !== null ? sample.bpm - state.baseline.bpm : null;
      var tempDelta = state.baseline.temp !== null ? sample.temp - state.baseline.temp : null;
      updateDeltaBadge(els.kpiBpmDelta, bpmDelta, 'BPM', 0);
      updateDeltaBadge(els.kpiTempDelta, tempDelta, '°C', 1);
      updateAlterationIndex(sample);

      // Update Charts
      ppgChart.push(sample);

      if (now - state.lastTrendPushAt >= 200) {
        state.lastTrendPushAt = now;
        trendChart.push(sample.bpm, sample.temp);
      }
    }

    function handleFlashStart() {
      state.flashRecords = [];
      els.flashStatusBadge.textContent = 'Download in corso...';
      els.flashStatusBadge.className = 'flash-badge loading';
      els.btnExportFlash.disabled = true;
      appendLog('RX', 'FLASH_START ricevuto');
    }

    function handleFlashProgress(count) {
      els.flashStatusBadge.textContent = 'Download: ' + count + ' campioni...';
    }

    function handleFlashEnd(records) {
      state.flashRecords = records || [];
      var count = state.flashRecords.length;

      els.flashStatusBadge.textContent = count + ' campioni caricati';
      els.flashStatusBadge.className = 'flash-badge ready';
      els.btnExportFlash.disabled = count === 0;
      appendLog('RX', 'FLASH_END (' + count + ' campioni ricevuti)');

      renderFlashSummary(state.flashRecords);
      flashChart.setRecords(state.flashRecords);
      renderFlashTable(state.flashRecords);

      if (count > 0) {
        showToast('Scaricati ' + count + ' campioni dalla Flash SPI.', 'success');
      } else {
        showToast('Memoria Flash SPI vuota (0 campioni).', 'warning');
      }
    }

    function handleRawLine(line) {
      appendLog('RX', line);
      if (line === 'FLASH_ERASED') {
        clearFlashUI();
        showToast('Memoria Flash SPI cancellata.', 'success');
      }
    }

    function renderFlashSummary(records) {
      var n = records.length;
      els.flashCount.textContent = String(n);

      if (n === 0) {
        els.flashBpmSummary.textContent = '-- / --';
        els.flashTempSummary.textContent = '-- °C';
        els.flashMotionCount.textContent = '0';
        return;
      }

      var bpmSum = 0;
      var bpmMax = 0;
      var tempSum = 0;
      var motionCount = 0;

      for (var i = 0; i < n; i++) {
        var r = records[i];
        bpmSum += r.bpm;
        if (r.bpm > bpmMax) bpmMax = r.bpm;
        tempSum += r.temp;
        if (r.status === 1) motionCount++;
      }

      els.flashBpmSummary.textContent = Math.round(bpmSum / n) + ' / ' + bpmMax;
      els.flashTempSummary.textContent = (tempSum / n).toFixed(1) + ' °C';
      els.flashMotionCount.textContent = String(motionCount);
    }

    function renderFlashTable(records) {
      var tbody = els.flashTableBody;
      tbody.innerHTML = '';

      if (records.length === 0) {
        var emptyTr = document.createElement('tr');
        emptyTr.className = 'empty-row';
        var emptyTd = document.createElement('td');
        emptyTd.colSpan = 5;
        emptyTd.textContent = 'Memoria Flash vuota.';
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        els.flashTableNote.classList.add('hidden');
        return;
      }

      var maxRows = 500;
      var limit = Math.min(records.length, maxRows);
      var frag = document.createDocumentFragment();

      for (var i = 0; i < limit; i++) {
        var rec = records[i];
        var tr = document.createElement('tr');

        var tdIdx = document.createElement('td');
        tdIdx.textContent = String(rec.index);

        var tdAdc = document.createElement('td');
        tdAdc.textContent = String(rec.adc);

        var tdBpm = document.createElement('td');
        tdBpm.textContent = String(rec.bpm);

        var tdTemp = document.createElement('td');
        tdTemp.textContent = rec.temp.toFixed(1);

        var tdSt = document.createElement('td');
        var tag = document.createElement('span');
        var stInfo = STATUS_INFO[rec.status] || STATUS_INFO[3];
        tag.className = 'status-tag status-tag-' + rec.status;
        tag.textContent = rec.status + ' · ' + stInfo.label;
        tdSt.appendChild(tag);

        tr.appendChild(tdIdx);
        tr.appendChild(tdAdc);
        tr.appendChild(tdBpm);
        tr.appendChild(tdTemp);
        tr.appendChild(tdSt);
        frag.appendChild(tr);
      }

      tbody.appendChild(frag);

      if (records.length > maxRows) {
        els.flashTableNote.textContent =
          'Anteprima limitata alle prime ' + maxRows + ' righe su ' + records.length + '. Il grafico e l\'esportazione CSV includono tutti i campioni.';
        els.flashTableNote.classList.remove('hidden');
      } else {
        els.flashTableNote.classList.add('hidden');
      }
    }

    function clearFlashUI() {
      state.flashRecords = [];
      els.flashStatusBadge.textContent = 'Cancellata';
      els.flashStatusBadge.className = 'flash-badge';
      els.btnExportFlash.disabled = true;
      renderFlashSummary([]);
      flashChart.clear();
      renderFlashTable([]);
    }

    // --- Command Dispatch ---

    async function sendSingleByteCommand(char) {
      if (state.transport === 'none') {
        showToast('Nessuna connessione attiva.', 'warning');
        return;
      }

      if (char === 'R') {
        resetBaselineAccumulator();
      }

      if (state.transport === 'serial') {
        try {
          await serialManager.sendCommand(char);
          appendLog('TX', '\'' + char + '\' (0x' + char.charCodeAt(0).toString(16).toUpperCase() + ')');
        } catch (err) {
          showToast('Errore invio comando \'' + char + '\': ' + err.message, 'error');
        }
      } else if (state.transport === 'simulator') {
        appendLog('TX', '\'' + char + '\' -> Simulatore');
        if (char === 'R') {
          syncScenarioButtons('calibration');
        } else if (char === 'P') {
          updateSystemStatus(3);
        }
        simulator.sendCommand(char);
      }
    }

    // --- CSV Export ---

    function buildTimestampSuffix() {
      var d = new Date();
      var pad = function (n) {
        return String(n).padStart(2, '0');
      };
      return (
        d.getFullYear() +
        pad(d.getMonth() + 1) +
        pad(d.getDate()) +
        '_' +
        pad(d.getHours()) +
        pad(d.getMinutes()) +
        pad(d.getSeconds())
      );
    }

    function downloadCsv(filename, header, rows) {
      var lines = [header].concat(rows);
      var blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    }

    // --- Modal Controls ---

    function openEraseModal() {
      els.eraseModal.classList.remove('hidden');
      els.btnEraseCancel.focus();
    }

    function closeEraseModal() {
      els.eraseModal.classList.add('hidden');
    }

    // --- Event Listeners ---

    els.btnConnect.addEventListener('click', async function () {
      if (state.transport === 'serial') {
        await serialManager.disconnect('Disconnesso dall\'utente.');
        return;
      }
      if (state.transport === 'simulator') {
        return;
      }
      try {
        await serialManager.connect(els.baudSelect.value);
      } catch (err) {
        if (err && err.name === 'NotFoundError') {
          appendLog('INFO', 'Selezione porta USB annullata dall\'utente.');
          return;
        }
        var msg = err && err.message ? err.message : 'Impossibile aprire la porta seriale.';
        appendLog('ERR', msg);
        showToast(msg, 'error');
      }
    });

    els.btnSimulator.addEventListener('click', function () {
      if (state.transport === 'serial') {
        return;
      }
      if (state.transport === 'simulator') {
        simulator.stop();
        state.transport = 'none';
        parser.reset();
        updateConnectionUI();
        updateSystemStatus(3);
        els.heartIcon.classList.remove('beating');
        appendLog('INFO', 'Simulatore disattivato.');
        return;
      }

      state.transport = 'simulator';
      parser.reset();
      simulator.start();
      syncScenarioButtons('normal');
      updateConnectionUI();
      updateSystemStatus(3);
      appendLog('INFO', 'Simulatore Basys MX3 attivato. Premi Avvia (\'S\') per avviare il flusso.');
      showToast('Simulatore attivo. Premi Avvia (\'S\').', 'success');
    });

    els.cmdStart.addEventListener('click', function () {
      sendSingleByteCommand('S');
    });
    els.cmdStop.addEventListener('click', function () {
      sendSingleByteCommand('P');
    });
    els.cmdBaseline.addEventListener('click', function () {
      sendSingleByteCommand('R');
    });
    els.cmdDump.addEventListener('click', function () {
      sendSingleByteCommand('D');
    });
    els.cmdErase.addEventListener('click', function () {
      openEraseModal();
    });

    els.btnEraseCancel.addEventListener('click', closeEraseModal);
    els.eraseModal.addEventListener('click', function (e) {
      if (e.target === els.eraseModal) {
        closeEraseModal();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !els.eraseModal.classList.contains('hidden')) {
        closeEraseModal();
      }
    });
    els.btnEraseConfirm.addEventListener('click', function () {
      closeEraseModal();
      sendSingleByteCommand('E');
      if (state.transport === 'serial') {
        clearFlashUI();
      }
    });

    for (var sIdx = 0; sIdx < els.simScenarioBtns.length; sIdx++) {
      els.simScenarioBtns[sIdx].addEventListener('click', function () {
        var scenario = this.getAttribute('data-scenario');
        syncScenarioButtons(scenario);
        simulator.setScenario(scenario);
        appendLog('INFO', 'Scenario simulatore impostato: ' + scenario);
      });
    }

    els.btnManualBaseline.addEventListener('click', fixBaselineManually);

    els.chkAutoscale.addEventListener('change', function () {
      ppgChart.setAutoScale(this.checked);
    });

    els.ppgWindow.addEventListener('change', function () {
      ppgChart.setMaxSamples(Number(this.value));
    });

    els.btnPauseChart.addEventListener('click', function () {
      var nextPaused = !ppgChart.paused;
      ppgChart.setPaused(nextPaused);
      this.textContent = nextPaused ? 'Riprendi Grafico' : 'Pausa Grafico';
    });

    els.btnClearChart.addEventListener('click', function () {
      ppgChart.clear();
      trendChart.clear();
      state.adcMin = 1023;
      state.adcMax = 0;
      els.kpiAdcRange.textContent = 'Min/Max: --';
    });

    els.btnExportLive.addEventListener('click', function () {
      if (state.liveSamples.length === 0) return;
      var rows = state.liveSamples.map(function (s, idx) {
        return (
          (idx + 1) +
          ',' +
          new Date(s.timestamp).toISOString() +
          ',' +
          s.adc +
          ',' +
          s.bpm +
          ',' +
          s.temp.toFixed(1) +
          ',' +
          s.status
        );
      });
      downloadCsv(
        'truthmeter_live_' + buildTimestampSuffix() + '.csv',
        'Index,TimestampISO,ADC,BPM,Temp_C,Stato',
        rows
      );
    });

    els.btnExportFlash.addEventListener('click', function () {
      if (state.flashRecords.length === 0) return;
      var rows = state.flashRecords.map(function (r) {
        return r.index + ',' + r.adc + ',' + r.bpm + ',' + r.temp.toFixed(1) + ',' + r.status;
      });
      downloadCsv(
        'truthmeter_flash_' + buildTimestampSuffix() + '.csv',
        'Index,ADC,BPM,Temp_C,Stato',
        rows
      );
    });

    els.btnClearLog.addEventListener('click', function () {
      els.uartLog.innerHTML = '';
    });

    // Initial UI state
    updateConnectionUI();
    updateSystemStatus(3);
    appendLog('INFO', 'Interfaccia TruthMeter pronta. Seleziona Connetti USB o Simulatore.');
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window);
