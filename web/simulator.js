(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  var STATE_IDLE = 0;
  var STATE_CALIBRATING = 1;
  var STATE_CALM = 2;
  var STATE_STRESS = 3;
  var STATE_MOTION = 4;

  // Firmware thresholds (mplab/src/main.c): +10 BPM or -0.3 °C vs baseline, sustained for 2 s
  var FW_BPM_DELTA = 10;
  var FW_TEMP_DROP = 0.3;
  var FW_SUSTAIN_TICKS = 100; // 2 s at 50 Hz
  var FW_MARGIN_BPM = 1.6;
  var FW_MARGIN_TEMP = 0.06;

  /**
   * Software simulator for the Digilent Basys MX3 UART4 telemetry.
   * Mirrors mplab/src/main.c protocol strings and state machine (0-4).
   */
  class Simulator {
    constructor(options) {
      this.options = options || {};
      this.active = false;
      this.streaming = false;
      this.scenario = 'normal'; // 'normal' | 'mild_stress' | 'stress_lie' | 'cold_temp' | 'motion' | 'calibration'
      this.status = STATE_IDLE; // 0=Idle, 1=Calibrating, 2=Calm, 3=Stress, 4=Motion
      this.tickMs = 20; // 50 Hz sampling
      this.timerId = null;
      this.dumpTimerId = null;

      this.phase = 0;
      this.tSec = 0;
      this._beatAmp = 1.0;
      this._noiseState = 0;
      this.currentBpm = 72;
      this.currentTemp = 32.4;
      this.baselineBpm = 72;
      this.baselineTemp = 32.4;
      this.calibTicks = 0;
      this.calibBpmSum = 0;
      this.calibTempSum = 0;
      this.stressTicks = 0; // consecutive ticks over firmware thresholds (2 s = 100 ticks)
      this.flashBuffer = [];
      this._seedFlashBuffer();
    }

    isActive() {
      return this.active;
    }

    start() {
      if (this.active) {
        return;
      }
      this.active = true;
      this.streaming = false;
      this.status = STATE_IDLE;
      this.scenario = 'normal';
      this.calibTicks = 0;
      this.calibBpmSum = 0;
      this.calibTempSum = 0;
      this._emit('SIM_READY BasysMX3 TruthMeter Simulator\n');
    }

    stop() {
      this.active = false;
      this.streaming = false;
      this._clearTimers();
    }

    reset() {
      this._clearTimers();
      this.streaming = false;
      this.scenario = 'normal';
      this.status = STATE_IDLE;
      this.phase = 0;
      this.tSec = 0;
      this._beatAmp = 1.0;
      this._noiseState = 0;
      this.currentBpm = 72;
      this.currentTemp = 32.4;
      this.baselineBpm = 72;
      this.baselineTemp = 32.4;
      this.calibTicks = 0;
      this.calibBpmSum = 0;
      this.calibTempSum = 0;
      this.stressTicks = 0;
    }

    setScenario(name) {
      var allowed = ['normal', 'mild_stress', 'stress_lie', 'cold_temp', 'motion'];
      if (allowed.indexOf(name) === -1) {
        return;
      }
      this.scenario = name;
      this.stressTicks = 0;
      if (name === 'motion') {
        this.status = STATE_MOTION;
      } else if (this.streaming) {
        this.status = STATE_CALM;
      }
    }

    sendCommand(char) {
      if (!this.active) {
        return;
      }

      switch (char) {
        case 'S':
          this.calibTicks = 0;
          if (this.scenario === 'calibration') {
            this.scenario = 'normal';
            if (typeof this.options.onScenarioAutoChange === 'function') {
              this.options.onScenarioAutoChange('normal');
            }
          }
          this.flashBuffer = [];
          this.streaming = true;
          this.stressTicks = 0;
          this.status = this.scenario === 'motion' ? STATE_MOTION : STATE_CALM;
          this._ensureTickLoop();
          break;

        case 'P':
          this.streaming = false;
          this.calibTicks = 0;
          this._stopTickLoop();
          if (this.scenario === 'calibration') {
            this.scenario = 'normal';
            if (typeof this.options.onScenarioAutoChange === 'function') {
              this.options.onScenarioAutoChange('normal');
            }
          }
          this.status = STATE_IDLE;
          this._emit(
            this._formatLiveLine(512, Math.round(this.currentBpm), this.currentTemp, STATE_IDLE)
          );
          break;

        case 'R':
          this.streaming = true;
          this.scenario = 'calibration';
          this.status = STATE_CALIBRATING;
          this.calibTicks = 0;
          this.calibBpmSum = 0;
          this.calibTempSum = 0;
          this.currentBpm = 72;
          this.currentTemp = 32.4;
          this._ensureTickLoop();
          break;

        case 'D':
          this._streamFlashDump();
          break;

        case 'E':
          this.flashBuffer = [];
          this._emit('FLASH_ERASED\n');
          break;

        default:
          break;
      }
    }

    _ensureTickLoop() {
      if (this.timerId !== null) {
        return;
      }
      this.timerId = setInterval(() => {
        var n = Math.max(1, Number(global.__tmGuideTicksPerStep) || 1);
        for (var i = 0; i < n; i++) {
          this._tick();
          if (!this.active || !this.streaming || global.__tmGuidePaused) {
            break;
          }
        }
      }, this.tickMs);
    }

    _stopTickLoop() {
      if (this.timerId !== null) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }

    _clearTimers() {
      this._stopTickLoop();
      if (this.dumpTimerId !== null) {
        clearTimeout(this.dumpTimerId);
        this.dumpTimerId = null;
      }
    }

    _tick() {
      if (global.__tmGuidePaused) {
        return;
      }
      if (!this.active || !this.streaming) {
        return;
      }

      var dt = this.tickMs / 1000;
      this.tSec += dt;

      var bBpm = this.baselineBpm;
      var bTemp = this.baselineTemp;
      var targetBpm = bBpm;
      var targetTemp = bTemp;

      if (this.scenario === 'calibration') {
        targetBpm = 72 + Math.sin(this.tSec * 0.35) * 1.0;
        targetTemp = 32.4 + Math.sin(this.tSec * 0.15) * 0.03;
      } else if (this.scenario === 'normal') {
        targetBpm = bBpm + Math.sin(this.tSec * 0.35) * 1.5;
        targetTemp = bTemp + Math.sin(this.tSec * 0.15) * 0.04;
      } else if (this.scenario === 'mild_stress') {
        targetBpm = bBpm + 7 + Math.sin(this.tSec * 0.55) * 1.5; // +7 BPM (sotto soglia)
        targetTemp = bTemp - 0.2 + Math.sin(this.tSec * 0.15) * 0.03; // -0.2 °C (sotto soglia)
      } else if (this.scenario === 'stress_lie') {
        // +10 BPM e calo graduale di -0.3 °C rispetto alla baseline, con un piccolo margine
        // (FW_MARGIN_BPM / FW_MARGIN_TEMP) perché main.c usa confronti stretti: bpm > base + 10, temp < base - 0.3
        targetBpm = bBpm + 10 + FW_MARGIN_BPM;
        targetTemp = bTemp - 0.3 - FW_MARGIN_TEMP;
      } else if (this.scenario === 'cold_temp') {
        targetBpm = bBpm + 1 + Math.sin(this.tSec * 0.35) * 1.0; // +1 BPM
        targetTemp = bTemp - 0.5 + Math.sin(this.tSec * 0.15) * 0.03; // -0.5 °C calo termico isolato
      } else if (this.scenario === 'motion') {
        targetBpm = bBpm + 12 + Math.sin(this.tSec * 1.3) * 6;
        targetTemp = bTemp - 0.1;
      }

      var alphaBpm = this.scenario === 'stress_lie' ? 0.014 : 0.04;
      var alphaTemp = this.scenario === 'stress_lie' ? 0.012 : 0.025;
      this.currentBpm += (targetBpm - this.currentBpm) * alphaBpm;
      this.currentTemp += (targetTemp - this.currentTemp) * alphaTemp;

      var bpmInt = Math.round(this.currentBpm);
      var tempFixed = Number(this.currentTemp.toFixed(1));
      var nextStatus = STATE_CALM;

      if (this.scenario === 'calibration') {
        this.calibBpmSum += this.currentBpm;
        this.calibTempSum += this.currentTemp;
        this.calibTicks += 1;

        if (this.calibTicks >= 500) {
          // 10 seconds at 50 Hz elapsed -> lock baseline and return to STATE_IDLE (0)
          this.baselineBpm = this.calibBpmSum / 500;
          this.baselineTemp = this.calibTempSum / 500;
          this.streaming = false;
          this.calibTicks = 0;
          this._stopTickLoop();
          this.scenario = 'normal';
          nextStatus = STATE_IDLE;
          if (typeof this.options.onScenarioAutoChange === 'function') {
            this.options.onScenarioAutoChange('normal');
          }
        } else {
          nextStatus = STATE_CALIBRATING;
        }
      } else if (this.scenario === 'motion') {
        this.stressTicks = 0;
        nextStatus = STATE_MOTION;
      } else {
        // Same comparisons as main.c (on the transmitted integer BPM / 0.1 °C temperature),
        // but the condition must hold for 2 s (100 ticks @ 50 Hz) before STATE_STRESS
        var overThreshold =
          bpmInt > this.baselineBpm + FW_BPM_DELTA ||
          tempFixed < this.baselineTemp - FW_TEMP_DROP;
        this.stressTicks = overThreshold ? this.stressTicks + 1 : 0;
        nextStatus = this.stressTicks > FW_SUSTAIN_TICKS ? STATE_STRESS : STATE_CALM;
      }

      this.status = nextStatus;

      // Advance cardiac phase in radians [0..2PI] with natural beat-to-beat amplitude variation
      var freqHz = Math.max(0.6, this.currentBpm / 60);
      var nextPhase = this.phase + dt * freqHz * Math.PI * 2;
      if (nextPhase >= Math.PI * 2) {
        this._beatAmp = 0.94 + Math.random() * 0.12;
      }
      this.phase = nextPhase % (Math.PI * 2);

      var adc = this._synthesizePPG(this.phase, this.status, this.tSec, this.scenario);

      // Keep rolling simulated SPI Flash history during live test states (max 1200 records)
      if ((this.status === STATE_CALM || this.status === STATE_STRESS || this.status === STATE_MOTION) && this.flashBuffer.length < 1200) {
        this.flashBuffer.push({
          adc: adc,
          bpm: bpmInt,
          temp: tempFixed,
          status: this.status
        });
      }

      this._emit(this._formatLiveLine(adc, bpmInt, tempFixed, this.status));
    }

    _synthesizePPG(phase, status, tSec, scenario) {
      // Normalized cardiac cycle phase u in [0, 1)
      var u = phase / (Math.PI * 2);

      // Asymmetric systolic upstroke & exponential-like falloff (B29 optical pulse)
      var sysSigma = u < 0.16 ? 0.048 : 0.085;
      var systolic = Math.exp(-Math.pow((u - 0.16) / sysSigma, 2)) * 225;

      // Dicrotic notch depression (~0.34) + diastolic reflected wave (~0.45)
      var notchDip = -Math.exp(-Math.pow((u - 0.34) / 0.036, 2)) * 26;
      var diastolic = Math.exp(-Math.pow((u - 0.45) / 0.095, 2)) * 78;

      // Sympathetic vasoconstriction reduces fingertip pulse amplitude during stress/cold
      var perfusion = 1.0;
      if (scenario === 'stress_lie' || scenario === 'cold_temp') perfusion = 0.80;
      else if (scenario === 'mild_stress') perfusion = 0.90;

      var pulseWave = (systolic + notchDip + diastolic) * perfusion * (this._beatAmp || 1.0);

      // Slow respiratory sinus baseline modulation (~0.24 Hz) + vasomotor drift
      var respWave = Math.sin(tSec * 1.5) * 14 + Math.sin(tSec * 0.38) * 8;

      // Smoothed optical ADC micro-noise
      this._noiseState = (this._noiseState || 0) * 0.65 + (Math.random() - 0.5) * 9;

      var val = 430 + pulseWave + respWave + this._noiseState;
      if (status === STATE_MOTION) {
        // Motion artifact: baseline slip + irregular high-frequency optical burst
        val += Math.sin(tSec * 7.5) * 95 + Math.sin(tSec * 21) * 110 + (Math.random() - 0.5) * 130;
      }
      return Math.max(0, Math.min(1023, Math.round(val)));
    }

    _formatLiveLine(adc, bpm, temp, status) {
      return adc + ',' + bpm + ',' + temp.toFixed(1) + ',' + status + '\n';
    }

    _seedFlashBuffer() {
      this.flashBuffer = [];
      var total = 180;
      var phase = 0;
      for (var i = 0; i < total; i++) {
        var t = i * 0.02;
        var st = STATE_CALM;
        var bpm = 73;
        var temp = 32.5;
        if (i < 35) {
          st = STATE_CALIBRATING;
        } else if (i >= 90 && i < 115) {
          st = STATE_MOTION;
          bpm = 85;
        } else if (i >= 115) {
          st = STATE_STRESS;
          bpm = 98;
          temp = 31.4;
        }
        phase = (phase + 0.02 * (bpm / 60) * Math.PI * 2) % (Math.PI * 2);
        var adc = this._synthesizePPG(phase, st, t, 'normal');
        this.flashBuffer.push({
          adc: adc,
          bpm: bpm,
          temp: temp,
          status: st
        });
      }
    }

    _streamFlashDump() {
      if (this.dumpTimerId !== null) {
        clearTimeout(this.dumpTimerId);
        this.dumpTimerId = null;
      }

      var snapshot = this.flashBuffer.slice();
      this._emit('FLASH_START\n');

      var offset = 0;
      var batchSize = 40;
      var sendNextBatch = () => {
        if (!this.active) {
          return;
        }
        var chunk = '';
        var end = Math.min(snapshot.length, offset + batchSize);
        for (var i = offset; i < end; i++) {
          var rec = snapshot[i];
          chunk += rec.adc + ',' + rec.bpm + ',' + rec.temp.toFixed(1) + ',' + rec.status + '\n';
        }
        if (chunk) {
          this._emit(chunk);
        }
        offset = end;
        if (offset < snapshot.length) {
          this.dumpTimerId = setTimeout(sendNextBatch, 25);
        } else {
          this.dumpTimerId = null;
          this._emit('FLASH_END\n');
        }
      };

      this.dumpTimerId = setTimeout(sendNextBatch, 30);
    }

    _emit(text) {
      if (typeof this.options.onChunk === 'function') {
        this.options.onChunk(text);
      }
    }
  }

  TruthMeter.Simulator = Simulator;
})(window);
