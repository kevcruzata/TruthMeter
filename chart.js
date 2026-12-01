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
   * Real-time PPG Oscilloscope Canvas styled for Liquid Glass (transparent background).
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

      var padLeft = 44;
      var padRight = 16;
      var padTop = 16;
      var padBottom = 24;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      // Transparent background so Liquid Glass backdrop shines through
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

      // Hairline Grid
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.lineWidth = 1;
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#475569';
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
        ctx.fillStyle = '#64748b';
        ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('In attesa del segnale PPG...', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      var n = this.data.length;
      var stepX = n > 1 ? plotW / (this.maxSamples - 1) : plotW;
      var startX = padLeft + plotW - (n - 1) * stepX;

      // Soft translucent status bands (STATO 1 = Motion amber, STATO 2 = Calibration sky)
      for (var s = 0; s < n; s++) {
        var st = this.data[s].status;
        if (st === 1 || st === 2) {
          var bx = startX + s * stepX - stepX * 0.5;
          var bw = Math.max(2, stepX + 0.5);
          ctx.fillStyle = st === 1 ? 'rgba(245, 158, 11, 0.16)' : 'rgba(14, 165, 233, 0.14)';
          ctx.fillRect(Math.max(padLeft, bx), padTop, bw, plotH);
        }
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, plotW, plotH);
      ctx.clip();

      // Build coordinates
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
        fillGrad.addColorStop(0, 'rgba(13, 148, 136, 0.24)');
        fillGrad.addColorStop(1, 'rgba(13, 148, 136, 0.0)');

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

      // Vibrant Teal PPG Curve
      ctx.beginPath();
      for (var p = 0; p < coords.length; p++) {
        if (p === 0) ctx.moveTo(coords[p].x, coords[p].y);
        else ctx.lineTo(coords[p].x, coords[p].y);
      }
      ctx.strokeStyle = '#0d9488';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      // Luminous current-point halo dot
      var lastPt = coords[coords.length - 1];
      var lastSample = this.data[n - 1];
      var dotColor = lastSample.status === 1 ? '#d97706' : '#0d9488';

      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = lastSample.status === 1 ? 'rgba(245, 158, 11, 0.25)' : 'rgba(13, 148, 136, 0.24)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      ctx.restore();

      // Subtle footer labels
      ctx.fillStyle = '#64748b';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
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
      var padRight = 14;
      var padTop = 14;
      var padBottom = 20;
      var plotW = Math.max(20, w - padLeft - padRight);
      var plotH = Math.max(20, h - padTop - padBottom);

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.lineWidth = 1;
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#475569';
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
        ctx.fillStyle = '#64748b';
        ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Nessun tracciato Flash caricato', padLeft + plotW / 2, padTop + plotH / 2);
        return;
      }

      var n = this.records.length;
      var colW = Math.max(1, plotW / n);
      for (var i = 0; i < n; i++) {
        var st = this.records[i].status;
        if (st === 1 || st === 2) {
          var sx = padLeft + (i / n) * plotW;
          ctx.fillStyle = st === 1 ? 'rgba(245, 158, 11, 0.18)' : 'rgba(14, 165, 233, 0.15)';
          ctx.fillRect(sx, padTop, Math.max(1.5, colW), plotH);
        }
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, plotW, plotH);
      ctx.clip();

      if (n <= plotW) {
        // Area fill
        var fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
        fillGrad.addColorStop(0, 'rgba(2, 132, 199, 0.22)');
        fillGrad.addColorStop(1, 'rgba(2, 132, 199, 0.0)');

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

        // Sky-blue curve
        ctx.beginPath();
        for (var k = 0; k < n; k++) {
          var x2 = padLeft + (n > 1 ? (k / (n - 1)) * plotW : 0);
          var y2 = padTop + plotH - (this.records[k].adc / 1023) * plotH;
          if (k === 0) ctx.moveTo(x2, y2);
          else ctx.lineTo(x2, y2);
        }
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        // Min/max envelope downsampling so peaks are preserved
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
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.restore();

      ctx.fillStyle = '#64748b';
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Campione #1', padLeft, padTop + plotH + 5);
      ctx.textAlign = 'right';
      ctx.fillText('Campione #' + n, padLeft + plotW, padTop + plotH + 5);
    }
  }

  TruthMeter.PPGChart = PPGChart;
  TruthMeter.FlashChart = FlashChart;
})(window);
