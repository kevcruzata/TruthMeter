(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  var STATUS_INFO = {
    0: {
      label: 'Acquisizione OK',
      hint: 'Segnale stabile. Acquisizione biometrica in corso.',
      pillClass: 'status-pill-ok',
      dotClass: 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]',
      tagLabel: 'OK',
      tagClass: 'bg-green-500/20 text-green-300'
    },
    1: {
      label: 'Movimento rilevato',
      hint: 'Misura disturbata (accelerometro I2C): tieni fermo il dito.',
      pillClass: 'status-pill-motion',
      dotClass: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]',
      tagLabel: 'Movimento',
      tagClass: 'bg-amber-500/20 text-amber-300'
    },
    2: {
      label: 'Calibrazione in corso',
      hint: 'Acquisizione valori di riferimento (Baseline)...',
      pillClass: 'status-pill-cal',
      dotClass: 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.85)]',
      tagLabel: 'Calibrazione',
      tagClass: 'bg-blue-500/20 text-blue-300'
    },
    3: {
      label: 'Pronto · Idle',
      hint: 'Premi Avvia per iniziare l\'acquisizione.',
      pillClass: 'status-pill-idle',
      dotClass: 'bg-slate-400',
      tagLabel: 'Idle',
      tagClass: 'bg-slate-500/20 text-slate-300'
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

  function formatClock(date) {
    var d = date || new Date();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    var ss = String(d.getSeconds()).padStart(2, '0');
    return hh + ':' + mm + ':' + ss;
  }

  function initApp() {
    var TM = global.TruthMeter;

    var els = {
      landingScreen: document.getElementById('landing-screen'),
      appDashboard: document.getElementById('app-dashboard'),
      btnStartTesting: document.getElementById('btn-start-testing'),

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
      cmdRestart: document.getElementById('cmd-restart'),
      cmdDump: document.getElementById('cmd-dump'),
      cmdErase: document.getElementById('cmd-erase'),
      verdictPill: document.getElementById('verdict-pill'),
      verdictDot: document.getElementById('verdict-dot'),
      verdictLabel: document.getElementById('verdict-label'),
      stressScoreLabel: document.getElementById('stress-score-label'),
      stressBarFill: document.getElementById('stress-bar-fill'),
      thresholdSelect: document.getElementById('threshold-select'),
      tempThresholdSelect: document.getElementById('temp-threshold-select'),
      sessionHint: document.getElementById('session-hint'),

      simStrip: document.getElementById('simulator-strip'),
      simScenarioBtns: Array.prototype.slice.call(document.querySelectorAll('.sim-scenario-btn')),

      sectionCollapseBtns: Array.prototype.slice.call(document.querySelectorAll('[data-collapse-section]')),
      sectionFlash: document.getElementById('section-flash'),
      sectionTerminal: document.getElementById('section-terminal'),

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

      btnToggleBaseline: document.getElementById('btn-toggle-baseline'),
      btnClearTrend: document.getElementById('btn-clear-trend'),
      trendCanvas: document.getElementById('trend-canvas'),

      flashStatusBadge: document.getElementById('flash-status-badge'),
      btnExportFlash: document.getElementById('btn-export-flash'),
      flashCount: document.getElementById('flash-count'),
      flashBpmAvg: document.getElementById('flash-bpm-avg'),
      flashTempAvg: document.getElementById('flash-temp-avg'),
      flashCanvas: document.getElementById('flash-canvas'),
      flashTableBody: document.getElementById('flash-table-body'),
      flashTableNote: document.getElementById('flash-table-note'),

      chkTermLive: document.getElementById('chk-term-live'),
      btnClearTerminal: document.getElementById('btn-clear-terminal'),
      serialTerminal: document.getElementById('serial-terminal'),
      terminalForm: document.getElementById('terminal-form'),
      terminalInput: document.getElementById('terminal-input'),
      btnTerminalSend: document.getElementById('btn-terminal-send'),

      toastContainer: document.getElementById('toast-container'),
      eraseModal: document.getElementById('erase-modal'),
      btnEraseCancel: document.getElementById('btn-erase-cancel'),
      btnEraseConfirm: document.getElementById('btn-erase-confirm')
    };

    var sectionMap = {
      flash: els.sectionFlash,
      terminal: els.sectionTerminal
    };

    var ppgChart = new TM.PPGChart(els.ppgCanvas, { maxSamples: 400, autoScale: true });
    var trendChart = new TM.TrendChart(els.trendCanvas, { maxPoints: 240 });
    var flashChart = new TM.FlashChart(els.flashCanvas);

    var state = {
      transport: 'none', // 'none' | 'serial' | 'simulator'
      flashRecords: [],
      lastStatus: 3,
      lastSample: null,
      lastTrendPushAt: 0,
      lieBpmThreshold: 12,
      lieTempThreshold: 0.3,
      showBaseline: true,
      collapsedSections: {
        flash: true,
        terminal: true
      },
      baseline: {
        bpm: null,
        temp: null,
        bpmSum: 0,
        tempSum: 0,
        count: 0,
        calibrating: false,
        seedBpmSum: 0,
        seedTempSum: 0,
        seedCount: 0
      }
    };

    var serialSupported = TM.SerialManager.isSupported();
    if (!serialSupported) {
      showFlexEl(els.browserWarning);
      els.btnConnect.disabled = true;
      els.btnConnect.title = 'Web Serial API non supportata in questo browser';
    }

    var parser = new TM.UARTParser({
      onSample: handleLiveSample,
      onFlashStart: handleFlashStart,
      onFlashProgress: handleFlashProgress,
      onFlashEnd: handleFlashEnd,
      onRawLine: handleRawLine
    });

    var serialManager = new TM.SerialManager({
      onConnect: function (info) {
        state.transport = 'serial';
        parser.reset();
        updateConnectionUI();
        updateSystemStatus(3);
        appendTerminal('SYS', 'Porta seriale aperta a ' + info.baudRate + ' baud (8N1).');
        showToast('Basys MX3 connessa (' + info.baudRate + ' baud).', 'success');
      },
      onChunk: function (text) {
        parser.feed(text);
      },
      onError: function (msg) {
        appendTerminal('ERR', msg);
        showToast(msg, 'error');
      },
      onDisconnect: function (reason) {
        if (state.transport === 'serial') {
          state.transport = 'none';
        }
        state.lastSample = null;
        parser.reset();
        updateConnectionUI();
        setDisconnectedStatus();
        els.heartIcon.classList.remove('heart-beating');
        appendTerminal('SYS', reason || 'Dispositivo USB disconnesso.');
        showToast(reason || 'Dispositivo USB disconnesso.', 'warning');
      }
    });

    var simulator = new TM.Simulator({
      onChunk: function (text) {
        parser.feed(text);
      },
      onScenarioAutoChange: function (scenarioName) {
        syncScenarioButtons(scenarioName);
      }
    });

    // --- Landing Screen Transition ---

    els.btnStartTesting.addEventListener('click', function () {
      hideFlexEl(els.landingScreen);
      showFlexEl(els.appDashboard);
      document.body.classList.add('dashboard-active');
      global.requestAnimationFrame(function () {
        ppgChart.requestDraw();
        trendChart.requestDraw();
        flashChart.draw();
      });
    });

    // --- Section Collapse Manager ---

    function setSectionCollapsed(name, collapsed) {
      var card = sectionMap[name];
      if (!card) return;

      var wrap = card.querySelector('.section-body-wrap');
      var isCollapsed = Boolean(collapsed);
      state.collapsedSections[name] = isCollapsed;

      card.classList.toggle('is-collapsed', isCollapsed);

      for (var i = 0; i < els.sectionCollapseBtns.length; i++) {
        var btn = els.sectionCollapseBtns[i];
        if (btn.getAttribute('data-collapse-section') === name) {
          btn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
        }
      }

      if (!isCollapsed && name === 'flash') {
        global.requestAnimationFrame(function () {
          flashChart.draw();
        });
      }
      if (!isCollapsed && name === 'flash' && wrap) {
        var onDone = function (e) {
          if (e.target === wrap && e.propertyName === 'grid-template-rows') {
            wrap.removeEventListener('transitionend', onDone);
            flashChart.draw();
          }
        };
        wrap.addEventListener('transitionend', onDone);
      }
    }

    // --- Serial Terminal ---

    function appendTerminal(kind, message) {
      var div = document.createElement('div');
      var cls = 'term-sys';
      if (kind === 'TX') cls = 'term-tx';
      else if (kind === 'RX') cls = 'term-rx';
      else if (kind === 'ERR') cls = 'term-err';

      div.className = 'term-entry ' + cls;

      var timeSpan = document.createElement('span');
      timeSpan.className = 'term-time';
      timeSpan.textContent = '[' + formatClock() + ']';

      var tagSpan = document.createElement('span');
      tagSpan.className = 'term-tag';
      tagSpan.textContent = kind;

      var msgSpan = document.createElement('span');
      msgSpan.textContent = message;

      div.appendChild(timeSpan);
      div.appendChild(tagSpan);
      div.appendChild(msgSpan);

      els.serialTerminal.appendChild(div);

      while (els.serialTerminal.childElementCount > 250) {
        els.serialTerminal.removeChild(els.serialTerminal.firstElementChild);
      }
      els.serialTerminal.scrollTop = els.serialTerminal.scrollHeight;
    }

    // --- UI Helpers ---

    function showToast(message, variant) {
      var borderTone = 'border-l-4 border-l-blue-500';
      if (variant === 'success') borderTone = 'border-l-4 border-l-green-500';
      else if (variant === 'warning') borderTone = 'border-l-4 border-l-amber-400';
      else if (variant === 'error') borderTone = 'border-l-4 border-l-red-500';

      var toast = document.createElement('div');
      toast.className = 'liquid-toast rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 ' + borderTone;
      toast.textContent = message;
      els.toastContainer.appendChild(toast);

      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 4200);
    }

    function setVerdict(kind, text, stressScore) {
      var pillMap = {
        truth: 'verdict-truth',
        lie: 'verdict-lie',
        motion: 'verdict-motion',
        cal: 'verdict-cal',
        idle: 'verdict-idle'
      };
      var dotMap = {
        truth: 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]',
        lie: 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]',
        motion: 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.85)]',
        cal: 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.85)]',
        idle: 'bg-slate-400'
      };
      els.verdictPill.classList.remove('verdict-truth', 'verdict-lie', 'verdict-motion', 'verdict-cal', 'verdict-idle');
      els.verdictPill.classList.add(pillMap[kind] || 'verdict-idle');
      els.verdictDot.className = 'h-3.5 w-3.5 shrink-0 rounded-full ' + (dotMap[kind] || 'bg-slate-400');
      els.verdictLabel.textContent = text;

      if (typeof stressScore === 'number' && Number.isFinite(stressScore)) {
        var pct = Math.max(0, Math.min(100, Math.round(stressScore)));
        els.stressScoreLabel.textContent = 'Stress: ' + pct + '%';
        els.stressBarFill.style.width = pct + '%';
      } else {
        els.stressScoreLabel.textContent = 'Stress: --%';
        els.stressBarFill.style.width = '0%';
      }
    }

    function updateVerdict(sample) {
      if (!sample || state.transport === 'none' || sample.status === 3) {
        setVerdict('idle', 'In attesa', null);
        return;
      }
      if (sample.status === 1) {
        setVerdict('motion', 'Misura disturbata', null);
        return;
      }
      if (sample.status === 2) {
        setVerdict('cal', 'Calibrazione', null);
        return;
      }
      if (state.baseline.bpm === null || state.baseline.temp === null) {
        setVerdict('idle', 'In attesa', null);
        return;
      }

      var deltaBpm = Math.max(0, sample.bpm - state.baseline.bpm);
      var deltaTempCalo = Math.round(Math.max(0, state.baseline.temp - sample.temp) * 1000) / 1000;
      var rawStress = (deltaBpm / state.lieBpmThreshold) * 70 + (deltaTempCalo / state.lieTempThreshold) * 30;
      var stressScore = Math.max(0, Math.min(100, Math.round(rawStress)));
      var isLie =
        rawStress >= 100 ||
        deltaBpm >= state.lieBpmThreshold ||
        deltaTempCalo >= state.lieTempThreshold;

      if (isLie) {
        setVerdict('lie', 'Stress Rilevato - Bugia', stressScore);
      } else {
        setVerdict('truth', 'Calma - Verità', stressScore);
      }
    }

    function setDisconnectedStatus() {
      els.statusPill.className = 'liquid-pill status-pill-idle inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold';
      els.statusDot.className = 'h-2.5 w-2.5 rounded-full bg-slate-400';
      els.statusLabel.textContent = 'Disconnesso';
      els.sessionHint.innerHTML = 'Collega il dispositivo via USB o attiva il Simulatore, poi premi <strong>Avvia</strong>.';
      setVerdict('idle', 'In attesa', null);
    }

    function updateSystemStatus(statusCode) {
      if (state.transport === 'none') {
        setDisconnectedStatus();
        return;
      }
      var info = STATUS_INFO[statusCode] || STATUS_INFO[3];
      els.statusPill.className = 'liquid-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ' + info.pillClass;
      els.statusDot.className = 'h-2.5 w-2.5 rounded-full ' + info.dotClass;
      els.statusLabel.textContent = info.label;
      els.sessionHint.textContent = info.hint;
    }

    function updateConnectionUI() {
      var isSerial = state.transport === 'serial';
      var isSim = state.transport === 'simulator';
      var isConnected = isSerial || isSim;

      els.baudSelect.disabled = isSerial;
      els.terminalInput.disabled = !isConnected;
      els.btnTerminalSend.disabled = !isConnected;

      if (isSerial) {
        els.btnConnectLabel.textContent = 'Disconnetti';
        els.btnConnect.className = 'liquid-btn liquid-btn-danger inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold';
        els.btnConnect.disabled = false;

        els.btnSimulator.disabled = true;
        els.btnSimulator.setAttribute('aria-pressed', 'false');
        els.btnSimulator.className = 'liquid-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-100';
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
        els.btnSimulator.className = 'liquid-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-100';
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

    function applyBaseline(bpm, temp) {
      state.baseline.bpm = bpm;
      state.baseline.temp = temp;
      trendChart.setBaseline(bpm, temp);
      els.kpiBpmBase.textContent = 'Baseline: ' + bpm + ' BPM';
      els.kpiTempBase.textContent = 'Baseline: ' + temp.toFixed(1) + ' °C';
    }

    function resetBaselineAccumulator() {
      state.baseline.bpmSum = 0;
      state.baseline.tempSum = 0;
      state.baseline.count = 0;
      state.baseline.calibrating = true;
    }

    function lockBaselineFromAccumulator() {
      if (state.baseline.count > 0) {
        var bpm = Math.round(state.baseline.bpmSum / state.baseline.count);
        var temp = Number((state.baseline.tempSum / state.baseline.count).toFixed(1));
        applyBaseline(bpm, temp);
        appendTerminal('SYS', 'Baseline salvata: ' + bpm + ' BPM · ' + temp.toFixed(1) + ' °C');
        showToast('Baseline salvata: ' + bpm + ' BPM · ' + temp.toFixed(1) + ' °C', 'success');
      }
      state.baseline.calibrating = false;
    }

    // --- Telemetry Handlers ---

    function handleLiveSample(sample) {
      if (els.chkTermLive.checked) {
        appendTerminal('RX', sample.raw);
      }

      if (sample.status === 2) {
        if (!state.baseline.calibrating) {
          resetBaselineAccumulator();
        }
        if (sample.bpm > 0) {
          state.baseline.bpmSum += sample.bpm;
          state.baseline.tempSum += sample.temp;
          state.baseline.count += 1;

          // Update running baseline live during calibration
          var liveBpm = Math.round(state.baseline.bpmSum / state.baseline.count);
          var liveTemp = Number((state.baseline.tempSum / state.baseline.count).toFixed(1));
          applyBaseline(liveBpm, liveTemp);
        }
      } else {
        if (state.lastStatus === 2) {
          lockBaselineFromAccumulator();
        }
        // Auto-seed initial baseline from first 5 valid OK samples if none calibrated yet
        if (state.baseline.bpm === null && sample.status === 0 && sample.bpm > 0) {
          state.baseline.seedBpmSum += sample.bpm;
          state.baseline.seedTempSum += sample.temp;
          state.baseline.seedCount += 1;
          if (state.baseline.seedCount >= 5) {
            var seedBpm = Math.round(state.baseline.seedBpmSum / state.baseline.seedCount);
            var seedTemp = Number((state.baseline.seedTempSum / state.baseline.seedCount).toFixed(1));
            applyBaseline(seedBpm, seedTemp);
          }
        }
      }

      state.lastStatus = sample.status;
      state.lastSample = sample;
      updateSystemStatus(sample.status);
      updateVerdict(sample);

      els.kpiBpm.textContent = String(sample.bpm);
      els.kpiTemp.textContent = sample.temp.toFixed(1);

      if (sample.status === 0 || sample.status === 2) {
        els.heartIcon.classList.add('heart-beating');
      } else {
        els.heartIcon.classList.remove('heart-beating');
      }

      ppgChart.push(sample);

      var now = Date.now();
      if (now - state.lastTrendPushAt >= 200) {
        state.lastTrendPushAt = now;
        trendChart.push(sample.bpm, sample.temp);
      }
    }

    function handleFlashStart() {
      state.flashRecords = [];
      els.flashStatusBadge.textContent = 'Download in corso...';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-blue-300 border-blue-400/35';
      els.btnExportFlash.disabled = true;
      appendTerminal('RX', 'FLASH_START');
    }

    function handleFlashProgress(count) {
      els.flashStatusBadge.textContent = 'Scaricati ' + count + '...';
    }

    function handleFlashEnd(records) {
      state.flashRecords = records || [];
      var count = state.flashRecords.length;

      els.flashStatusBadge.textContent = count + ' campioni';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-green-300 border-green-400/35';
      els.btnExportFlash.disabled = count === 0;
      appendTerminal('RX', 'FLASH_END (' + count + ' campioni)');

      renderFlashSummary(state.flashRecords);
      flashChart.setRecords(state.flashRecords);
      renderFlashTable(state.flashRecords);

      if (count > 0) {
        showToast('Salvataggio scaricato (' + count + ' campioni).', 'success');
      } else {
        showToast('Nessun dato salvato disponibile (0 campioni).', 'warning');
      }
    }

    function handleRawLine(line) {
      appendTerminal('RX', line);
      if (line === 'FLASH_ERASED') {
        clearFlashUI();
        showToast('Dati salvati cancellati.', 'success');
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
        emptyTd.className = 'px-4 py-6 text-center text-slate-400';
        emptyTd.textContent = 'Nessun dato salvato.';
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
        tr.className = 'hover:bg-white/5 transition-colors';

        var tdIdx = document.createElement('td');
        tdIdx.className = 'tabular px-4 py-2 font-medium text-slate-400';
        tdIdx.textContent = String(rec.index);

        var tdAdc = document.createElement('td');
        tdAdc.className = 'tabular px-4 py-2 font-semibold text-white';
        tdAdc.textContent = String(rec.adc);

        var tdBpm = document.createElement('td');
        tdBpm.className = 'tabular px-4 py-2 text-slate-200';
        tdBpm.textContent = String(rec.bpm);

        var tdTemp = document.createElement('td');
        tdTemp.className = 'tabular px-4 py-2 text-slate-200';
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
      els.flashStatusBadge.textContent = 'Cancellato';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-slate-300';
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
          appendTerminal('TX', char);
        } catch (err) {
          appendTerminal('ERR', err.message);
          showToast('Errore invio comando: ' + err.message, 'error');
        }
      } else if (state.transport === 'simulator') {
        appendTerminal('TX', char + ' (Simulatore)');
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
        appendTerminal('ERR', msg);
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
        state.lastSample = null;
        parser.reset();
        updateConnectionUI();
        setDisconnectedStatus();
        els.heartIcon.classList.remove('heart-beating');
        appendTerminal('SYS', 'Simulatore disattivato.');
        return;
      }

      state.transport = 'simulator';
      parser.reset();
      simulator.start();
      syncScenarioButtons('normal');
      updateConnectionUI();
      updateSystemStatus(3);
      appendTerminal('SYS', 'Simulatore attivato. Premi Avvia per iniziare.');
      showToast('Simulatore attivo. Premi Avvia.', 'success');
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

    async function restartAll() {
      if (state.transport === 'serial') {
        try {
          await serialManager.sendCommand('P');
        } catch (_e) {
          // Ignore stop write error during restart
        }
      } else if (state.transport === 'simulator') {
        simulator.reset();
        syncScenarioButtons('normal');
      }

      parser.reset();
      state.lastStatus = 3;
      state.lastSample = null;
      state.lastTrendPushAt = 0;
      state.baseline = {
        bpm: null,
        temp: null,
        bpmSum: 0,
        tempSum: 0,
        count: 0,
        calibrating: false,
        seedBpmSum: 0,
        seedTempSum: 0,
        seedCount: 0
      };

      els.kpiBpm.textContent = '--';
      els.kpiTemp.textContent = '--.-';
      els.kpiBpmBase.textContent = 'Baseline: --';
      els.kpiTempBase.textContent = 'Baseline: --';
      els.heartIcon.classList.remove('heart-beating');

      ppgChart.clear();
      ppgChart.setPaused(false);
      els.btnPauseChart.textContent = 'Pausa';

      trendChart.clear();
      trendChart.setBaseline(null, null);
      state.showBaseline = true;
      trendChart.setShowBaseline(true);
      els.btnToggleBaseline.setAttribute('aria-pressed', 'true');

      clearFlashUI();
      els.flashStatusBadge.textContent = 'Pronto';

      els.serialTerminal.innerHTML = '';
      appendTerminal('SYS', 'Tutto riavviato.');

      if (state.transport === 'none') {
        setDisconnectedStatus();
      } else {
        updateSystemStatus(3);
        setVerdict('idle', 'In attesa', null);
      }

      showToast('Sessione riavviata.', 'success');
    }

    els.cmdRestart.addEventListener('click', function () {
      restartAll();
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
        appendTerminal('SYS', 'Scenario simulatore: ' + scenario);
      });
    }

    for (var cIdx = 0; cIdx < els.sectionCollapseBtns.length; cIdx++) {
      els.sectionCollapseBtns[cIdx].addEventListener('click', function () {
        var name = this.getAttribute('data-collapse-section');
        setSectionCollapsed(name, !state.collapsedSections[name]);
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

    els.btnToggleBaseline.addEventListener('click', function () {
      state.showBaseline = !state.showBaseline;
      this.setAttribute('aria-pressed', state.showBaseline ? 'true' : 'false');
      trendChart.setShowBaseline(state.showBaseline);
    });

    els.thresholdSelect.addEventListener('change', function () {
      var val = Number(this.value) || 12;
      state.lieBpmThreshold = val;
      trendChart.setLieThreshold(val);
      if (state.lastSample) {
        updateVerdict(state.lastSample);
      }
    });

    els.tempThresholdSelect.addEventListener('change', function () {
      var val = Number(this.value) || 0.3;
      state.lieTempThreshold = val;
      trendChart.setLieTempThreshold(val);
      if (state.lastSample) {
        updateVerdict(state.lastSample);
      }
    });

    els.btnClearTrend.addEventListener('click', function () {
      trendChart.clear();
    });

    els.btnExportFlash.addEventListener('click', function () {
      if (state.flashRecords.length === 0) return;
      var rows = state.flashRecords.map(function (r) {
        return r.index + ',' + r.adc + ',' + r.bpm + ',' + r.temp.toFixed(1) + ',' + r.status;
      });
      downloadCsv(
        'truthmeter_salvataggio_' + buildTimestampSuffix() + '.csv',
        'Index,ADC,BPM,Temp_C,Stato',
        rows
      );
    });

    els.btnClearTerminal.addEventListener('click', function () {
      els.serialTerminal.innerHTML = '';
    });

    els.terminalForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      var raw = els.terminalInput.value.trim();
      if (!raw) return;

      if (state.transport === 'none') {
        showToast('Nessuna connessione attiva.', 'warning');
        return;
      }

      var upper = raw.toUpperCase();
      if (upper.length === 1 && ['S', 'P', 'R', 'D', 'E'].indexOf(upper) !== -1) {
        els.terminalInput.value = '';
        if (upper === 'E') {
          openEraseModal();
        } else {
          await sendSingleByteCommand(upper);
        }
        return;
      }

      els.terminalInput.value = '';
      if (state.transport === 'serial') {
        try {
          await serialManager.sendRaw(raw);
          appendTerminal('TX', raw);
        } catch (err) {
          appendTerminal('ERR', err.message);
          showToast('Errore invio seriale: ' + err.message, 'error');
        }
      } else {
        appendTerminal('TX', raw + ' (Simulatore)');
      }
    });

    // Initial UI state
    updateConnectionUI();
    setDisconnectedStatus();
    appendTerminal('SYS', 'TruthMeter pronto. Seleziona Connetti USB o Simulatore.');
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window);
