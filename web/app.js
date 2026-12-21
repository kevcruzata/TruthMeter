(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  var DEFAULT_BAUD_RATE = 115200;

  // Firmware (mplab/src/main.c) physiological thresholds (informational only, the PIC32 decides STATE)
  var FW_BPM_DELTA = 10;
  var FW_TEMP_DROP = 0.3;

  // Exact PIC32 (mplab/src/main.c) state machine mapping (0-4)
  var STATUS_INFO = {
    0: {
      label: 'Pronto',
      sublabel: 'In attesa',
      hint: 'Premi Calibra (10 s) oppure Avvia per iniziare il test.',
      pillClass: 'status-pill-idle',
      dotClass: 'bg-slate-400',
      tagLabel: 'Pronto',
      tagClass: 'bg-slate-500/20 text-slate-300'
    },
    1: {
      label: 'Calibrazione',
      sublabel: '',
      hint: 'Calibrazione baseline in corso (10 s)... tieni fermo il dito.',
      pillClass: 'status-pill-cal',
      dotClass: 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.85)]',
      tagLabel: 'Calibrazione',
      tagClass: 'bg-blue-500/20 text-blue-300'
    },
    2: {
      label: 'Verità',
      sublabel: 'Calma',
      hint: 'Test live attivo: la scheda segnala VERITA (entro le soglie).',
      pillClass: 'status-pill-ok',
      dotClass: 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.85)]',
      tagLabel: 'Calma',
      tagClass: 'bg-green-500/20 text-green-300'
    },
    3: {
      label: 'Bugia',
      sublabel: 'Stress Rilevato',
      hint: 'Test live attivo: la scheda segnala BUGIA (+10 BPM o -0.3 °C per 2 s).',
      pillClass: 'status-pill-stress',
      dotClass: 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.9)]',
      tagLabel: 'Stress',
      tagClass: 'bg-red-500/20 text-red-300'
    },
    4: {
      label: 'Misura disturbata',
      sublabel: 'Movimento',
      hint: 'Movimento rilevato dall\'accelerometro (MOTO): verdetto sospeso, tieni fermo il dito.',
      pillClass: 'status-pill-motion',
      dotClass: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]',
      tagLabel: 'Movimento',
      tagClass: 'bg-amber-500/20 text-amber-300'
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
    var mmm = String(d.getMilliseconds()).padStart(3, '0');
    return hh + ':' + mm + ':' + ss + '.' + mmm;
  }

  function formatElapsedTimer(ms) {
    var safeMs = Math.max(0, Math.round(ms));
    var totalTenths = Math.floor(safeMs / 100);
    var tenths = totalTenths % 10;
    var totalSec = Math.floor(totalTenths / 10);
    var sec = totalSec % 60;
    var min = Math.floor(totalSec / 60);
    return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0') + '.' + tenths;
  }

  function formatMarkerShort(ms) {
    var safeMs = Math.max(0, Math.floor(ms));
    var totalSec = Math.floor(safeMs / 1000);
    var sec = totalSec % 60;
    var min = Math.floor(totalSec / 60);
    return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  }

  function initApp() {
    var TM = global.TruthMeter;

    var els = {
      landingScreen: document.getElementById('landing-screen'),
      appDashboard: document.getElementById('app-dashboard'),
      btnStartTesting: document.getElementById('btn-start-testing'),
      btnBackStart: document.getElementById('btn-back-start'),
      btnBackStartChevron: document.getElementById('btn-back-start-chevron'),

      baudSelect: document.getElementById('baud-select'),
      btnConnect: document.getElementById('btn-connect'),
      btnConnectLabel: document.getElementById('btn-connect-label'),
      btnSimulator: document.getElementById('btn-simulator'),
      btnSimulatorLabel: document.getElementById('btn-simulator-label'),
      statusPill: document.getElementById('status-pill'),
      statusDot: document.getElementById('status-dot'),
      statusLabel: document.getElementById('status-label'),
      statusSublabel: document.getElementById('status-sublabel'),
      browserWarning: document.getElementById('browser-warning'),

      mainHeader: document.getElementById('main-header'),
      cmdButtons: Array.prototype.slice.call(document.querySelectorAll('.cmd-btn')),
      cmdStart: document.getElementById('cmd-start'),
      iconPlay: document.getElementById('icon-play'),
      iconStop: document.getElementById('icon-stop'),
      cmdStop: document.getElementById('cmd-stop'),
      cmdBaseline: document.getElementById('cmd-baseline'),
      cmdMarkQuestion: document.getElementById('cmd-mark-question'),
      cmdRestart: document.getElementById('cmd-restart'),
      btnExportSession: document.getElementById('btn-export-session'),
      sessionTimer: document.getElementById('session-timer'),
      sessionTimerDot: document.getElementById('session-timer-dot'),
      cmdDump: document.getElementById('cmd-dump'),
      cmdErase: document.getElementById('cmd-erase'),
      verdictPill: document.getElementById('verdict-pill'),
      verdictDot: document.getElementById('verdict-dot'),
      verdictLabel: document.getElementById('verdict-label'),
      verdictSublabel: document.getElementById('verdict-sublabel'),
      stressScoreLabel: document.getElementById('stress-score-label'),
      stressBarFill: document.getElementById('stress-bar-fill'),
      sessionHint: document.getElementById('session-hint'),

      simStrip: document.getElementById('simulator-strip'),
      simScenarioSelect: document.getElementById('sim-scenario-select'),
      simScenarioBtns: Array.prototype.slice.call(document.querySelectorAll('.sim-scenario-btn')),

      sectionCollapseBtns: Array.prototype.slice.call(document.querySelectorAll('[data-collapse-section]')),
      sectionFlash: document.getElementById('section-flash'),
      sectionTerminal: document.getElementById('section-terminal'),

      heartIcon: document.getElementById('heart-icon'),
      tempIcon: document.getElementById('temp-icon'),
      kpiBpm: document.getElementById('kpi-bpm'),
      kpiBpmBase: document.getElementById('kpi-bpm-base'),
      kpiTemp: document.getElementById('kpi-temp'),
      kpiTempBase: document.getElementById('kpi-temp-base'),

      chkAutoscale: document.getElementById('chk-autoscale'),
      ppgWindow: document.getElementById('ppg-window'),
      ppgCanvas: document.getElementById('ppg-canvas'),
      ppgScroll: document.getElementById('ppg-scroll'),
      btnPpgLive: document.getElementById('btn-ppg-live'),

      btnToggleBaseline: document.getElementById('btn-toggle-baseline'),
      trendCanvas: document.getElementById('trend-canvas'),
      trendScroll: document.getElementById('trend-scroll'),
      btnTrendLive: document.getElementById('btn-trend-live'),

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
      dashboardMainBody: document.getElementById('dashboard-main-body'),
      controlDock: document.getElementById('control-dock'),
      btnHelp: document.getElementById('btn-help'),
      helpModal: document.getElementById('help-modal'),
      btnHelpClose: document.getElementById('btn-help-close'),
      btnHelpX: document.getElementById('btn-help-x'),
      btnHelpTour: document.getElementById('btn-help-tour'),
      walkthroughOverlay: document.getElementById('walkthrough-overlay'),
      walkthroughBackdrop: document.getElementById('walkthrough-backdrop'),
      walkthroughSpotlight: document.getElementById('walkthrough-spotlight'),
      walkthroughCard: document.getElementById('walkthrough-card'),
      walkthroughStepBadge: document.getElementById('walkthrough-step-badge'),
      walkthroughTitle: document.getElementById('walkthrough-title'),
      walkthroughDesc: document.getElementById('walkthrough-desc'),
      walkthroughDots: document.getElementById('walkthrough-dots'),
      btnTourSkip: document.getElementById('btn-tour-skip'),
      btnTourPrev: document.getElementById('btn-tour-prev'),
      btnTourNext: document.getElementById('btn-tour-next'),
      eraseModal: document.getElementById('erase-modal'),
      btnEraseCancel: document.getElementById('btn-erase-cancel'),
      btnEraseConfirm: document.getElementById('btn-erase-confirm')
    };

    var sectionMap = {
      flash: els.sectionFlash,
      terminal: els.sectionTerminal
    };

    var ppgChart = new TM.PPGChart(els.ppgCanvas, {
      maxSamples: Number(els.ppgWindow && els.ppgWindow.value) || 200,
      maxHistory: 15000,
      autoScale: true,
      scrollbarEl: els.ppgScroll,
      liveBtnEl: els.btnPpgLive
    });
    var trendChart = new TM.TrendChart(els.trendCanvas, {
      windowPoints: 120,
      maxHistory: 3000,
      scrollbarEl: els.trendScroll,
      liveBtnEl: els.btnTrendLive
    });
    var flashChart = new TM.FlashChart(els.flashCanvas);

    var state = {
      transport: 'none', // 'none' | 'serial' | 'simulator'
      flashRecords: [],
      flashSampleIntervalMs: 20,
      flashBaseEpochMs: null,
      lastStatus: 0,
      lastSample: null,
      lastTrendPushAt: 0,
      chartsFrozen: true,
      manualDisconnect: false,
      calibrationStopTimerId: null,
      calibrationCountdownId: null,
      calibrationStartedAt: null,
      showBaseline: true,
      session: {
        running: false,
        startPerfMs: null,
        startEpochMs: null,
        elapsedMs: 0,
        timerId: null,
        liveRecords: [],
        questionMarkers: [],
        pendingQuestionTag: null
      },
      collapsedSections: {
        flash: true,
        terminal: true
      },
      walkthrough: {
        active: false,
        stepIndex: 0,
        seen: false,
        launchTimerId: null
      },
      baseline: {
        bpm: null,
        temp: null,
        bpmSum: 0,
        tempSum: 0,
        count: 0,
        calibrating: false,
        locked: false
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
        state.chartsFrozen = true;
        parser.reset();
        updateConnectionUI();
        updateSystemStatus(0);
        updateVerdict({ status: 0 });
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
        state.chartsFrozen = true;
        clearCalibrationAutoStopTimer();
        pauseSessionTimer();
        state.lastSample = null;
        parser.reset();
        updateConnectionUI();
        setDisconnectedStatus();
        els.heartIcon.classList.remove('heart-beating');
        if (els.tempIcon) els.tempIcon.classList.remove('temp-animating');
        if (!state.manualDisconnect) {
          appendTerminal('SYS', reason || 'Dispositivo USB disconnesso.');
          showToast(reason || 'Dispositivo USB disconnesso.', 'warning');
        }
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
      if (els.landingScreen.classList.contains('landing-leaving')) {
        return;
      }
      var reducedMotion =
        typeof global.matchMedia === 'function' &&
        global.matchMedia('(prefers-reduced-motion: reduce)').matches;

      document.body.classList.add('is-transitioning');
      if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        global.dispatchEvent(new CustomEvent('truthmeter:enter-dashboard'));
      }
      els.landingScreen.classList.add('landing-leaving');
      setTimeout(function () {
        if (typeof global.scrollTo === 'function') {
          global.scrollTo(0, 0);
        }
        syncHeaderScroll();
        hideFlexEl(els.landingScreen);
        els.landingScreen.classList.remove('landing-leaving');
        showFlexEl(els.appDashboard);
        els.appDashboard.classList.add('dashboard-entering');
        document.body.classList.add('dashboard-active');
        global.requestAnimationFrame(function () {
          ppgChart.requestDraw();
          trendChart.requestDraw();
          flashChart.draw();
        });
        setTimeout(function () {
          els.appDashboard.classList.remove('dashboard-entering');
          document.body.classList.remove('is-transitioning');
          ppgChart.requestDraw();
          trendChart.requestDraw();
        }, reducedMotion ? 0 : 1350);

        clearWalkthroughLaunchTimer();
        state.walkthrough.launchTimerId = setTimeout(function () {
          state.walkthrough.launchTimerId = null;
          if (document.body.classList.contains('dashboard-active')) {
            startWalkthrough(false);
          }
        }, reducedMotion ? 0 : 900);
      }, reducedMotion ? 0 : 400);
    });

    function handleBackToStart(e) {
      if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
      clearWalkthroughLaunchTimer();
      closeWalkthrough();
      els.appDashboard.classList.remove('dashboard-entering');
      hideFlexEl(els.appDashboard);
      document.body.classList.remove('dashboard-active', 'is-transitioning');
      els.landingScreen.classList.remove('landing-leaving');
      showFlexEl(els.landingScreen);
      if (typeof global.scrollTo === 'function') {
        global.scrollTo(0, 0);
      }
      syncHeaderScroll();
      if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        global.dispatchEvent(new CustomEvent('truthmeter:enter-startup'));
      }
    }

    if (els.btnBackStart) {
      els.btnBackStart.addEventListener('click', handleBackToStart);
    }
    if (els.btnBackStartChevron) {
      els.btnBackStartChevron.addEventListener('click', handleBackToStart);
    }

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
      var toneClass = '';
      if (variant === 'success') toneClass = 'liquid-toast-success';
      else if (variant === 'error' || variant === 'warning') toneClass = 'liquid-toast-danger';

      var toast = document.createElement('div');
      toast.className = 'liquid-toast rounded-2xl px-4 py-2.5 text-[13px] font-medium leading-snug text-white ' + toneClass;
      toast.textContent = message;
      els.toastContainer.appendChild(toast);

      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 4200);
    }

    function setSublabel(el, subText) {
      if (!el) return;
      if (subText) {
        el.textContent = subText;
        el.classList.remove('hidden');
      } else {
        el.textContent = '';
        el.classList.add('hidden');
      }
    }

    function setVerdict(kind, text, stressScore, subText) {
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
      els.verdictDot.className = 'h-4 w-4 shrink-0 rounded-full ' + (dotMap[kind] || 'bg-slate-400');
      els.verdictLabel.textContent = text;
      setSublabel(els.verdictSublabel, subText);

      if (typeof stressScore === 'number' && Number.isFinite(stressScore)) {
        var pct = Math.max(0, Math.min(100, Math.round(stressScore)));
        els.stressScoreLabel.textContent = pct + '%';
        els.stressBarFill.style.width = pct + '%';
        els.stressBarFill.classList.toggle('is-active', pct > 0);
        els.stressBarFill.classList.toggle('is-full', pct >= 100);
      } else {
        els.stressScoreLabel.textContent = '--%';
        els.stressBarFill.style.width = '0%';
        els.stressBarFill.classList.remove('is-active', 'is-full');
      }
    }

    function updateVerdict(sample) {
      // Verdict mirrors EXCLUSIVELY the PIC32 STATE field (4th CSV column), same as the LCD.
      if (state.transport === 'none') {
        setVerdict('idle', 'Disconnesso', null);
        return false;
      }
      var st = sample ? sample.status : 0;

      if (st === 1) {
        // CALIBRA: verdict suspended
        var rem = getCalibrationRemainingSec();
        setVerdict('cal', 'Calibrazione', null, rem !== null ? (rem + 's') : null);
        return false;
      }
      if (st === 2) {
        // VERITA
        setVerdict('truth', 'Verità', computeStressIndicator(sample, st), 'Calma');
        return false;
      }
      if (st === 3) {
        // BUGIA
        setVerdict('lie', 'Bugia', 100, 'Stress Rilevato');
        return true;
      }
      if (st === 4) {
        // MOTO
        setVerdict('motion', 'Misura disturbata', null, 'Movimento');
        return false;
      }
      // 0 = PRONTO (or unknown code)
      setVerdict('idle', 'Pronto', null, state.baseline.locked ? 'Baseline salvata' : 'In attesa');
      return false;
    }

    // Display-only intensity (never decides the verdict). Uses the fixed firmware thresholds.
    function computeStressIndicator(sample, st) {
      if (!sample || state.baseline.bpm === null || state.baseline.temp === null) {
        return 0;
      }
      var deltaBpm = Math.max(0, sample.bpm - state.baseline.bpm);
      var deltaTemp = Math.max(0, state.baseline.temp - sample.temp);
      var raw = (deltaBpm / FW_BPM_DELTA) * 70 + (deltaTemp / FW_TEMP_DROP) * 30;
      var pct = Math.max(0, Math.min(100, Math.round(raw)));
      // Only STATE 3 may show 100%: keep the meter consistent with the PIC32 verdict
      return st === 3 ? 100 : Math.min(pct, 99);
    }

    function setDisconnectedStatus() {
      if (els.statusPill) {
        els.statusPill.className = 'liquid-pill status-pill-idle inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold';
      }
      if (els.statusDot) {
        els.statusDot.className = 'h-2.5 w-2.5 rounded-full bg-slate-400';
      }
      if (els.statusLabel) {
        els.statusLabel.textContent = 'Disconnesso';
      }
      setSublabel(els.statusSublabel, '');
      if (els.sessionHint) {
        els.sessionHint.innerHTML = 'Collega il dispositivo via USB o attiva il Simulatore, poi premi <strong>Avvia</strong>.';
      }
      setVerdict('idle', 'Disconnesso', null);
    }

    function updateSystemStatus(statusCode) {
      if (state.transport === 'none') {
        setDisconnectedStatus();
        return;
      }
      if (statusCode === 0 && state.baseline.locked && !state.baseline.calibrating) {
        if (els.statusPill) {
          els.statusPill.className = 'liquid-pill status-pill-idle inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold';
        }
        if (els.statusDot) {
          els.statusDot.className = 'h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]';
        }
        if (els.statusLabel) {
          els.statusLabel.textContent = 'Pronto';
        }
        setSublabel(els.statusSublabel, 'Baseline salvata');
        if (els.sessionHint) {
          els.sessionHint.textContent = 'Baseline salvata. Premi Avvia per iniziare il test live.';
        }
        return;
      }
      var info = STATUS_INFO[statusCode] || STATUS_INFO[0];
      var subText = info.sublabel || '';
      if (statusCode === 1) {
        var rem = getCalibrationRemainingSec();
        if (rem !== null) {
          subText = rem + 's';
        }
      }
      if (els.statusPill) {
        els.statusPill.className = 'liquid-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ' + info.pillClass;
      }
      if (els.statusDot) {
        els.statusDot.className = 'h-2.5 w-2.5 rounded-full ' + info.dotClass;
      }
      if (els.statusLabel) {
        els.statusLabel.textContent = info.label;
      }
      setSublabel(els.statusSublabel, subText);
      if (els.sessionHint) {
        els.sessionHint.textContent = info.hint;
      }
    }

    function updateConnectionUI() {
      var isSerial = state.transport === 'serial';
      var isSim = state.transport === 'simulator';
      var isConnected = isSerial || isSim;

      if (els.baudSelect) {
        els.baudSelect.disabled = isSerial;
      }
      els.terminalInput.disabled = !isConnected;
      els.btnTerminalSend.disabled = !isConnected;

      if (els.simScenarioSelect) {
        els.simScenarioSelect.disabled = !isSim;
      }

      if (isSerial) {
        els.btnConnectLabel.textContent = 'Disconnetti';
        els.btnConnect.className = 'liquid-btn liquid-btn-danger inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-sm font-bold sm:px-8 sm:py-3.5 sm:text-base';
        els.btnConnect.disabled = false;

        els.btnSimulator.disabled = true;
        els.btnSimulator.setAttribute('aria-pressed', 'false');
        els.btnSimulator.className = 'liquid-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-slate-100 sm:px-3.5 sm:text-xs';
        els.btnSimulatorLabel.textContent = 'Simulatore';
        els.simStrip.classList.remove('is-open');
      } else if (isSim) {
        els.btnConnect.disabled = true;
        els.btnConnectLabel.textContent = 'Connetti USB';
        els.btnConnect.className = 'liquid-btn liquid-btn-primary inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-sm font-bold sm:px-8 sm:py-3.5 sm:text-base';

        els.btnSimulator.disabled = false;
        els.btnSimulator.setAttribute('aria-pressed', 'true');
        els.btnSimulator.className = 'liquid-btn liquid-btn-sim-active inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold sm:px-3.5 sm:text-xs';
        els.btnSimulatorLabel.textContent = 'Esci da Simulatore';
        els.simStrip.classList.add('is-open');
      } else {
        els.btnConnect.disabled = !serialSupported;
        els.btnConnectLabel.textContent = 'Connetti USB';
        els.btnConnect.className = 'liquid-btn liquid-btn-primary inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-sm font-bold sm:px-8 sm:py-3.5 sm:text-base';

        els.btnSimulator.disabled = false;
        els.btnSimulator.setAttribute('aria-pressed', 'false');
        els.btnSimulator.className = 'liquid-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-slate-100 sm:px-3.5 sm:text-xs';
        els.btnSimulatorLabel.textContent = 'Simulatore';
        els.simStrip.classList.remove('is-open');
      }

      for (var i = 0; i < els.cmdButtons.length; i++) {
        els.cmdButtons[i].disabled = !isConnected;
      }
      syncPlayPauseButton();
    }

    function syncScenarioButtons(scenarioName) {
      if (els.simScenarioSelect && scenarioName && scenarioName !== 'calibration') {
        els.simScenarioSelect.value = scenarioName;
      }
      for (var i = 0; i < els.simScenarioBtns.length; i++) {
        var btn = els.simScenarioBtns[i];
        if (btn.getAttribute('data-scenario') === scenarioName) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      }
    }

    // --- Baseline Calibration & Session Timer ---

    function syncPlayPauseButton() {
      var showStop = state.transport !== 'none' && state.session.running && !state.baseline.calibrating;
      if (els.iconPlay && els.iconStop) {
        if (showStop) {
          els.iconPlay.classList.add('hidden');
          els.iconStop.classList.remove('hidden');
        } else {
          els.iconPlay.classList.remove('hidden');
          els.iconStop.classList.add('hidden');
        }
      }
      if (showStop) {
        els.cmdStart.classList.remove('liquid-btn-success');
        els.cmdStart.classList.add('liquid-btn-danger');
      } else {
        els.cmdStart.classList.remove('liquid-btn-danger');
        els.cmdStart.classList.add('liquid-btn-success');
      }
      els.cmdStart.setAttribute('data-tooltip', showStop ? 'Stop' : 'Avvia');
      els.cmdStart.setAttribute('aria-label', showStop ? 'Stop' : 'Avvia');
    }

    function syncHeaderScroll() {
      if (!els.mainHeader) return;
      var scrollTop =
        typeof global.scrollY === 'number'
          ? global.scrollY
          : document.documentElement && typeof document.documentElement.scrollTop === 'number'
            ? document.documentElement.scrollTop
            : 0;
      els.mainHeader.classList.toggle('is-scrolled', scrollTop > 8);
    }

    function clearCalibrationAutoStopTimer() {
      if (state.calibrationStopTimerId !== null) {
        global.clearTimeout(state.calibrationStopTimerId);
        state.calibrationStopTimerId = null;
      }
      if (state.calibrationCountdownId !== null) {
        global.clearInterval(state.calibrationCountdownId);
        state.calibrationCountdownId = null;
      }
      state.calibrationStartedAt = null;
    }

    function getCalibrationRemainingSec() {
      if (!state.baseline.calibrating || state.calibrationStartedAt === null) {
        return null;
      }
      var elapsed = global.performance.now() - state.calibrationStartedAt;
      return Math.max(0, Math.ceil((10000 - elapsed) / 1000));
    }

    function getCurrentElapsedMs() {
      if (state.session.running && state.session.startPerfMs !== null) {
        return Math.max(0, global.performance.now() - state.session.startPerfMs);
      }
      return Math.max(0, state.session.elapsedMs);
    }

    function updateTimerDisplay() {
      els.sessionTimer.textContent = formatElapsedTimer(getCurrentElapsedMs());
    }

    function startSessionTimer() {
      if (state.session.startEpochMs === null) {
        state.session.startEpochMs = Date.now() - state.session.elapsedMs;
      }
      if (!state.session.running) {
        state.session.startPerfMs = global.performance.now() - state.session.elapsedMs;
        state.session.running = true;
      }
      if (state.session.timerId === null) {
        state.session.timerId = global.setInterval(updateTimerDisplay, 50);
      }
      if (els.sessionTimerDot) {
        els.sessionTimerDot.className = 'h-2 w-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.85)]';
      }
      els.cmdMarkQuestion.disabled = state.transport === 'none';
      updateTimerDisplay();
      syncPlayPauseButton();
    }

    function pauseSessionTimer() {
      if (state.session.running) {
        state.session.elapsedMs = Math.round(getCurrentElapsedMs());
        state.session.running = false;
      }
      if (state.session.timerId !== null) {
        global.clearInterval(state.session.timerId);
        state.session.timerId = null;
      }
      if (els.sessionTimerDot) {
        els.sessionTimerDot.className = 'h-2 w-2 rounded-full bg-slate-400';
      }
      els.cmdMarkQuestion.disabled = true;
      updateTimerDisplay();
      syncPlayPauseButton();
    }

    function syncExportButtonState() {
      var hasLive = state.session.liveRecords.length > 0;
      var hasFlash = state.flashRecords.length > 0;
      if (els.btnExportSession) {
        els.btnExportSession.disabled = !hasLive;
      }
      if (els.btnExportFlash) {
        els.btnExportFlash.disabled = !hasFlash && !hasLive;
      }
    }

    function resetSessionTimer() {
      if (state.session.timerId !== null) {
        global.clearInterval(state.session.timerId);
        state.session.timerId = null;
      }
      state.session.running = false;
      state.session.startPerfMs = null;
      state.session.startEpochMs = null;
      state.session.elapsedMs = 0;
      state.session.liveRecords = [];
      state.session.questionMarkers = [];
      state.session.pendingQuestionTag = null;
      if (els.sessionTimerDot) {
        els.sessionTimerDot.className = 'h-2 w-2 rounded-full bg-slate-400';
      }
      els.sessionTimer.textContent = '00:00.0';
      els.cmdMarkQuestion.disabled = true;
      syncExportButtonState();
      syncPlayPauseButton();
    }

    function markQuestion() {
      if (state.transport === 'none') {
        showToast('Avvia una sessione prima di segnare una domanda.', 'warning');
        return;
      }
      if (!state.session.running) {
        startSessionTimer();
      }
      var elapsedMs = Math.round(getCurrentElapsedMs());
      var timestampIso = new Date().toISOString();
      var num = state.session.questionMarkers.length + 1;
      var qId = 'D' + num;
      var marker = {
        id: qId,
        number: num,
        elapsedMs: elapsedMs,
        timestampIso: timestampIso,
        label: qId + ' (' + formatMarkerShort(elapsedMs) + ')'
      };
      state.session.questionMarkers.push(marker);
      trendChart.addQuestionMarker(marker);
      ppgChart.addQuestionMarker(marker);

      var recs = state.session.liveRecords;
      if (recs.length > 0 && !recs[recs.length - 1].questionEvent && Math.abs(elapsedMs - recs[recs.length - 1].elapsedMs) <= 100) {
        recs[recs.length - 1].questionEvent = qId;
      } else {
        state.session.pendingQuestionTag = qId;
      }

      appendTerminal('SYS', 'Domanda ' + qId + ' @ ' + formatElapsedTimer(elapsedMs));
      showToast('Domanda ' + qId + ' segnata (' + formatElapsedTimer(elapsedMs) + ').', 'info');
    }

    function recomputeFlashTimestamps() {
      var recs = state.flashRecords;
      if (!recs || recs.length === 0) {
        return;
      }
      var interval = state.flashSampleIntervalMs || 20;
      if (state.flashBaseEpochMs === null) {
        state.flashBaseEpochMs = Date.now() - recs.length * interval;
      }
      for (var i = 0; i < recs.length; i++) {
        var elapsed = (recs[i].index - 1) * interval;
        recs[i].elapsedMs = elapsed;
        recs[i].timestampIso = new Date(state.flashBaseEpochMs + elapsed).toISOString();
        recs[i].questionEvent = recs[i].questionEvent || '';
      }
    }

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
      state.baseline.locked = false;
    }

    function lockBaselineFromAccumulator() {
      if (state.baseline.count > 0) {
        var bpm = Math.round(state.baseline.bpmSum / state.baseline.count);
        var temp = Number((state.baseline.tempSum / state.baseline.count).toFixed(1));
        applyBaseline(bpm, temp);
        state.baseline.locked = true;
        appendTerminal('SYS', 'Baseline salvata: ' + bpm + ' BPM | ' + temp.toFixed(1) + ' °C');
        showToast('Baseline salvata: ' + bpm + ' BPM | ' + temp.toFixed(1) + ' °C', 'success');
      } else if (state.baseline.bpm !== null && state.baseline.temp !== null) {
        state.baseline.locked = true;
      }
      state.baseline.calibrating = false;
      syncPlayPauseButton();
    }

    function completeCalibrationTransition() {
      state.chartsFrozen = true;
      clearCalibrationAutoStopTimer();
      lockBaselineFromAccumulator();

      if (state.session.timerId !== null) {
        global.clearInterval(state.session.timerId);
        state.session.timerId = null;
      }
      state.session.running = false;
      state.session.elapsedMs = 0;
      state.session.startPerfMs = null;
      state.session.startEpochMs = null;
      if (els.sessionTimerDot) {
        els.sessionTimerDot.className = 'h-2 w-2 rounded-full bg-slate-400';
      }
      els.sessionTimer.textContent = '00:00.0';
      els.cmdMarkQuestion.disabled = true;

      updateSystemStatus(0);
      updateVerdict({ status: 0 });
      els.heartIcon.classList.remove('heart-beating');
      if (els.tempIcon) els.tempIcon.classList.remove('temp-animating');
      syncPlayPauseButton();
      appendTerminal('SYS', 'Calibrazione terminata (10 s). Pronto (Baseline salvata): premi Avvia per iniziare.');
      showToast('Baseline salvata! Premi Avvia per iniziare il test.', 'success');
    }

    function startCalibrationCountdown() {
      clearCalibrationAutoStopTimer();
      state.calibrationStartedAt = global.performance.now();
      state.calibrationCountdownId = global.setInterval(function () {
        if (!state.baseline.calibrating || state.transport === 'none') {
          clearCalibrationAutoStopTimer();
          return;
        }
        var rem = getCalibrationRemainingSec();
        if (rem !== null) {
          updateSystemStatus(1);
          updateVerdict({ status: 1 });
        }
      }, 200);

      // Safety fallback (> 10s PIC32 window) in case hardware/simulator stops streaming unexpectedly
      state.calibrationStopTimerId = global.setTimeout(async function () {
        state.calibrationStopTimerId = null;
        if (state.transport === 'none' || !state.baseline.calibrating) {
          return;
        }
        if (state.transport === 'serial') {
          try {
            await serialManager.sendCommand('P');
            appendTerminal('TX', 'P');
          } catch (_err) {
            // Ignore stop write error at end of calibration
          }
        } else if (state.transport === 'simulator') {
          if (simulator.streaming) {
            simulator.sendCommand('P');
          }
          syncScenarioButtons('normal');
        }
        completeCalibrationTransition();
      }, 11500);
    }

    // --- Telemetry Handlers ---

    function handleLiveSample(sample) {
      var isLiveTestState = sample.status === 2 || sample.status === 3 || sample.status === 4;
      var isActiveState = sample.status === 1 || isLiveTestState;

      if (sample.status === 1 && !state.baseline.calibrating) {
        if (state.lastStatus !== 1) {
          state.chartsFrozen = false;
        }
        resetBaselineAccumulator();
        startCalibrationCountdown();
        syncPlayPauseButton();
      }

      if ((state.lastStatus === 1 || state.baseline.calibrating) && sample.status === 0) {
        completeCalibrationTransition();
      } else if (state.lastStatus === 1 && isLiveTestState) {
        clearCalibrationAutoStopTimer();
        lockBaselineFromAccumulator();
      }

      var shouldPlot = isActiveState && !state.chartsFrozen;

      if (isLiveTestState && !state.chartsFrozen && !state.session.running && state.transport !== 'none') {
        startSessionTimer();
      } else if (sample.status === 0 && state.session.running && !state.baseline.calibrating) {
        pauseSessionTimer();
      }

      var elapsedMs = isLiveTestState && shouldPlot ? Math.round(getCurrentElapsedMs()) : 0;
      var timestampIso = new Date().toISOString();
      sample.elapsedMs = shouldPlot && isLiveTestState ? elapsedMs : null;
      sample.timestampIso = timestampIso;

      if (els.chkTermLive.checked) {
        appendTerminal('RX', sample.raw);
      }

      if (isLiveTestState && shouldPlot) {
        var questionEvent = '';
        if (state.session.pendingQuestionTag) {
          questionEvent = state.session.pendingQuestionTag;
          state.session.pendingQuestionTag = null;
        }

        state.session.liveRecords.push({
          timestampIso: timestampIso,
          elapsedMs: elapsedMs,
          adc: sample.adc,
          bpm: sample.bpm,
          temp: sample.temp,
          status: sample.status,
          questionEvent: questionEvent
        });
        if (state.session.liveRecords.length > 30000) {
          state.session.liveRecords.shift();
        }
        syncExportButtonState();
      }

      if (sample.status === 1 && shouldPlot) {
        if (sample.bpm > 0) {
          state.baseline.bpmSum += sample.bpm;
          state.baseline.tempSum += sample.temp;
          state.baseline.count += 1;

          // Update running baseline live during calibration
          var liveBpm = Math.round(state.baseline.bpmSum / state.baseline.count);
          var liveTemp = Number((state.baseline.tempSum / state.baseline.count).toFixed(1));
          applyBaseline(liveBpm, liveTemp);
        }
      }

      state.lastStatus = sample.status;
      state.lastSample = sample;

      if (!shouldPlot) {
        // Charts paused, but the badge still mirrors the PIC32 STATE (same as the LCD)
        updateSystemStatus(sample.status);
        updateVerdict(sample);
        els.heartIcon.classList.remove('heart-beating');
        if (els.tempIcon) els.tempIcon.classList.remove('temp-animating');
        return;
      }

      updateSystemStatus(sample.status);
      var isOverThreshold = updateVerdict(sample);
      sample.overThreshold = Boolean(isOverThreshold);

      els.kpiBpm.textContent = String(sample.bpm);
      els.kpiTemp.textContent = sample.temp.toFixed(1);

      if (sample.status === 1 || sample.status === 2 || sample.status === 3) {
        els.heartIcon.classList.add('heart-beating');
        if (els.tempIcon) els.tempIcon.classList.add('temp-animating');
      } else {
        els.heartIcon.classList.remove('heart-beating');
        if (els.tempIcon) els.tempIcon.classList.remove('temp-animating');
      }

      ppgChart.push(sample);

      var now = Date.now();
      if (now - state.lastTrendPushAt >= 200) {
        state.lastTrendPushAt = now;
        trendChart.push(sample.bpm, sample.temp, sample.elapsedMs);
      }
    }

    function handleFlashStart() {
      state.flashRecords = [];
      state.flashBaseEpochMs = null;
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
      state.flashBaseEpochMs = Date.now() - count * state.flashSampleIntervalMs;
      recomputeFlashTimestamps();

      els.flashStatusBadge.textContent = count + ' campioni';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-green-300 border-green-400/35';
      syncExportButtonState();
      appendTerminal('RX', 'FLASH_END (' + count + ' campioni)');

      renderFlashSummary(state.flashRecords);
      flashChart.setSampleIntervalMs(state.flashSampleIntervalMs);
      flashChart.setRecords(state.flashRecords);
      renderFlashTable(state.flashRecords);

      if (count > 0 && state.collapsedSections.flash) {
        setSectionCollapsed('flash', false);
      }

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
        emptyTd.colSpan = 6;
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

        var tdTime = document.createElement('td');
        tdTime.className = 'tabular px-4 py-2 font-mono text-slate-300';
        tdTime.textContent = formatElapsedTimer(typeof rec.elapsedMs === 'number' ? rec.elapsedMs : (rec.index - 1) * state.flashSampleIntervalMs);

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
        var stInfo = STATUS_INFO[rec.status] || STATUS_INFO[0];
        tag.className = 'inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' + stInfo.tagClass;
        tag.textContent = stInfo.tagLabel;
        tdSt.appendChild(tag);

        tr.appendChild(tdIdx);
        tr.appendChild(tdTime);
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
      state.flashBaseEpochMs = null;
      els.flashStatusBadge.textContent = 'Cancellato';
      els.flashStatusBadge.className = 'liquid-pill rounded-full px-3 py-1 text-xs font-semibold text-slate-300';
      syncExportButtonState();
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
        state.chartsFrozen = false;
        resetBaselineAccumulator();
        startCalibrationCountdown();
        updateSystemStatus(1);
        updateVerdict({ status: 1 });
        syncPlayPauseButton();
      } else if (char === 'S') {
        state.chartsFrozen = false;
        clearCalibrationAutoStopTimer();
        state.baseline.calibrating = false;
        startSessionTimer();
      } else if (char === 'P') {
        state.chartsFrozen = true;
        clearCalibrationAutoStopTimer();
        state.baseline.calibrating = false;
        pauseSessionTimer();
        els.heartIcon.classList.remove('heart-beating');
        if (els.tempIcon) els.tempIcon.classList.remove('temp-animating');
        updateSystemStatus(0);
        updateVerdict({ status: 0 });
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
          updateSystemStatus(0);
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

    function openHelpModal() {
      if (!els.helpModal) return;
      showFlexEl(els.helpModal);
      if (els.btnHelpClose) els.btnHelpClose.focus();
    }

    function closeHelpModal() {
      if (!els.helpModal) return;
      hideFlexEl(els.helpModal);
    }

    // --- Quick Walkthrough Spotlight Tour ---

    var WALKTHROUGH_STORAGE_KEY = 'truthmeter_tour_seen';
    var WALKTHROUGH_STEPS = [
      {
        getEl: function () { return els.btnConnect; },
        radius: 9999,
        pad: 6,
        title: 'Connetti USB o Simulatore',
        desc: 'Premi Connetti USB per collegare la scheda, oppure usa il tasto Simulatore qui accanto per testare subito senza hardware.'
      },
      {
        getEl: function () { return els.controlDock; },
        radius: 'auto', // pill on desktop, rounded box on mobile
        pad: 8,
        title: 'Dock dei controlli',
        desc: 'Da qui comandi la sessione: Play/Stop a sinistra per avviare o fermare, Calibra per la baseline, Riavvia e Segna Domanda.'
      },
      {
        getEl: function () { return els.dashboardMainBody; },
        radius: 24,
        pad: 8,
        scrollIntoView: true,
        title: 'Stato, Sensori e Grafici',
        desc: 'Qui vedi Stato e Stress % in tempo reale, Timer, BPM, Temperatura e i grafici cliccabili per leggere ogni campione.'
      },
      {
        getEl: function () { return els.sectionFlash; },
        radius: 24,
        pad: 6,
        scrollIntoView: true,
        title: 'Salvataggio',
        desc: 'Apri questa sezione per scaricare le registrazioni dalla memoria Flash, rivedere il grafico, cancellare o esportare tutto in CSV.'
      },
      {
        getEl: function () { return els.sectionTerminal; },
        radius: 24,
        pad: 6,
        scrollIntoView: true,
        title: 'Terminale Seriale',
        desc: 'Controlla lo stream seriale in tempo reale o invia comandi diretti alla scheda dal campo di testo.'
      },
      {
        getEl: function () { return els.btnHelp; },
        radius: 9999,
        pad: 8,
        title: 'Guida rapida',
        desc: 'Clicca qui in qualsiasi momento per aprire la guida passo passo con tutte le icone e le informazioni sul progetto.'
      }
    ];

    function hasSeenWalkthrough() {
      if (/[?&]guide=[4-7](?:&|$)/.test(global.location.search)) return true;
      if (state.walkthrough.seen) return true;
      try {
        return Boolean(global.sessionStorage && global.sessionStorage.getItem(WALKTHROUGH_STORAGE_KEY) === '1');
      } catch (_e) {
        return false;
      }
    }

    function markWalkthroughSeen() {
      state.walkthrough.seen = true;
      try {
        if (global.sessionStorage) {
          global.sessionStorage.setItem(WALKTHROUGH_STORAGE_KEY, '1');
        }
      } catch (_e) {
        // Ignore restricted sessionStorage errors
      }
    }

    function clearWalkthroughLaunchTimer() {
      if (state.walkthrough.launchTimerId !== null) {
        clearTimeout(state.walkthrough.launchTimerId);
        state.walkthrough.launchTimerId = null;
      }
    }

    function positionWalkthrough() {
      if (!state.walkthrough.active || !els.walkthroughSpotlight || !els.walkthroughCard) {
        return;
      }
      var step = WALKTHROUGH_STEPS[state.walkthrough.stepIndex];
      var target = step && step.getEl ? step.getEl() : null;
      if (!target || typeof target.getBoundingClientRect !== 'function') {
        return;
      }

      var rect = target.getBoundingClientRect();
      var vw = global.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 1024;
      var vh = global.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 768;
      var pad = typeof step.pad === 'number' ? step.pad : 8;

      var spotLeft = Math.max(4, Math.round(rect.left - pad));
      var spotTop = Math.max(4, Math.round(rect.top - pad));
      var spotWidth = Math.max(28, Math.min(vw - spotLeft - 4, Math.round(rect.width + pad * 2)));
      var spotHeight = Math.max(28, Math.min(vh - spotTop - 4, Math.round(rect.height + pad * 2)));

      els.walkthroughSpotlight.style.left = spotLeft + 'px';
      els.walkthroughSpotlight.style.top = spotTop + 'px';
      els.walkthroughSpotlight.style.width = spotWidth + 'px';
      els.walkthroughSpotlight.style.height = spotHeight + 'px';
      var radius = typeof step.radius === 'number' ? step.radius : 20;
      if (step.radius === 'auto') {
        // follow the target's own corners, grown by the padding so the ring stays parallel
        var own = parseFloat(global.getComputedStyle(target).borderTopLeftRadius) || 0;
        radius = Math.min(own + pad, spotHeight / 2);
      }
      els.walkthroughSpotlight.style.borderRadius = radius + 'px';

      var margin = 16;
      var gap = 14;
      var cardWidth = els.walkthroughCard.offsetWidth || Math.min(350, vw - margin * 2);
      var cardHeight = els.walkthroughCard.offsetHeight || 195;

      var cardTop;
      if (spotTop + spotHeight + gap + cardHeight <= vh - margin) {
        cardTop = spotTop + spotHeight + gap;
      } else if (spotTop - gap - cardHeight >= margin) {
        cardTop = spotTop - gap - cardHeight;
      } else {
        cardTop = Math.round((vh - cardHeight) * 0.5);
      }
      cardTop = Math.max(margin, Math.min(vh - cardHeight - margin, cardTop));

      var desiredLeft = spotLeft + spotWidth / 2 - cardWidth / 2;
      var cardLeft = Math.max(margin, Math.min(vw - cardWidth - margin, Math.round(desiredLeft)));

      els.walkthroughCard.style.top = cardTop + 'px';
      els.walkthroughCard.style.left = cardLeft + 'px';
    }

    function renderWalkthroughStep(index) {
      if (!els.walkthroughOverlay) return;
      var total = WALKTHROUGH_STEPS.length;
      var idx = Math.max(0, Math.min(total - 1, index));
      state.walkthrough.stepIndex = idx;
      var step = WALKTHROUGH_STEPS[idx];

      if (els.walkthroughStepBadge) {
        els.walkthroughStepBadge.textContent = (idx + 1) + ' / ' + total;
      }
      if (els.walkthroughTitle) {
        els.walkthroughTitle.textContent = step.title;
      }
      if (els.walkthroughDesc) {
        els.walkthroughDesc.textContent = step.desc;
      }
      if (els.btnTourPrev) {
        els.btnTourPrev.disabled = idx === 0;
      }
      if (els.btnTourNext) {
        els.btnTourNext.textContent = idx === total - 1 ? 'Fine' : 'Avanti';
      }
      if (els.walkthroughDots) {
        els.walkthroughDots.innerHTML = '';
        for (var d = 0; d < total; d++) {
          var dot = document.createElement('span');
          dot.className = 'walkthrough-dot' + (d === idx ? ' is-active' : '');
          els.walkthroughDots.appendChild(dot);
        }
      }

      positionWalkthrough();

      var stepTarget = step && step.getEl ? step.getEl() : null;
      if (step && step.scrollIntoView && stepTarget && typeof stepTarget.getBoundingClientRect === 'function') {
        var r = stepTarget.getBoundingClientRect();
        var rBottom = typeof r.bottom === 'number' ? r.bottom : (r.top + r.height);
        var vh = global.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 768;
        if ((r.top < 100 || rBottom > vh - 120) && typeof stepTarget.scrollIntoView === 'function') {
          try {
            stepTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } catch (_scrollErr) {
            stepTarget.scrollIntoView();
          }
          setTimeout(positionWalkthrough, 320);
        }
      }
    }

    function startWalkthrough(force) {
      if (!els.walkthroughOverlay) return;
      if (!force && hasSeenWalkthrough()) return;
      state.walkthrough.active = true;
      els.walkthroughOverlay.classList.remove('hidden');
      renderWalkthroughStep(0);
      if (els.btnTourNext) els.btnTourNext.focus();
    }

    function closeWalkthrough() {
      clearWalkthroughLaunchTimer();
      if (!state.walkthrough.active && (!els.walkthroughOverlay || els.walkthroughOverlay.classList.contains('hidden'))) {
        return;
      }
      state.walkthrough.active = false;
      markWalkthroughSeen();
      if (els.walkthroughOverlay) {
        els.walkthroughOverlay.classList.add('hidden');
      }
    }

    // --- Event Listeners ---

    els.btnConnect.addEventListener('click', async function () {
      if (state.transport === 'serial') {
        state.manualDisconnect = true;
        try {
          await serialManager.disconnect('Disconnesso dall\'utente.');
        } finally {
          state.manualDisconnect = false;
        }
        await restartAll({
          terminalMessage: 'Disconnesso dall\'utente. Tutto resettato.',
          toastMessage: 'Disconnesso.'
        });
        return;
      }
      if (state.transport === 'simulator') {
        return;
      }
      try {
        await serialManager.connect(els.baudSelect ? els.baudSelect.value : DEFAULT_BAUD_RATE);
      } catch (err) {
        if (err && err.name === 'NotFoundError') {
          return;
        }
        var msg = err && err.message ? err.message : 'Impossibile aprire la porta seriale.';
        appendTerminal('ERR', msg);
        showToast(msg, 'error');
      }
    });

    els.btnSimulator.addEventListener('click', async function () {
      if (state.transport === 'serial') {
        return;
      }
      if (state.transport === 'simulator') {
        simulator.stop();
        simulator.reset();
        syncScenarioButtons('normal');
        state.transport = 'none';
        updateConnectionUI();
        await restartAll({
          terminalMessage: 'Simulatore disattivato. Tutto resettato.',
          toastMessage: 'Simulatore disattivato.'
        });
        return;
      }

      state.transport = 'simulator';
      state.chartsFrozen = true;
      parser.reset();
      simulator.start();
      syncScenarioButtons('normal');
      updateConnectionUI();
      updateSystemStatus(0);
      updateVerdict({ status: 0 });
      appendTerminal('SYS', 'Simulatore attivato. Premi Calibra o Avvia per iniziare.');
      showToast('Simulatore attivo. Premi Calibra o Avvia.', 'success');
    });

    els.cmdStart.addEventListener('click', function () {
      if (state.session.running && !state.baseline.calibrating) {
        sendSingleByteCommand('P');
      } else {
        sendSingleByteCommand('S');
      }
    });
    if (els.cmdStop) {
      els.cmdStop.addEventListener('click', function () {
        sendSingleByteCommand('P');
      });
    }
    els.cmdBaseline.addEventListener('click', function () {
      sendSingleByteCommand('R');
    });
    els.cmdMarkQuestion.addEventListener('click', function () {
      markQuestion();
    });

    async function restartAll(options) {
      var opts = options || {};
      clearCalibrationAutoStopTimer();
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
      resetSessionTimer();
      state.chartsFrozen = true;
      state.lastStatus = 0;
      state.lastSample = null;
      state.lastTrendPushAt = 0;
      state.baseline = {
        bpm: null,
        temp: null,
        bpmSum: 0,
        tempSum: 0,
        count: 0,
        calibrating: false,
        locked: false
      };

      els.kpiBpm.textContent = '--';
      els.kpiTemp.textContent = '--.-';
      els.kpiBpmBase.textContent = 'Baseline: --';
      els.kpiTempBase.textContent = 'Baseline: --';
      els.heartIcon.classList.remove('heart-beating');
      if (els.tempIcon) els.tempIcon.classList.remove('temp-animating');

      ppgChart.clear();
      ppgChart.setPaused(false);

      trendChart.clear();
      trendChart.setBaseline(null, null);
      state.showBaseline = true;
      trendChart.setShowBaseline(true);
      els.btnToggleBaseline.setAttribute('aria-pressed', 'true');

      clearFlashUI();
      els.flashStatusBadge.textContent = 'Pronto';

      els.serialTerminal.innerHTML = '';
      appendTerminal('SYS', opts.terminalMessage || 'Tutto riavviato.');

      if (state.transport === 'none') {
        setDisconnectedStatus();
      } else {
        updateSystemStatus(0);
        updateVerdict({ status: 0 });
      }

      showToast(opts.toastMessage || 'Sessione riavviata.', 'success');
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

    if (els.btnHelp) {
      els.btnHelp.addEventListener('click', openHelpModal);
    }
    if (els.btnHelpClose) {
      els.btnHelpClose.addEventListener('click', closeHelpModal);
    }
    if (els.btnHelpX) {
      els.btnHelpX.addEventListener('click', closeHelpModal);
    }
    if (els.helpModal) {
      els.helpModal.addEventListener('click', function (e) {
        if (e.target === els.helpModal) {
          closeHelpModal();
        }
      });
    }
    if (els.btnHelpTour) {
      els.btnHelpTour.addEventListener('click', function () {
        closeHelpModal();
        startWalkthrough(true);
      });
    }

    if (els.btnTourSkip) {
      els.btnTourSkip.addEventListener('click', closeWalkthrough);
    }
    if (els.walkthroughBackdrop) {
      els.walkthroughBackdrop.addEventListener('click', closeWalkthrough);
    }
    if (els.btnTourPrev) {
      els.btnTourPrev.addEventListener('click', function () {
        if (state.walkthrough.stepIndex > 0) {
          renderWalkthroughStep(state.walkthrough.stepIndex - 1);
        }
      });
    }
    if (els.btnTourNext) {
      els.btnTourNext.addEventListener('click', function () {
        if (state.walkthrough.stepIndex >= WALKTHROUGH_STEPS.length - 1) {
          closeWalkthrough();
        } else {
          renderWalkthroughStep(state.walkthrough.stepIndex + 1);
        }
      });
    }

    global.addEventListener('resize', positionWalkthrough, { passive: true });
    global.addEventListener('scroll', positionWalkthrough, { passive: true });

    els.btnEraseCancel.addEventListener('click', closeEraseModal);
    els.eraseModal.addEventListener('click', function (e) {
      if (e.target === els.eraseModal) {
        closeEraseModal();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (state.walkthrough.active) {
          closeWalkthrough();
        } else if (!els.eraseModal.classList.contains('hidden')) {
          closeEraseModal();
        } else if (els.helpModal && !els.helpModal.classList.contains('hidden')) {
          closeHelpModal();
        } else {
          ppgChart.clearInspection();
          trendChart.clearInspection();
        }
      }
    });
    els.btnEraseConfirm.addEventListener('click', function () {
      closeEraseModal();
      sendSingleByteCommand('E');
      if (state.transport === 'serial') {
        clearFlashUI();
      }
    });

    if (els.simScenarioSelect) {
      els.simScenarioSelect.addEventListener('change', function () {
        var scenario = this.value;
        syncScenarioButtons(scenario);
        simulator.setScenario(scenario);
        var selectedOption = this.options && this.selectedIndex >= 0 ? this.options[this.selectedIndex] : null;
        var label = selectedOption ? selectedOption.textContent.trim() : scenario;
        appendTerminal('SYS', 'Scenario simulatore: ' + label);
      });
    }

    for (var sIdx = 0; sIdx < els.simScenarioBtns.length; sIdx++) {
      els.simScenarioBtns[sIdx].addEventListener('click', function () {
        var scenario = this.getAttribute('data-scenario');
        syncScenarioButtons(scenario);
        simulator.setScenario(scenario);
        appendTerminal('SYS', 'Scenario simulatore: ' + this.textContent.trim());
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

    els.btnToggleBaseline.addEventListener('click', function () {
      state.showBaseline = !state.showBaseline;
      this.setAttribute('aria-pressed', state.showBaseline ? 'true' : 'false');
      trendChart.setShowBaseline(state.showBaseline);
    });

    if (els.btnExportSession) {
      els.btnExportSession.addEventListener('click', function () {
        if (state.session.liveRecords.length === 0) return;
        var rows = state.session.liveRecords.map(function (r) {
          return r.timestampIso + ',' + r.elapsedMs + ',' + r.adc + ',' + r.bpm + ',' + r.temp.toFixed(1) + ',' + r.status + ',' + (r.questionEvent || '');
        });
        downloadCsv(
          'truthmeter_sessione_' + buildTimestampSuffix() + '.csv',
          'Timestamp_ISO,Tempo_Relativo_ms,ADC,BPM,Temp_C,Stato,Evento_Domanda',
          rows
        );
      });
    }

    els.btnExportFlash.addEventListener('click', function () {
      var records = null;
      var filenamePrefix = 'truthmeter_salvataggio_';
      if (state.flashRecords.length > 0) {
        recomputeFlashTimestamps();
        records = state.flashRecords;
      } else if (state.session.liveRecords.length > 0) {
        records = state.session.liveRecords;
        filenamePrefix = 'truthmeter_sessione_';
      }
      if (!records) return;
      var rows = records.map(function (r) {
        return r.timestampIso + ',' + r.elapsedMs + ',' + r.adc + ',' + r.bpm + ',' + r.temp.toFixed(1) + ',' + r.status + ',' + (r.questionEvent || '');
      });
      downloadCsv(
        filenamePrefix + buildTimestampSuffix() + '.csv',
        'Timestamp_ISO,Tempo_Relativo_ms,ADC,BPM,Temp_C,Stato,Evento_Domanda',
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

    // Release Web Serial port cleanly on page reload/close so macOS doesn't keep it locked
    global.addEventListener('pagehide', function () {
      if (state.transport === 'serial') {
        serialManager.disconnect('Pagina ricaricata o chiusa.');
      }
    });

    // Fixed header backdrop blur while scrolling page body
    global.addEventListener('scroll', syncHeaderScroll, { passive: true });

    // Initial UI state
    syncHeaderScroll();
    updateConnectionUI();
    setDisconnectedStatus();
    appendTerminal('SYS', 'TruthMeter pronto. Seleziona Connetti USB o Simulatore.');

    // Repeatable step demos when embedded in docs.html (?guide=4..7), or direct jump to test (?start=1)
    var params = new URLSearchParams(global.location.search);
    var guideParam = params.get('guide');
    if (guideParam === '4' || guideParam === '5' || guideParam === '6' || guideParam === '7') {
      runGuideDemo(guideParam);
    } else if (params.get('start') === '1') {
      var directStart = document.getElementById('btn-start-testing');
      if (directStart) directStart.click();
    }
  }

  function runGuideDemo(step) {
    var cursor = document.createElement('div');
    cursor.setAttribute('aria-hidden', 'true');
    cursor.style.cssText = [
      'position:fixed', 'left:0', 'top:0', 'z-index:99999',
      'width:22px', 'height:22px', 'border-radius:999px',
      'background:rgba(45,212,191,0.94)', 'border:2.5px solid #ffffff',
      'box-shadow:0 6px 18px rgba(0,0,0,0.55)',
      'pointer-events:none', 'opacity:0', 'transform:translate(-50%,-50%)',
      'transition:left 0.6s cubic-bezier(0.22,1,0.36,1), top 0.6s cubic-bezier(0.22,1,0.36,1), transform 0.16s ease, opacity 0.25s ease'
    ].join(';');
    document.body.appendChild(cursor);

    function spoofUsbConnected() {
      var cb = document.getElementById('btn-connect');
      var cl = document.getElementById('btn-connect-label');
      var sb = document.getElementById('btn-simulator');
      var sl = document.getElementById('btn-simulator-label');
      var st = document.getElementById('simulator-strip');
      var to = document.getElementById('toast-container');
      if (cb) { cb.classList.remove('liquid-btn-primary'); cb.classList.add('liquid-btn-danger'); }
      if (cl) cl.textContent = 'Disconnetti';
      if (sb) { sb.setAttribute('aria-pressed', 'false'); sb.classList.remove('liquid-btn-amber'); }
      if (sl) sl.textContent = 'Simulatore';
      if (st) st.style.display = 'none';
      if (to) to.style.display = 'none';
    }

    function openDashboardImmediate() {
      var landing = document.getElementById('landing-screen');
      var startBtn = document.getElementById('btn-start-testing');
      if (landing) { landing.classList.add('hidden'); landing.style.display = 'none'; }
      if (startBtn) startBtn.click();
    }

    function startDataSilently() {
      var sb = document.getElementById('btn-simulator');
      if (sb && sb.getAttribute('aria-pressed') !== 'true') sb.click();
      spoofUsbConnected();
    }

    function setScenario(val) {
      var sel = document.getElementById('sim-scenario-select');
      if (sel && !sel.disabled) { sel.value = val; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }

    function clickEl(selector, onAfter, skipRealClick) {
      var el = document.querySelector(selector);
      if (!el) { if (onAfter) onAfter(); return; }
      var r = el.getBoundingClientRect();
      cursor.style.opacity = '1';
      cursor.style.left = Math.round(r.left + r.width / 2) + 'px';
      cursor.style.top = Math.round(r.top + r.height / 2) + 'px';
      setTimeout(function () {
        cursor.style.transform = 'translate(-50%,-50%) scale(0.72)';
        setTimeout(function () {
          cursor.style.transform = 'translate(-50%,-50%) scale(1)';
          if (!skipRealClick) { try { if (!el.disabled) el.click(); } catch (e) {} }
          if (onAfter) onAfter();
        }, 170);
      }, 650);
    }

    function scrollIframeTo(el, offsetTop) {
      if (!el) return;
      var r = el.getBoundingClientRect();
      var targetY = Math.max(0, global.scrollY + r.top - (offsetTop || 90));
      global.scrollTo({ top: targetY, behavior: 'smooth' });
    }

    function highlightEl(selector, label, duration, onAfter) {
      var el = document.querySelector(selector);
      if (!el) { if (onAfter) onAfter(); return; }
      var r0 = el.getBoundingClientRect();
      var needsScroll = r0.top < 48 || r0.bottom > global.innerHeight - 48;
      if (needsScroll) scrollIframeTo(el, 110);
      setTimeout(function () {
        var r = el.getBoundingClientRect();
        var cs = global.getComputedStyle(el);
        var rad = cs && cs.borderRadius ? cs.borderRadius : '18px';
        var pad = r.height < 56 ? 4 : 6;
        var box = document.createElement('div');
        box.style.cssText = [
          'position:absolute', 'z-index:99995', 'pointer-events:none',
          'left:' + Math.round(global.scrollX + r.left - pad) + 'px',
          'top:' + Math.round(global.scrollY + r.top - pad) + 'px',
          'width:' + Math.round(r.width + pad * 2) + 'px',
          'height:' + Math.round(r.height + pad * 2) + 'px',
          'border-radius:' + rad,
          'box-shadow:0 0 0 3px #2dd4bf, 0 0 26px rgba(45,212,191,0.5)',
          'opacity:0', 'transition:opacity 0.25s ease'
        ].join(';');
        var tag = document.createElement('div');
        tag.textContent = label;
        tag.style.cssText = 'position:absolute;top:-24px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:999px;background:#14b8a6;color:#042f2e;font-family:Lato,sans-serif;font-size:12px;font-weight:700;';
        box.appendChild(tag);
        document.body.appendChild(box);
        requestAnimationFrame(function () { box.style.opacity = '1'; });
        setTimeout(function () {
          box.style.opacity = '0';
          setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); if (onAfter) onAfter(); }, 260);
        }, duration);
      }, needsScroll ? 520 : 60);
    }

    function showSerialPicker(onPicked) {
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.55);backdrop-filter:blur(2px);display:flex;align-items:flex-start;justify-content:center;padding-top:78px;opacity:0;transition:opacity 0.2s ease;';
      ov.innerHTML = '<div style="width:410px;max-width:92vw;border-radius:14px;background:#1e232c;color:#f1f5f9;font-family:Lato,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,0.75);overflow:hidden;"><div style="padding:16px 20px 10px;"><div style="font-size:15px;font-weight:700;color:#fff;">TruthMeter vuole connettersi a una porta seriale</div><div style="font-size:12px;color:#94a3b8;margin-top:4px;">Seleziona la scheda Basys MX3</div></div><div style="padding:6px 12px 12px;"><div style="padding:10px 12px;border-radius:8px;background:rgba(59,130,246,0.22);font-size:13px;font-weight:600;color:#fff;display:flex;justify-content:space-between;"><span>USB Serial Port (COM3)</span><span style="font-size:11px;color:#93c5fd;">Basys MX3</span></div><div style="padding:9px 12px;font-size:13px;color:#64748b;margin-top:4px;">Bluetooth Serial Link (COM4)</div></div><div style="display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;background:#161a22;"><button type="button" style="padding:7px 14px;border-radius:999px;background:transparent;border:none;color:#cbd5e1;font-size:12px;font-weight:600;">Annulla</button><button type="button" id="demo-usb-connect" style="padding:7px 16px;border-radius:999px;background:#2563eb;border:none;color:#fff;font-size:12px;font-weight:700;">Connetti</button></div></div>';
      document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.style.opacity = '1'; });
      setTimeout(function () {
        clickEl('#demo-usb-connect', function () {
          ov.style.opacity = '0';
          setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); if (onPicked) onPicked(); }, 220);
        }, true);
      }, 350);
    }

    function postHwState(state, lcd1, lcd2, badge) {
      try {
        if (global.parent && global.parent !== global) {
          global.parent.postMessage({
            type: 'tm-guide-hw',
            step: Number(step),
            state: state,
            lcd1: lcd1,
            lcd2: lcd2,
            badge: badge
          }, '*');
        }
      } catch (e) {}
    }

    // Mirror the real live WebUI verdict + KPIs straight to the mini Basys MX3 (100% synced)
    var lastHwKey = '';
    function syncHwFromLiveUI() {
      var pill = document.getElementById('verdict-pill');
      var bpmEl = document.getElementById('kpi-bpm');
      var tempEl = document.getElementById('kpi-temp');
      if (!pill) return;
      var cls = pill.className || '';
      var bpm = bpmEl ? bpmEl.textContent.trim() : '--';
      var temp = tempEl ? tempEl.textContent.trim() : '--.-';
      var line2 = bpm + ' BPM ' + temp + 'C';
      var hwState = 'ready', lcd1 = 'TruthMeter Ready', badge = 'Ciano · Pronto';
      if (cls.indexOf('verdict-cal') !== -1) {
        hwState = 'calibrating'; lcd1 = 'Calibrating...'; line2 = 'Hold still'; badge = 'Blu · 10 s';
      } else if (cls.indexOf('verdict-lie') !== -1) {
        hwState = 'stress'; lcd1 = 'BUGIA / STRESS'; badge = 'Rosso · Bugia';
      } else if (cls.indexOf('verdict-motion') !== -1) {
        hwState = 'motion'; lcd1 = 'MOVIMENTO!'; line2 = 'Tieni fermo!'; badge = 'Giallo · Moto';
      } else if (cls.indexOf('verdict-truth') !== -1) {
        hwState = 'calm'; lcd1 = 'VERITA / CALMO'; badge = 'Verde · Calmo';
      } else if (step === '5') {
        hwState = 'ready'; lcd1 = 'Baseline OK'; badge = 'Ciano · Pronto';
      } else if (step === '7') {
        hwState = 'ready'; lcd1 = 'Stopped'; line2 = 'Flash Saved'; badge = 'Ciano · Pronto';
      }
      var key = hwState + '|' + lcd1 + '|' + line2 + '|' + badge;
      if (key !== lastHwKey) {
        lastHwKey = key;
        postHwState(hwState, lcd1, line2, badge);
      }
    }
    setInterval(syncHwFromLiveUI, 150);

    function waitForVerdictClass(clsName, maxMs, onDone) {
      var elapsed = 0;
      var t = setInterval(function () {
        elapsed += 120;
        var pill = document.getElementById('verdict-pill');
        if ((pill && pill.classList.contains(clsName)) || elapsed >= maxMs) {
          clearInterval(t);
          syncHwFromLiveUI();
          if (onDone) onDone();
        }
      }, 120);
    }

    global.__tmGuidePaused = false;
    global.__tmGuideTicksPerStep = 1;
    openDashboardImmediate();

    if (step === '4') {
      setTimeout(function () {
        clickEl('#btn-connect', function () {
          showSerialPicker(function () {
            startDataSilently();
            cursor.style.opacity = '0';
            setTimeout(function () {
              var ppg = document.getElementById('btn-ppg-live');
              var ppgHost = ppg ? ppg.closest('article, section, div.liquid-glass') : null;
              if (ppgHost) ppgHost.setAttribute('data-guide-ppg', '1');
              var tr = document.getElementById('btn-trend-live');
              var trHost = tr ? tr.closest('article, section, div.liquid-glass') : null;
              if (trHost) trHost.setAttribute('data-guide-trend', '1');
              highlightEl('[data-guide-ppg="1"]', 'Oscilloscopio · Onda PPG', 1700, function () {
                highlightEl('[data-guide-trend="1"]', 'BPM e Temperatura', 1800, function () {
                  global.scrollTo({ top: 0, behavior: 'smooth' });
                  global.__tmGuidePaused = true;
                });
              });
            }, 850);
          });
        }, true);
      }, 450);
    } else if (step === '5') {
      // ONLY Calibrazione: wait for finger hero to shrink, click Calibra, run to Baseline OK, pause
      startDataSilently();
      postHwState('calibrating', 'Calibrating...', 'Hold still', 'Blu · 10 s');
      setTimeout(function () {
        global.__tmGuideTicksPerStep = 3; // 10s calibration completes smoothly in ~3.3s
        clickEl('#cmd-baseline', function () {
          cursor.style.opacity = '0';
          waitForVerdictClass('verdict-idle', 4500, function () {
            global.__tmGuideTicksPerStep = 1;
            postHwState('ready', 'Baseline OK', '72 BPM 32.4C', 'Ciano · Pronto');
            global.__tmGuidePaused = true;
          });
        });
      }, 3450);
    } else if (step === '6') {
      // From saved baseline: Avvia -> Verita/Calmo + D1 -> Bugia/Stress + D2 -> Movimento -> pause
      startDataSilently();
      // Quickly lock baseline in background so Paso 6 continues directly from Passo 5
      global.__tmGuideTicksPerStep = 50;
      var calBtn = document.getElementById('cmd-baseline');
      if (calBtn && !calBtn.disabled) calBtn.click();
      waitForVerdictClass('verdict-idle', 800, function () {
        global.__tmGuideTicksPerStep = 1;
        setScenario('normal');
        setTimeout(function () {
          clickEl('#cmd-start', function () {
            // 1) Verita / Calmo + Segna Domanda (D1)
            setTimeout(function () {
              clickEl('#cmd-mark-question', function () {
                // 2) Bugia / Stress (2.5x ticks so BPM crosses +10 and 2s sustain triggers real RED verdict)
                setTimeout(function () {
                  global.__tmGuideTicksPerStep = 3;
                  setScenario('stress_lie');
                  waitForVerdictClass('verdict-lie', 4000, function () {
                    global.__tmGuideTicksPerStep = 1;
                    clickEl('#cmd-mark-question', function () {
                      // 3) Movimento (real YELLOW verdict)
                      setTimeout(function () {
                        setScenario('motion');
                        waitForVerdictClass('verdict-motion', 1500, function () {
                          cursor.style.opacity = '0';
                          setTimeout(function () { global.__tmGuidePaused = true; }, 1800);
                        });
                      }, 1600);
                    });
                  });
                }, 1200);
              });
            }, 1200);
          });
        }, 350);
      });
    } else if (step === '7') {
      // Saving & exporting: build samples -> Stop -> expand & scroll to Salvataggio -> highlight & click Scarica -> highlight Esporta CSV
      startDataSilently();
      setScenario('normal');
      global.__tmGuideTicksPerStep = 4;
      var sb = document.getElementById('cmd-start');
      if (sb && !sb.disabled) sb.click();
      setTimeout(function () {
        global.__tmGuideTicksPerStep = 1;
        clickEl('#cmd-start', function () {
          setTimeout(function () {
            var col = document.querySelector('[data-collapse-section="flash"]');
            if (col && col.getAttribute('aria-expanded') === 'false') col.click();
            // Wait a tick for the expanded Salvataggio card layout, then scroll iframe down to show it clearly
            setTimeout(function () {
              var fs = document.getElementById('flash-status-badge') || document.getElementById('cmd-dump');
              var flashCard = fs ? fs.closest('article, section, div.liquid-glass') || fs : null;
              scrollIframeTo(flashCard, 20);
              setTimeout(function () {
                var dumpBtn = document.getElementById('cmd-dump');
                if (dumpBtn) dumpBtn.setAttribute('data-guide-dump', '1');
                highlightEl('[data-guide-dump="1"]', 'Scarica dati Flash', 1400, function () {
                  clickEl('#cmd-dump', function () {
                    setTimeout(function () {
                      var ex = document.getElementById('btn-export-flash');
                      if (ex) {
                        ex.setAttribute('data-guide-export', '1');
                        highlightEl('[data-guide-export="1"]', 'Esporta CSV', 2200, function () {
                          cursor.style.opacity = '0';
                          global.__tmGuidePaused = true;
                        });
                      } else { cursor.style.opacity = '0'; global.__tmGuidePaused = true; }
                    }, 1200);
                  });
                });
              }, 650);
            }, 140);
          }, 450);
        });
      }, 1100);
    }
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window);
