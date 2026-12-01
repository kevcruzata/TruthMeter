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

  function formatElapsedTenths(ms) {
    var safeMs = Math.max(0, Math.round(ms));
    var totalTenths = Math.floor(safeMs / 100);
    var tenths = totalTenths % 10;
    var totalSec = Math.floor(totalTenths / 10);
    var sec = totalSec % 60;
    var min = Math.floor(totalSec / 60);
    return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0') + '.' + tenths;
  }

  function drawQuestionMarkers(ctx, markers, points, getX, padLeft, plotW, padTop, plotH) {
    if (!markers || markers.length === 0 || !points || points.length === 0) {
      return;
    }

    var timed = [];
    for (var i = 0; i < points.length; i++) {
      if (typeof points[i].elapsedMs === 'number' && Number.isFinite(points[i].elapsedMs)) {
        timed.push({ idx: i, t: points[i].elapsedMs });
      }
    }
    if (timed.length === 0) {
      return;
    }

    var minT = timed[0].t;
    var maxT = timed[timed.length - 1].t;

    ctx.save();
    ctx.font = '600 10px Inter, ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (var m = 0; m < markers.length; m++) {
      var marker = markers[m];
      if (typeof marker.elapsedMs !== 'number' || !Number.isFinite(marker.elapsedMs)) {
        continue;
      }
      if (marker.elapsedMs < minT - 250 || marker.elapsedMs > maxT + 1500) {
        continue;
      }

      var mx;
      if (timed.length === 1 || marker.elapsedMs <= minT) {
        mx = getX(timed[0].idx);
      } else if (marker.elapsedMs >= maxT) {
        mx = getX(timed[timed.length - 1].idx);
      } else {
        mx = getX(timed[timed.length - 1].idx);
        for (var s = 0; s < timed.length - 1; s++) {
          var a = timed[s];
          var b = timed[s + 1];
          if (marker.elapsedMs >= a.t && marker.elapsedMs <= b.t) {
            var span = b.t - a.t;
            var frac = span > 0 ? (marker.elapsedMs - a.t) / span : 0;
            var xA = getX(a.idx);
            var xB = getX(b.idx);
            mx = xA + frac * (xB - xA);
            break;
          }
        }
      }

      if (mx < padLeft || mx > padLeft + plotW) {
        continue;
      }

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(mx, padTop);
      ctx.lineTo(mx, padTop + plotH);
      ctx.stroke();

      ctx.setLineDash([]);
      var text = marker.label || marker.id || 'D';
      var textW = ctx.measureText(text).width;
      var pillW = textW + 10;
      var pillH = 16;
      var pillX = Math.max(padLeft + 2, Math.min(padLeft + plotW - pillW - 2, mx - pillW / 2));
      var pillY = padTop + 4;

      ctx.fillStyle = 'rgba(180, 83, 9, 0.92)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(pillX, pillY, pillW, pillH, 4);
      } else {
        ctx.rect(pillX, pillY, pillW, pillH);
      }
      ctx.fill();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.fillText(text, pillX + 5, pillY + pillH / 2);
    }

    ctx.restore();
  }

  /**
   * Real-time PPG Oscilloscope Canvas (slim emerald trace over pure-blur glass).
   */
  class PPGChart {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.options = options || {};
      this.maxSamples = this.options.maxSamples || 400;
      this.autoScale = this.options.autoScale !== false;
      this.paused = false;
      this.data = [];
      this.questionMarkers = [];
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
        status: sample.status,
        elapsedMs: typeof sample.elapsedMs === 'number' ? sample.elapsedMs : null
      });
      if (this.data.length > this.maxSamples) {
        this.data.shift();
      }
      if (!this.paused) {
        this.requestDraw();
      }
    }

    addQuestionMarker(marker) {
      if (!marker) return;
      this.questionMarkers.push(marker);
      if (this.questionMarkers.length > 60) {
        this.questionMarkers.shift();
      }
      if (!this.paused) {
        this.requestDraw();
      }
    }

    clear() {
      this.data = [];
      this.questionMarkers = [];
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

      var padLeft = 44;
      var padRight = 16;
      var padTop = 16;
      var padBottom = 24;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      ctx.clearRect(0, 0, w, h);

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

      // Slim hairline grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 0.75;
      ctx.font = '11px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = '#94a3b8';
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
        ctx.fillText(String(valLabel), padLeft - 8, y);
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
        ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.font = '13px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('In attesa del segnale PPG...', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      var n = this.data.length;
      var stepX = n > 1 ? plotW / (this.maxSamples - 1) : plotW;
      var startX = padLeft + plotW - (n - 1) * stepX;

      // Status bands (STATO 1 = Motion amber, STATO 2 = Calibration blue)
      for (var s = 0; s < n; s++) {
        var st = this.data[s].status;
        if (st === 1 || st === 2) {
          var bx = startX + s * stepX - stepX * 0.5;
          var bw = Math.max(2, stepX + 0.5);
          ctx.fillStyle = st === 1 ? 'rgba(245, 158, 11, 0.20)' : 'rgba(59, 130, 246, 0.18)';
          ctx.fillRect(Math.max(padLeft, bx), padTop, bw, plotH);
        }
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, plotW, plotH);
      ctx.clip();

      var coords = [];
      for (var k = 0; k < n; k++) {
        var px = startX + k * stepX;
        var norm = (this.data[k].adc - yMin) / (yMax - yMin || 1);
        var py = padTop + plotH - norm * plotH;
        coords.push({ x: px, y: py });
      }

      // Soft vertical gradient fill under PPG trace
      if (coords.length > 1) {
        var fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
        fillGrad.addColorStop(0, 'rgba(34, 197, 94, 0.20)');
        fillGrad.addColorStop(1, 'rgba(34, 197, 94, 0.0)');

        ctx.beginPath();
        ctx.moveTo(coords[0].x, padTop + plotH);
        for (var f = 0; f < coords.length; f++) {
          ctx.lineTo(coords[f].x, coords[f].y);
        }
        ctx.lineTo(coords[coords.length - 1].x, padTop + plotH);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();
      }

      // Slimmer PPG Curve
      ctx.beginPath();
      for (var p = 0; p < coords.length; p++) {
        if (p === 0) ctx.moveTo(coords[p].x, coords[p].y);
        else ctx.lineTo(coords[p].x, coords[p].y);
      }
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.35;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(52, 211, 153, 0.35)';
      ctx.shadowBlur = 4;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Refined current-point halo dot
      var lastPt = coords[coords.length - 1];
      var lastSample = this.data[n - 1];
      var dotColor = lastSample.status === 1 ? '#fbbf24' : '#6ee7b7';

      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = lastSample.status === 1 ? 'rgba(251, 191, 36, 0.26)' : 'rgba(52, 211, 153, 0.24)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      drawQuestionMarkers(
        ctx,
        this.questionMarkers,
        this.data,
        function (idx) {
          return startX + idx * stepX;
        },
        padLeft,
        plotW,
        padTop,
        plotH
      );

      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(n + ' / ' + this.maxSamples + ' campioni', padLeft, padTop + plotH + 6);

      ctx.textAlign = 'right';
      ctx.fillText('ADC: ' + lastSample.adc, padLeft + plotW, padTop + plotH + 6);
    }
  }

  /**
   * Static Replay Chart for SPI Flash Dump records (F,ADC,BPM,TEMP,STATO).
   */
  class FlashChart {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.options = options || {};
      this.sampleIntervalMs = this.options.sampleIntervalMs || 20;
      this.records = [];
      this._detachResize = attachResizeHandler(canvas, () => {
        this.draw();
      });
      this.draw();
    }

    setSampleIntervalMs(ms) {
      var val = Number(ms);
      this.sampleIntervalMs = Number.isFinite(val) && val > 0 ? val : 20;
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
      var padRight = 14;
      var padTop = 14;
      var padBottom = 20;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 0.75;
      ctx.font = '10px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = '#94a3b8';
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
        ctx.fillText(String(lbl), padLeft - 8, y);
      }

      if (this.records.length === 0) {
        ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.font = '12px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Nessun tracciato salvato caricato', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      var n = this.records.length;
      var colW = Math.max(1, plotW / n);
      for (var i = 0; i < n; i++) {
        var st = this.records[i].status;
        if (st === 1 || st === 2) {
          var sx = padLeft + (i / n) * plotW;
          ctx.fillStyle = st === 1 ? 'rgba(245, 158, 11, 0.20)' : 'rgba(59, 130, 246, 0.18)';
          ctx.fillRect(sx, padTop, Math.max(1.5, colW), plotH);
        }
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, plotW, plotH);
      ctx.clip();

      if (n <= plotW) {
        var fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
        fillGrad.addColorStop(0, 'rgba(59, 130, 246, 0.24)');
        fillGrad.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

        ctx.beginPath();
        ctx.moveTo(padLeft, padTop + plotH);
        for (var j = 0; j < n; j++) {
          var x = padLeft + (n > 1 ? (j / (n - 1)) * plotW : 0);
          var yVal = padTop + plotH - (this.records[j].adc / 1023) * plotH;
          ctx.lineTo(x, yVal);
        }
        ctx.lineTo(padLeft + plotW, padTop + plotH);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();

        ctx.beginPath();
        for (var k = 0; k < n; k++) {
          var x2 = padLeft + (n > 1 ? (k / (n - 1)) * plotW : 0);
          var y2 = padTop + plotH - (this.records[k].adc / 1023) * plotH;
          if (k === 0) ctx.moveTo(x2, y2);
          else ctx.lineTo(x2, y2);
        }
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      } else {
        ctx.beginPath();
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
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('00:00.0 (#1)', padLeft, padTop + plotH + 5);
      ctx.textAlign = 'right';
      ctx.fillText(formatElapsedTenths((n - 1) * this.sampleIntervalMs) + ' (#' + n + ')', padLeft + plotW, padTop + plotH + 5);
    }
  }

  /**
   * Dual-Axis Trend Chart for BPM & Temperature + High-Contrast Baseline reference lines.
   */
  class TrendChart {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.options = options || {};
      this.maxPoints = this.options.maxPoints || 240;
      this.points = [];
      this.baselineBpm = null;
      this.baselineTemp = null;
      this.lieBpmThreshold = 10;
      this.lieTempThreshold = 0.3;
      this.showBaseline = true;
      this.questionMarkers = [];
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

    setShowBaseline(visible) {
      this.showBaseline = Boolean(visible);
      this.requestDraw();
    }

    setLieThreshold(deltaBpm) {
      var val = Number(deltaBpm);
      this.lieBpmThreshold = Number.isFinite(val) && val > 0 ? val : 10;
      this.requestDraw();
    }

    setLieTempThreshold(deltaTemp) {
      var val = Number(deltaTemp);
      this.lieTempThreshold = Number.isFinite(val) && val > 0 ? val : 0.3;
      this.requestDraw();
    }

    push(bpm, temp, elapsedMs) {
      this.points.push({
        bpm: bpm,
        temp: temp,
        elapsedMs: typeof elapsedMs === 'number' ? elapsedMs : null
      });
      if (this.points.length > this.maxPoints) {
        this.points.shift();
      }
      this.requestDraw();
    }

    addQuestionMarker(marker) {
      if (!marker) return;
      this.questionMarkers.push(marker);
      if (this.questionMarkers.length > 60) {
        this.questionMarkers.shift();
      }
      this.requestDraw();
    }

    clear() {
      this.points = [];
      this.questionMarkers = [];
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
      var padRight = 46;
      var padTop = 16;
      var padBottom = 24;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      ctx.clearRect(0, 0, w, h);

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
          if (this.showBaseline) {
            bMax = Math.max(bMax, this.baselineBpm + this.lieBpmThreshold + 4);
          }
        }
        if (this.baselineTemp !== null) {
          tMin = Math.min(tMin, this.baselineTemp);
          tMax = Math.max(tMax, this.baselineTemp);
          if (this.showBaseline) {
            tMin = Math.min(tMin, this.baselineTemp - this.lieTempThreshold - 0.3);
          }
        }
        bpmMin = Math.max(30, Math.floor(bMin - 10));
        bpmMax = Math.min(220, Math.ceil(bMax + 10));
        if (bpmMax - bpmMin < 20) bpmMax = bpmMin + 20;

        tempMin = Math.floor((tMin - 1.5) * 2) / 2;
        tempMax = Math.ceil((tMax + 1.5) * 2) / 2;
        if (tempMax - tempMin < 3) tempMax = tempMin + 3;
      }

      // Slim grid & dual axis labels
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 0.75;
      ctx.font = '11px Inter, ui-monospace, SFMono-Regular, monospace';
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

        ctx.fillStyle = '#f87171';
        ctx.textAlign = 'right';
        ctx.fillText(String(bpmLbl), padLeft - 8, y);

        ctx.fillStyle = '#60a5fa';
        ctx.textAlign = 'left';
        ctx.fillText(tempLbl + '°', padLeft + plotW + 8, y);
      }

      if (this.points.length === 0) {
        ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.font = '13px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('In attesa di dati BPM e Temperatura...', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      var n = this.points.length;
      var stepX = n > 1 ? plotW / (n - 1) : plotW;

      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, plotW, plotH);
      ctx.clip();

      // Slim Redder BPM curve
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var x = padLeft + i * stepX;
        var yBpm = padTop + plotH - ((this.points[i].bpm - bpmMin) / (bpmMax - bpmMin || 1)) * plotH;
        if (i === 0) ctx.moveTo(x, yBpm);
        else ctx.lineTo(x, yBpm);
      }
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Slim Bluer Temperature curve
      ctx.beginPath();
      for (var j = 0; j < n; j++) {
        var x2 = padLeft + j * stepX;
        var yTemp = padTop + plotH - ((this.points[j].temp - tempMin) / (tempMax - tempMin || 1)) * plotH;
        if (j === 0) ctx.moveTo(x2, yTemp);
        else ctx.lineTo(x2, yTemp);
      }
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // High-contrast dashed baseline reference lines drawn OVER the curves
      if (this.showBaseline) {
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 1.4;
        ctx.font = '600 10px Inter, ui-monospace, SFMono-Regular, monospace';

        if (this.baselineBpm !== null) {
          var bBaseY = padTop + plotH - ((this.baselineBpm - bpmMin) / (bpmMax - bpmMin || 1)) * plotH;
          if (bBaseY >= padTop && bBaseY <= padTop + plotH) {
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
            ctx.beginPath();
            ctx.moveTo(padLeft, bBaseY);
            ctx.lineTo(padLeft + plotW, bBaseY);
            ctx.stroke();

            ctx.fillStyle = '#fca5a5';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'bottom';
            ctx.fillText('Base ' + this.baselineBpm + ' BPM', padLeft + 6, Math.max(padTop + 12, bBaseY - 3));
          }

          var lieThreshBpm = this.baselineBpm + this.lieBpmThreshold;
          var lieThreshY = padTop + plotH - ((lieThreshBpm - bpmMin) / (bpmMax - bpmMin || 1)) * plotH;
          if (lieThreshY >= padTop && lieThreshY <= padTop + plotH) {
            ctx.setLineDash([2, 4]);
            ctx.lineWidth = 1.3;
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
            ctx.beginPath();
            ctx.moveTo(padLeft, lieThreshY);
            ctx.lineTo(padLeft + plotW, lieThreshY);
            ctx.stroke();

            ctx.fillStyle = '#f87171';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'bottom';
            ctx.fillText('Soglia Bugia ' + lieThreshBpm + ' BPM', padLeft + 6, Math.max(padTop + 12, lieThreshY - 3));
            ctx.setLineDash([6, 4]);
            ctx.lineWidth = 1.4;
          }
        }

        if (this.baselineTemp !== null) {
          var tBaseY = padTop + plotH - ((this.baselineTemp - tempMin) / (tempMax - tempMin || 1)) * plotH;
          if (tBaseY >= padTop && tBaseY <= padTop + plotH) {
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.85)';
            ctx.beginPath();
            ctx.moveTo(padLeft, tBaseY);
            ctx.lineTo(padLeft + plotW, tBaseY);
            ctx.stroke();

            ctx.fillStyle = '#93c5fd';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillText('Base ' + this.baselineTemp.toFixed(1) + '°C', padLeft + plotW - 6, Math.min(padTop + plotH - 12, tBaseY + 3));
          }

          var lieThreshTemp = this.baselineTemp - this.lieTempThreshold;
          var lieTempY = padTop + plotH - ((lieThreshTemp - tempMin) / (tempMax - tempMin || 1)) * plotH;
          if (lieTempY >= padTop && lieTempY <= padTop + plotH) {
            ctx.setLineDash([2, 4]);
            ctx.lineWidth = 1.3;
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.72)';
            ctx.beginPath();
            ctx.moveTo(padLeft, lieTempY);
            ctx.lineTo(padLeft + plotW, lieTempY);
            ctx.stroke();

            ctx.fillStyle = '#60a5fa';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillText('Soglia Temp ' + lieThreshTemp.toFixed(1) + '°C', padLeft + plotW - 6, Math.min(padTop + plotH - 12, lieTempY + 3));
            ctx.setLineDash([6, 4]);
            ctx.lineWidth = 1.4;
          }
        }
        ctx.setLineDash([]);
      }

      drawQuestionMarkers(
        ctx,
        this.questionMarkers,
        this.points,
        function (idx) {
          return padLeft + idx * stepX;
        },
        padLeft,
        plotW,
        padTop,
        plotH
      );

      ctx.restore();

      // Axis labels
      ctx.font = '11px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#f87171';
      ctx.textAlign = 'left';
      ctx.fillText('BPM', padLeft, padTop + plotH + 6);

      ctx.fillStyle = '#60a5fa';
      ctx.textAlign = 'right';
      ctx.fillText('Temp (°C)', padLeft + plotW, padTop + plotH + 6);
    }
  }

  TruthMeter.PPGChart = PPGChart;
  TruthMeter.TrendChart = TrendChart;
  TruthMeter.FlashChart = FlashChart;
})(window);
