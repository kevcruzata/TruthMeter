(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  function attachResizeHandler(canvas, onResize) {
    var parent = canvas.parentElement || canvas;
    if (typeof global.ResizeObserver === 'function') {
      var ro = new global.ResizeObserver(function () {
        onResize();
      });
      ro.observe(parent);
      return function () {
        ro.disconnect();
      };
    }
    var handler = function () {
      onResize();
    };
    global.addEventListener('resize', handler);
    return function () {
      global.removeEventListener('resize', handler);
    };
  }

  function syncCanvasDpr(canvas) {
    var rect = canvas.getBoundingClientRect();
    var dpr = global.devicePixelRatio || 1;
    var width = Math.max(100, Math.floor(rect.width));
    var height = Math.max(80, Math.floor(rect.height));

    var targetW = Math.floor(width * dpr);
    var targetH = Math.floor(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: width, height: height };
  }

  /**
   * Real-time PPG Oscilloscope Canvas (ADC 0..1023 + STATO background bands).
   */
  class PPGChart {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.options = options || {};
      this.maxSamples = this.options.maxSamples || 400;
      this.autoScale = this.options.autoScale !== false;
      this.paused = false;
      this.data = [];
      this._dirty = true;
      this._rafId = null;

      this._detachResize = attachResizeHandler(canvas, () => {
        this.requestDraw();
      });
      this.requestDraw();
    }

    setMaxSamples(count) {
      this.maxSamples = Math.max(50, Number(count) || 400);
      if (this.data.length > this.maxSamples) {
        this.data = this.data.slice(this.data.length - this.maxSamples);
      }
      this.requestDraw();
    }

    setAutoScale(enabled) {
      this.autoScale = Boolean(enabled);
      this.requestDraw();
    }

    setPaused(paused) {
      this.paused = Boolean(paused);
      if (!this.paused) {
        this.requestDraw();
      }
    }

    push(sample) {
      this.data.push({
        adc: sample.adc,
        status: sample.status
      });
      if (this.data.length > this.maxSamples) {
        this.data.shift();
      }
      if (!this.paused) {
        this.requestDraw();
      }
    }

    clear() {
      this.data = [];
      this.requestDraw();
    }

    requestDraw() {
      this._dirty = true;
      if (this._rafId === null) {
        this._rafId = global.requestAnimationFrame(() => {
          this._rafId = null;
          if (this._dirty) {
            this._dirty = false;
            this.draw();
          }
        });
      }
    }

    draw() {
      var view = syncCanvasDpr(this.canvas);
      var ctx = view.ctx;
      var w = view.width;
      var h = view.height;

      var padLeft = 46;
      var padRight = 14;
      var padTop = 14;
      var padBottom = 22;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      // Background
      ctx.fillStyle = '#090e17';
      ctx.fillRect(0, 0, w, h);

      // Compute Y range
      var yMin = 0;
      var yMax = 1023;
      if (this.autoScale && this.data.length > 2) {
        var minVal = Infinity;
        var maxVal = -Infinity;
        for (var i = 0; i < this.data.length; i++) {
          var v = this.data[i].adc;
          if (v < minVal) minVal = v;
          if (v > maxVal) maxVal = v;
        }
        var span = Math.max(40, maxVal - minVal);
        var margin = Math.max(12, Math.round(span * 0.18));
        yMin = Math.max(0, Math.floor(minVal - margin));
        yMax = Math.min(1023, Math.ceil(maxVal + margin));
        if (yMax - yMin < 20) {
          yMax = Math.min(1023, yMin + 20);
        }
      }

      // Grid lines
      ctx.strokeStyle = 'rgba(49, 71, 104, 0.38)';
      ctx.lineWidth = 1;
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      var yTicks = 4;
      for (var t = 0; t <= yTicks; t++) {
        var ratio = t / yTicks;
        var y = padTop + plotH * ratio;
        var valLabel = Math.round(yMax - ratio * (yMax - yMin));
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
        ctx.fillText(String(valLabel), padLeft - 6, y);
      }

      var xCols = 8;
      for (var c = 0; c <= xCols; c++) {
        var x = padLeft + (plotW * c) / xCols;
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
      }

      if (this.data.length === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('In attesa di campioni PPG dal sensore B29...', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      var n = this.data.length;
      var stepX = n > 1 ? plotW / (this.maxSamples - 1) : plotW;
      var startX = padLeft + plotW - (n - 1) * stepX;

      // Status shading bands (STATO 1 = Motion amber, STATO 2 = Calibration cyan)
      for (var s = 0; s < n; s++) {
        var st = this.data[s].status;
        if (st === 1 || st === 2) {
          var bx = startX + s * stepX - stepX * 0.5;
          var bw = Math.max(2, stepX + 0.5);
          ctx.fillStyle = st === 1 ? 'rgba(245, 158, 11, 0.16)' : 'rgba(56, 189, 248, 0.13)';
          ctx.fillRect(Math.max(padLeft, bx), padTop, bw, plotH);
        }
      }

      // PPG Waveform Path
      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, plotW, plotH);
      ctx.clip();

      ctx.beginPath();
      var lastX = startX;
      var lastY = padTop + plotH / 2;

      for (var k = 0; k < n; k++) {
        var px = startX + k * stepX;
        var norm = (this.data[k].adc - yMin) / (yMax - yMin || 1);
        var py = padTop + plotH - norm * plotH;
        if (k === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
        lastX = px;
        lastY = py;
      }

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Current sample dot
      var lastSample = this.data[n - 1];
      ctx.beginPath();
      ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
      ctx.fillStyle = lastSample.status === 1 ? '#f59e0b' : '#34d399';
      ctx.fill();
      ctx.restore();

      // Bottom axis caption
      ctx.fillStyle = '#64748b';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Finestra: ' + n + ' / ' + this.maxSamples + ' campioni', padLeft, padTop + plotH + 5);

      ctx.textAlign = 'right';
      ctx.fillText('ADC: ' + lastSample.adc, padLeft + plotW, padTop + plotH + 5);
    }
  }

  /**
   * Secondary Dual-Axis Trend Chart for BPM & Temperature + Baseline reference lines.
   */
  class TrendChart {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.options = options || {};
      this.maxPoints = this.options.maxPoints || 240;
      this.points = [];
      this.baselineBpm = null;
      this.baselineTemp = null;
      this._dirty = true;
      this._rafId = null;

      this._detachResize = attachResizeHandler(canvas, () => {
        this.requestDraw();
      });
      this.requestDraw();
    }

    setBaseline(bpm, temp) {
      this.baselineBpm = Number.isFinite(bpm) ? bpm : null;
      this.baselineTemp = Number.isFinite(temp) ? temp : null;
      this.requestDraw();
    }

    push(bpm, temp) {
      this.points.push({ bpm: bpm, temp: temp });
      if (this.points.length > this.maxPoints) {
        this.points.shift();
      }
      this.requestDraw();
    }

    clear() {
      this.points = [];
      this.requestDraw();
    }

    requestDraw() {
      this._dirty = true;
      if (this._rafId === null) {
        this._rafId = global.requestAnimationFrame(() => {
          this._rafId = null;
          if (this._dirty) {
            this._dirty = false;
            this.draw();
          }
        });
      }
    }

    draw() {
      var view = syncCanvasDpr(this.canvas);
      var ctx = view.ctx;
      var w = view.width;
      var h = view.height;

      var padLeft = 40;
      var padRight = 44;
      var padTop = 16;
      var padBottom = 22;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      ctx.fillStyle = '#090e17';
      ctx.fillRect(0, 0, w, h);

      // Compute ranges
      var bpmMin = 40;
      var bpmMax = 140;
      var tempMin = 24;
      var tempMax = 38;

      if (this.points.length > 0) {
        var bMin = Infinity;
        var bMax = -Infinity;
        var tMin = Infinity;
        var tMax = -Infinity;
        for (var i = 0; i < this.points.length; i++) {
          var pt = this.points[i];
          if (pt.bpm < bMin) bMin = pt.bpm;
          if (pt.bpm > bMax) bMax = pt.bpm;
          if (pt.temp < tMin) tMin = pt.temp;
          if (pt.temp > tMax) tMax = pt.temp;
        }
        if (this.baselineBpm !== null) {
          bMin = Math.min(bMin, this.baselineBpm);
          bMax = Math.max(bMax, this.baselineBpm);
        }
        if (this.baselineTemp !== null) {
          tMin = Math.min(tMin, this.baselineTemp);
          tMax = Math.max(tMax, this.baselineTemp);
        }
        bpmMin = Math.max(30, Math.floor(bMin - 10));
        bpmMax = Math.min(220, Math.ceil(bMax + 10));
        if (bpmMax - bpmMin < 20) bpmMax = bpmMin + 20;

        tempMin = Math.floor((tMin - 1.5) * 2) / 2;
        tempMax = Math.ceil((tMax + 1.5) * 2) / 2;
        if (tempMax - tempMin < 3) tempMax = tempMin + 3;
      }

      // Grid & dual axis labels
      ctx.strokeStyle = 'rgba(49, 71, 104, 0.35)';
      ctx.lineWidth = 1;
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textBaseline = 'middle';

      for (var r = 0; r <= 4; r++) {
        var ratio = r / 4;
        var y = padTop + plotH * ratio;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();

        var bpmLbl = Math.round(bpmMax - ratio * (bpmMax - bpmMin));
        var tempLbl = (tempMax - ratio * (tempMax - tempMin)).toFixed(1);

        ctx.fillStyle = '#fca5a5';
        ctx.textAlign = 'right';
        ctx.fillText(String(bpmLbl), padLeft - 6, y);

        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'left';
        ctx.fillText(tempLbl + '°', padLeft + plotW + 6, y);
      }

      if (this.points.length === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Trend BPM e Temperatura', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      // Baseline dashed lines
      ctx.save();
      ctx.setLineDash([4, 4]);
      if (this.baselineBpm !== null) {
        var bBaseY = padTop + plotH - ((this.baselineBpm - bpmMin) / (bpmMax - bpmMin || 1)) * plotH;
        if (bBaseY >= padTop && bBaseY <= padTop + plotH) {
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
          ctx.beginPath();
          ctx.moveTo(padLeft, bBaseY);
          ctx.lineTo(padLeft + plotW, bBaseY);
          ctx.stroke();
        }
      }
      if (this.baselineTemp !== null) {
        var tBaseY = padTop + plotH - ((this.baselineTemp - tempMin) / (tempMax - tempMin || 1)) * plotH;
        if (tBaseY >= padTop && tBaseY <= padTop + plotH) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.beginPath();
          ctx.moveTo(padLeft, tBaseY);
          ctx.lineTo(padLeft + plotW, tBaseY);
          ctx.stroke();
        }
      }
      ctx.restore();

      var n = this.points.length;
      var stepX = n > 1 ? plotW / (n - 1) : plotW;

      // BPM polyline
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var x = padLeft + i * stepX;
        var yBpm = padTop + plotH - ((this.points[i].bpm - bpmMin) / (bpmMax - bpmMin || 1)) * plotH;
        if (i === 0) ctx.moveTo(x, yBpm);
        else ctx.lineTo(x, yBpm);
      }
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Temp polyline
      ctx.beginPath();
      for (var j = 0; j < n; j++) {
        var x2 = padLeft + j * stepX;
        var yTemp = padTop + plotH - ((this.points[j].temp - tempMin) / (tempMax - tempMin || 1)) * plotH;
        if (j === 0) ctx.moveTo(x2, yTemp);
        else ctx.lineTo(x2, yTemp);
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Axis titles
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#fca5a5';
      ctx.textAlign = 'left';
      ctx.fillText('BPM', padLeft, padTop + plotH + 5);

      ctx.fillStyle = '#7dd3fc';
      ctx.textAlign = 'right';
      ctx.fillText('Temp (°C)', padLeft + plotW, padTop + plotH + 5);
    }
  }

  /**
   * Static Replay Chart for SPI Flash Dump records (F,ADC,BPM,TEMP,STATO).
   */
  class FlashChart {
    constructor(canvas) {
      this.canvas = canvas;
      this.records = [];
      this._detachResize = attachResizeHandler(canvas, () => {
        this.draw();
      });
      this.draw();
    }

    setRecords(records) {
      this.records = Array.isArray(records) ? records : [];
      this.draw();
    }

    clear() {
      this.records = [];
      this.draw();
    }

    draw() {
      var view = syncCanvasDpr(this.canvas);
      var ctx = view.ctx;
      var w = view.width;
      var h = view.height;

      var padLeft = 42;
      var padRight = 12;
      var padTop = 12;
      var padBottom = 18;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      ctx.fillStyle = '#090e17';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(49, 71, 104, 0.35)';
      ctx.lineWidth = 1;
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      for (var t = 0; t <= 2; t++) {
        var ratio = t / 2;
        var y = padTop + plotH * ratio;
        var lbl = Math.round(1023 - ratio * 1023);
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
        ctx.fillText(String(lbl), padLeft - 6, y);
      }

      if (this.records.length === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Nessun tracciato Flash caricato', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      var n = this.records.length;
      // Status shading
      var colW = Math.max(1, plotW / n);
      for (var i = 0; i < n; i++) {
        var st = this.records[i].status;
        if (st === 1 || st === 2) {
          var sx = padLeft + (i / n) * plotW;
          ctx.fillStyle = st === 1 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(56, 189, 248, 0.16)';
          ctx.fillRect(sx, padTop, Math.max(1.5, colW), plotH);
        }
      }

      // Draw waveform (downsample using min/max envelope per pixel when n > plotW)
      ctx.beginPath();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;

      if (n <= plotW) {
        for (var j = 0; j < n; j++) {
          var x = padLeft + (n > 1 ? (j / (n - 1)) * plotW : 0);
          var yVal = padTop + plotH - (this.records[j].adc / 1023) * plotH;
          if (j === 0) ctx.moveTo(x, yVal);
          else ctx.lineTo(x, yVal);
        }
      } else {
        var buckets = Math.floor(plotW);
        for (var b = 0; b < buckets; b++) {
          var startIdx = Math.floor((b / buckets) * n);
          var endIdx = Math.min(n, Math.floor(((b + 1) / buckets) * n));
          var minV = 1023;
          var maxV = 0;
          for (var idx = startIdx; idx < endIdx; idx++) {
            var val = this.records[idx].adc;
            if (val < minV) minV = val;
            if (val > maxV) maxV = val;
          }
          var bx = padLeft + b;
          var yTop = padTop + plotH - (maxV / 1023) * plotH;
          var yBot = padTop + plotH - (minV / 1023) * plotH;
          ctx.moveTo(bx, yTop);
          ctx.lineTo(bx, Math.max(yTop + 1, yBot));
        }
      }
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Campione #1', padLeft, padTop + plotH + 4);
      ctx.textAlign = 'right';
      ctx.fillText('Campione #' + n, padLeft + plotW, padTop + plotH + 4);
    }
  }

  TruthMeter.PPGChart = PPGChart;
  TruthMeter.TrendChart = TrendChart;
  TruthMeter.FlashChart = FlashChart;
})(window);
