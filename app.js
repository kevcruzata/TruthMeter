(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  var STATUS_INFO = {
    0: {
      label: 'Acquisizione OK',
      hint: 'Segnale stabile. Acquisizione biometrica in corso.',
      pillClass: 'status-pill-ok',
      dotClass: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]',
      tagLabel: 'OK',
      tagClass: 'bg-emerald-500/15 text-emerald-700'
    },
    1: {
      label: 'Movimento rilevato',
      hint: 'Misura disturbata (accelerometro I2C): tieni fermo il dito.',
      pillClass: 'status-pill-motion',
      dotClass: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.85)]',
      tagLabel: 'Movimento',
      tagClass: 'bg-amber-500/20 text-amber-800'
    },
    2: {
      label: 'Calibrazione in corso',
      hint: 'Acquisizione valori di riferimento (Baseline)...',
      pillClass: 'status-pill-cal',
      dotClass: 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.75)]',
      tagLabel: 'Calibrazione',
      tagClass: 'bg-sky-500/15 text-sky-800'
    },
    3: {
      label: 'Pronto · Idle',
      hint: 'Premi Avvia (\'S\') per iniziare l\'acquisizione.',
      pillClass: 'status-pill-idle',
      dotClass: 'bg-slate-400',
      tagLabel: 'Idle',
      tagClass: 'bg-slate-500/15 text-slate-700'
    }
  };

  function showFlexEl(el) {
    el.classList.remove('hidden');
    el.classList.add('flex');
  }

  function hideFlexEl(el) {
    el.classList.add('hidden');
    el.classList.remove('flex');
  }

  function initApp() {
    var TM = global.TruthMeter;

    var els = {
      baudSelect: document.getElementById('baud-select'),
      btnConnect: document.getElementById('btn-connect'),
      btnConnectLabel: document.getElementById('btn-connect-label'),
      btnSimulator: document.getElementById('btn-simulator'),
      btnSimulatorLabel: document.getElementById('btn-simulator-label'),
      statusPill: document.getElementById('status-pill'),
      statusDot: document.getElementById('status-dot'),
      statusLabel: document.getElementById('status-label'),
      browserWarning: document.getElementById('browser-warning'),

      cmdButtons: Array.prototype.slice.call(document.querySelectorAll('.cmd-btn')),
      cmdStart: document.getElementById('cmd-start'),
      cmdStop: document.getElementById('cmd-stop'),
      cmdBaseline: document.getElementById('cmd-baseline'),
      cmdDump: document.getElementById('cmd-dump'),
      cmdErase: document.getElementById('cmd-erase'),
      sessionHint: document.getElementById('session-hint'),

      simStrip: document.getElementById('simulator-strip'),
      simScenarioBtns: Array.prototype.slice.call(document.querySelectorAll('.sim-scenario-btn')),

      heartIcon: document.getElementById('heart-icon'),
      kpiBpm: document.getElementById('kpi-bpm'),
      kpiBpmBase: document.getElementById('kpi-bpm-base'),
      kpiTemp: document.getElementById('kpi-temp'),
      kpiTempBase: document.getElementById('kpi-temp-base'),

      chkAutoscale: document.getElementById('chk-autoscale'),
      ppgWindow: document.getElementById('ppg-window'),
      btnPauseChart: document.getElementById('btn-pause-chart'),
      btnClearChart: document.getElementById('btn-clear-chart'),
      ppgCanvas: document.getElementById('ppg-canvas'),

      flashStatusBadge: document.getElementById('flash-status-badge'),
      btnExportFlash: document.getElementById('btn-export-flash'),
      flashCount: document.getElementById('flash-count'),
      flashBpmAvg: document.getElementById('flash-bpm-avg'),
      flashTempAvg: document.getElementById('flash-temp-avg'),
      flashCanvas: document.getElementById('flash-canvas'),
      flashTableBody: document.getElementById('flash-table-body'),
      flashTableNote: document.getElementById('flash-table-note'),

      toastContainer: document.getElementById('toast-container'),
      eraseModal: document.getElementById('erase-modal'),
      btnEraseCancel: document.getElementById('btn-erase-cancel'),
      btnEraseConfirm: document.getElementById('btn-erase-confirm')
    };

    // Charts
    var ppgChart = new TM.PPGChart(els.ppgCanvas, { maxSamples: 400, autoScale: true });
    var flashChart = new TM.FlashChart(els.flashCanvas);

    // State
    var state = {
      transport: 'none', // 'none' | 'serial' | 'simulator'
      flashRecords: [],
      lastStatus: 3,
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
      showFlexEl(els.browserWarning);
      els.btnConnect.disabled = true;
      els.btnConnect.title = 'Web Serial API non supportata in questo browser';
    }

    // UART Parser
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
        updateSystemStatus(3);
        showToast('Basys MX3 connessa (' + info.baudRate + ' baud).', 'success');
      },
      onChunk: function (text) {
        parser.feed(text);
      },
      onError: function (msg) {
        showToast(msg, 'error');
      },
      onDisconnect: function (reason) {
        if (state.transport === 'serial') {
          state.transport = 'none';
        }
        parser.reset();
        updateConnectionUI();
        setDisconnectedStatus();
        els.heartIcon.classList.remove('heart-beating');
        showToast(reason || 'Dispositivo USB disconnesso.', 'warning');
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

    function showToast(message, variant) {
      var borderTone = 'border-l-4 border-l-sky-500';
      if (variant === 'success') borderTone = 'border-l-4 border-l-emerald-500';
      else if (variant === 'warning') borderTone = 'border-l-4 border-l-amber-500';
      else if (variant === 'error') borderTone = 'border-l-4 border-l-rose-500';

      var toast = document.createElement('div');
      toast.className = 'liquid-toast rounded-2xl px-4 py-3 text-sm font-medium text-slate-800 ' + borderTone;
      toast.textContent = message;
      els.toastContainer.appendChild(toast);

      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 4200);
    }

    function setDisconnectedStatus() {
      els.statusPill.className = 'liquid-pill status-pill-idle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700';
      els.statusDot.className = 'h-2.5 w-2.5 rounded-full bg-slate-400';
      els.statusLabel.textContent = 'Disconnesso';
      els.sessionHint.innerHTML = 'Collega la scheda via USB o attiva il Simulatore, poi premi <strong>Avvia</strong>.';
    }

    function updateSystemStatus(statusCode) {
      if (state.transport === 'none') {
        setDisconnectedStatus();
        return;
      }
      var info = STATUS_INFO[statusCode] || STATUS_INFO[3];
      els.statusPill.className = 'liquid-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ' + info.pillClass;
      els.statusDot.className = 'h-2.5 w-2.5 rounded-full ' + info.dotClass;
      els.statusLabel.textContent = info.label;
      els.sessionHint.textContent = info.hint;
    }

    function updateConnectionUI() {
      var isSerial = state.transport === 'serial';
      var isSim = state.transport === 'simulator';
      var isConnected = isSerial || isSim;

      els.baudSelect.disabled = isSerial;

      if (isSerial) {
        els.btnConnectLabel.textContent = 'Disconnetti';
        els.btnConnect.className = 'liquid-btn liquid-btn-danger inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold';
        els.btnConnect.disabled = false;

        els.btnSimulator.disabled = true;
        els.btnSimulator.setAttribute('aria-pressed', 'false');
        els.btnSimulator.className = 'liquid-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-700';
        els.btnSimulatorLabel.textContent = 'Simulatore';
        hideFlexEl(els.simStrip);
      } else if (isSim) {
        els.btnConnect.disabled = true;
        els.btnConnectLabel.textContent = 'Connetti USB';
        els.btnConnect.className = 'liquid-btn liquid-btn-primary inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold';

        els.btnSimulator.disabled = false;
        els.btnSimulator.setAttribute('aria-pressed', 'true');
        els.btnSimulator.className = 'liquid-btn liquid-btn-sim-active inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold';
        els.btnSimulatorLabel.textContent = 'Esci da Simulatore';
        showFlexEl(els.simStrip);
      } else {
        els.btnConnect.disabled = !serialSupported;
        els.btnConnectLabel.textContent = 'Connetti USB';
        els.btnConnect.className = 'liquid-btn liquid-btn-primary inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold';

        els.btnSimulator.disabled = false;
        els.btnSimulator.setAttribute('aria-pressed', 'false');
        els.btnSimulator.className = 'liquid-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-700';
        els.btnSimulatorLabel.textContent = 'Simulatore';
        hideFlexEl(els.simStrip);
      }

      for (var i = 0; i < els.cmdButtons.length; i++) {
        els.cmdButtons[i].disabled = !isConnected;
      }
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

    // --- Baseline Calibration ---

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
        els.kpiBpmBase.textContent = 'Baseline: ' + state.baseline.bpm + ' BPM';
        els.kpiTempBase.textContent = 'Baseline: ' + state.baseline.temp.toFixed(1) + ' °C';
        showToast(
          'Baseline salvata: ' + state.baseline.bpm + ' BPM · ' + state.baseline.temp.toFixed(1) + ' °C',
          'success'
        );
      }
      state.baseline.calibrating = false;
    }

    // --- Telemetry Handlers ---

    function handleLiveSample(sample) {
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

      state.lastStatus = sample.status;
      updateSystemStatus(sample.status);

      // Update Frequenza Cardiaca & Temperatura
      els.kpiBpm.textContent = String(sample.bpm);
      els.kpiTemp.textContent = sample.temp.toFixed(1);

      if (sample.status === 0 || sample.status === 2) {
        els.heartIcon.classList.add('heart-beating');
      } else {
        els.heartIcon.classList.remove('heart-beating');
      }

      // Update Oscilloscopio
      ppgChart.push(sample);
    }

    function handleFlashStart() {
      state.flashRecords = [];
      els.flashStatusBadge.textContent = 'Download in corso...';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-sky-700 bg-sky-500/15 border-sky-300';
      els.btnExportFlash.disabled = true;
    }

    function handleFlashProgress(count) {
      els.flashStatusBadge.textContent = 'Scaricati ' + count + '...';
    }

    function handleFlashEnd(records) {
      state.flashRecords = records || [];
      var count = state.flashRecords.length;

      els.flashStatusBadge.textContent = count + ' campioni';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-emerald-800 bg-emerald-500/15 border-emerald-300';
      els.btnExportFlash.disabled = count === 0;

      renderFlashSummary(state.flashRecords);
      flashChart.setRecords(state.flashRecords);
      renderFlashTable(state.flashRecords);

      if (count > 0) {
        showToast('Memoria Flash scaricata (' + count + ' campioni).', 'success');
      } else {
        showToast('Memoria Flash vuota (0 campioni).', 'warning');
      }
    }

    function handleRawLine(line) {
      if (line === 'FLASH_ERASED') {
        clearFlashUI();
        showToast('Memoria Flash cancellata.', 'success');
      }
    }

    function renderFlashSummary(records) {
      var n = records.length;
      els.flashCount.textContent = String(n);

      if (n === 0) {
        els.flashBpmAvg.textContent = '--';
        els.flashTempAvg.textContent = '-- °C';
        return;
      }

      var bpmSum = 0;
      var tempSum = 0;
      for (var i = 0; i < n; i++) {
        bpmSum += records[i].bpm;
        tempSum += records[i].temp;
      }

      els.flashBpmAvg.textContent = Math.round(bpmSum / n) + ' BPM';
      els.flashTempAvg.textContent = (tempSum / n).toFixed(1) + ' °C';
    }

    function renderFlashTable(records) {
      var tbody = els.flashTableBody;
      tbody.innerHTML = '';

      if (records.length === 0) {
        var emptyTr = document.createElement('tr');
        var emptyTd = document.createElement('td');
        emptyTd.colSpan = 5;
        emptyTd.className = 'px-4 py-6 text-center text-slate-500';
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
        tr.className = 'hover:bg-white/40 transition-colors';

        var tdIdx = document.createElement('td');
        tdIdx.className = 'tabular px-4 py-2 font-medium text-slate-500';
        tdIdx.textContent = String(rec.index);

        var tdAdc = document.createElement('td');
        tdAdc.className = 'tabular px-4 py-2 font-semibold text-slate-800';
        tdAdc.textContent = String(rec.adc);

        var tdBpm = document.createElement('td');
        tdBpm.className = 'tabular px-4 py-2 text-slate-700';
        tdBpm.textContent = String(rec.bpm);

        var tdTemp = document.createElement('td');
        tdTemp.className = 'tabular px-4 py-2 text-slate-700';
        tdTemp.textContent = rec.temp.toFixed(1) + ' °C';

        var tdSt = document.createElement('td');
        tdSt.className = 'px-4 py-2';
        var tag = document.createElement('span');
        var stInfo = STATUS_INFO[rec.status] || STATUS_INFO[3];
        tag.className = 'inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' + stInfo.tagClass;
        tag.textContent = stInfo.tagLabel;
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
          'Mostrate le prime ' + maxRows + ' righe su ' + records.length + '. Il grafico e l\'esportazione CSV includono tutti i campioni.';
        els.flashTableNote.classList.remove('hidden');
      } else {
        els.flashTableNote.classList.add('hidden');
      }
    }

    function clearFlashUI() {
      state.flashRecords = [];
      els.flashStatusBadge.textContent = 'Cancellata';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-slate-600';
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
        } catch (err) {
          showToast('Errore invio comando \'' + char + '\': ' + err.message, 'error');
        }
      } else if (state.transport === 'simulator') {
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
      showFlexEl(els.eraseModal);
      els.btnEraseCancel.focus();
    }

    function closeEraseModal() {
      hideFlexEl(els.eraseModal);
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
          return;
        }
        var msg = err && err.message ? err.message : 'Impossibile aprire la porta seriale.';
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
        setDisconnectedStatus();
        els.heartIcon.classList.remove('heart-beating');
        return;
      }

      state.transport = 'simulator';
      parser.reset();
      simulator.start();
      syncScenarioButtons('normal');
      updateConnectionUI();
      updateSystemStatus(3);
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
      });
    }

    els.chkAutoscale.addEventListener('change', function () {
      ppgChart.setAutoScale(this.checked);
    });

    els.ppgWindow.addEventListener('change', function () {
      ppgChart.setMaxSamples(Number(this.value));
    });

    els.btnPauseChart.addEventListener('click', function () {
      var nextPaused = !ppgChart.paused;
      ppgChart.setPaused(nextPaused);
      this.textContent = nextPaused ? 'Riprendi' : 'Pausa';
    });

    els.btnClearChart.addEventListener('click', function () {
      ppgChart.clear();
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

    // Initial UI state
    updateConnectionUI();
    setDisconnectedStatus();
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window);
