(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  /**
   * Software simulator for the Digilent Basys MX3 PIC32MX370F512L UART4 telemetry.
   * Emits exact protocol strings into the same UARTParser pipeline used by Web Serial.
   */
  class Simulator {
    constructor(options) {
      this.options = options || {};
      this.active = false;
      this.streaming = false;
      this.scenario = 'normal'; // 'normal' | 'mild_stress' | 'stress_lie' | 'cold_temp' | 'low_bpm' | 'motion' | 'calibration'
      this.status = 3; // 0=OK, 1=Motion, 2=Calibration, 3=Idle
      this.tickMs = 20; // 50 Hz sampling
      this.timerId = null;
      this.calibrationTimerId = null;
      this.dumpTimerId = null;

      this.phase = 0;
      this.tSec = 0;
      this._beatAmp = 1.0;
      this._noiseState = 0;
      this.currentBpm = 72;
      this.currentTemp = 32.4;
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
      this.status = 3;
      this.scenario = 'normal';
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
      this.status = 3;
      this.phase = 0;
      this.tSec = 0;
      this._beatAmp = 1.0;
      this._noiseState = 0;
      this.currentBpm = 72;
      this.currentTemp = 32.4;
    }

    setScenario(name) {
      var allowed = ['normal', 'mild_stress', 'stress_lie', 'cold_temp', 'low_bpm', 'motion'];
      if (allowed.indexOf(name) === -1) {
        return;
      }
      this.scenario = name;
      if (name === 'motion') {
        this.status = 1;
      } else if (this.streaming) {
        this.status = 0;
      }
    }

    sendCommand(char) {
      if (!this.active) {
        return;
      }

      switch (char) {
        case 'S':
          if (this.calibrationTimerId) {
            clearTimeout(this.calibrationTimerId);
            this.calibrationTimerId = null;
          }
          if (this.scenario === 'calibration') {
            this.scenario = 'normal';
            if (typeof this.options.onScenarioAutoChange === 'function') {
              this.options.onScenarioAutoChange('normal');
            }
          }
          this.streaming = true;
          this.status = this.scenario === 'motion' ? 1 : 0;
          this._ensureTickLoop();
          break;

        case 'P':
          this.streaming = false;
          this._stopTickLoop();
          if (this.calibrationTimerId) {
            clearTimeout(this.calibrationTimerId);
            this.calibrationTimerId = null;
          }
          if (this.scenario === 'calibration') {
            this.scenario = 'normal';
            if (typeof this.options.onScenarioAutoChange === 'function') {
              this.options.onScenarioAutoChange('normal');
            }
          }
          this.status = 3;
          this._emit(
            this._formatLiveLine(512, Math.round(this.currentBpm), this.currentTemp, 3)
          );
          break;

        case 'R':
          this.streaming = true;
          this.scenario = 'calibration';
          this.status = 2;
          this.currentBpm = 72;
          this.currentTemp = 32.4;
          this._ensureTickLoop();
          if (this.calibrationTimerId) {
            clearTimeout(this.calibrationTimerId);
          }
          this.calibrationTimerId = setTimeout(() => {
            this.calibrationTimerId = null;
            if (this.active && this.streaming && this.scenario === 'calibration') {
              this.streaming = false;
              this._stopTickLoop();
              this.scenario = 'normal';
              this.status = 3;
              this._emit(
                this._formatLiveLine(512, Math.round(this.currentBpm), this.currentTemp, 3)
              );
              if (typeof this.options.onScenarioAutoChange === 'function') {
                this.options.onScenarioAutoChange('normal');
              }
            }
          }, 10000);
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
        this._tick();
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
      if (this.calibrationTimerId !== null) {
        clearTimeout(this.calibrationTimerId);
        this.calibrationTimerId = null;
      }
      if (this.dumpTimerId !== null) {
        clearTimeout(this.dumpTimerId);
        this.dumpTimerId = null;
      }
    }

    _tick() {
      if (!this.active || !this.streaming) {
        return;
      }

      var dt = this.tickMs / 1000;
      this.tSec += dt;

      var targetBpm = 72;
      var targetTemp = 32.4;
      var nextStatus = 0;

      if (this.scenario === 'normal') {
        targetBpm = 72 + Math.sin(this.tSec * 0.35) * 1.5;
        targetTemp = 32.4 + Math.sin(this.tSec * 0.15) * 0.04;
        nextStatus = 0;
      } else if (this.scenario === 'mild_stress') {
        targetBpm = 79 + Math.sin(this.tSec * 0.55) * 1.5; // +7 BPM (lieve attivazione)
        targetTemp = 32.2 + Math.sin(this.tSec * 0.15) * 0.03; // -0.2 °C
        nextStatus = 0;
      } else if (this.scenario === 'stress_lie') {
        targetBpm = 83 + Math.sin(this.tSec * 0.65) * 0.8; // +11 BPM entro 3–5 s rispetto alla baseline (72)
        targetTemp = 32.05; // -0.35 °C calo graduale rispetto alla baseline (32.4)
        nextStatus = 0;
      } else if (this.scenario === 'cold_temp') {
        targetBpm = 73 + Math.sin(this.tSec * 0.35) * 1.0; // +1 BPM
        targetTemp = 31.9 + Math.sin(this.tSec * 0.15) * 0.03; // -0.5 °C calo termico isolato
        nextStatus = 0;
      } else if (this.scenario === 'low_bpm') {
        targetBpm = 62 + Math.sin(this.tSec * 0.25) * 1.5; // -10 BPM rilassamento profondo
        targetTemp = 32.7 + Math.sin(this.tSec * 0.15) * 0.04; // +0.3 °C vasodilatazione
        nextStatus = 0;
      } else if (this.scenario === 'motion') {
        targetBpm = 84 + Math.sin(this.tSec * 1.3) * 6;
        targetTemp = 32.3;
        nextStatus = 1;
      } else if (this.scenario === 'calibration') {
        targetBpm = 72;
        targetTemp = 32.4;
        nextStatus = 2;
      }

      var alphaBpm = this.scenario === 'stress_lie' ? 0.014 : 0.04;
      var alphaTemp = this.scenario === 'stress_lie' ? 0.012 : 0.025;
      this.currentBpm += (targetBpm - this.currentBpm) * alphaBpm;
      this.currentTemp += (targetTemp - this.currentTemp) * alphaTemp;
      this.status = nextStatus;

      // Advance cardiac phase in radians [0..2PI] with natural beat-to-beat amplitude variation
      var freqHz = Math.max(0.6, this.currentBpm / 60);
      var nextPhase = this.phase + dt * freqHz * Math.PI * 2;
      if (nextPhase >= Math.PI * 2) {
        this._beatAmp = 0.94 + Math.random() * 0.12;
      }
      this.phase = nextPhase % (Math.PI * 2);

      var adc = this._synthesizePPG(this.phase, this.status, this.tSec, this.scenario);
      var bpmInt = Math.round(this.currentBpm);
      var tempFixed = Number(this.currentTemp.toFixed(1));

      // Keep rolling simulated SPI Flash history (max 1200 records)
      if (this.flashBuffer.length < 1200) {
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
      else if (scenario === 'low_bpm') perfusion = 1.12;

      var pulseWave = (systolic + notchDip + diastolic) * perfusion * (this._beatAmp || 1.0);

      // Slow respiratory sinus baseline modulation (~0.24 Hz) + vasomotor drift
      var respWave = Math.sin(tSec * 1.5) * 14 + Math.sin(tSec * 0.38) * 8;

      // Smoothed optical ADC micro-noise
      this._noiseState = (this._noiseState || 0) * 0.65 + (Math.random() - 0.5) * 9;

      var val = 430 + pulseWave + respWave + this._noiseState;
      if (status === 1) {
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
        var st = 0;
        var bpm = 73;
        var temp = 32.5;
        if (i < 35) {
          st = 2; // Initial calibration segment
        } else if (i >= 90 && i < 115) {
          st = 1; // Motion artifact segment
          bpm = 85;
        } else if (i >= 115) {
          bpm = 98;
          temp = 31.4;
        }
        phase = (phase + 0.02 * (bpm / 60) * Math.PI * 2) % (Math.PI * 2);
        var adc = this._synthesizePPG(phase, st, t);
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
          chunk += 'F,' + rec.adc + ',' + rec.bpm + ',' + rec.temp.toFixed(1) + ',' + rec.status + '\n';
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
