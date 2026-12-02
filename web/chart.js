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

  function drawInspectCallout(ctx, cfg) {
    var x = cfg.x;
    var padLeft = cfg.padLeft;
    var padTop = cfg.padTop;
    var plotW = cfg.plotW;
    var plotH = cfg.plotH;
    var dots = cfg.dots || [];
    var lines = cfg.lines || [];

    ctx.save();

    // Subtle soft glow + crisp vertical dashed crosshair line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 4;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Curve intersection dots
    for (var d = 0; d < dots.length; d++) {
      var dot = dots[d];
      ctx.beginPath();
      ctx.arc(x, dot.y, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, dot.y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = dot.color || '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }

    if (lines.length === 0) {
      ctx.restore();
      return;
    }

    // Measure callout box dimensions
    var padX = 10;
    var padY = 7;
    var lineH = 16;
    var maxLineW = 0;

    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      ctx.font = (ln.bold ? '600 ' : '500 ') + '11px Inter, ui-monospace, SFMono-Regular, monospace';
      var w = ctx.measureText(ln.text).width + (ln.dotColor ? 13 : 0);
      if (w > maxLineW) {
        maxLineW = w;
      }
    }

    var boxW = Math.ceil(maxLineW + padX * 2);
    var boxH = Math.ceil(lines.length * lineH + padY * 2 - 2);

    // Position right of crosshair if space permits, else flip left
    var boxX = x + 10;
    if (boxX + boxW > padLeft + plotW - 6) {
      boxX = x - boxW - 10;
    }
    boxX = Math.max(padLeft + 4, Math.min(padLeft + plotW - boxW - 4, boxX));

    var boxY = padTop + 8;
    boxY = Math.max(padTop + 4, Math.min(padTop + plotH - boxH - 4, boxY));

    ctx.fillStyle = 'rgba(6, 12, 10, 0.94)';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(boxX, boxY, boxW, boxH, 8);
    } else {
      ctx.rect(boxX, boxY, boxW, boxH);
    }
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (var j = 0; j < lines.length; j++) {
      var item = lines[j];
      var rowY = boxY + padY + j * lineH + (lineH - 2) / 2;
      var textX = boxX + padX;
      if (item.dotColor) {
        ctx.beginPath();
        ctx.arc(textX + 3.5, rowY, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = item.dotColor;
        ctx.fill();
        textX += 11;
      }
      ctx.font = (item.bold ? '600 ' : '500 ') + '11px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = item.color || '#f8fafc';
      ctx.fillText(item.text, textX, rowY);
    }

    ctx.restore();
  }

  function drawWaitingDotsText(ctx, baseText, centerX, centerY, step) {
    var dots = '.'.repeat(step % 4);
    var fullW = ctx.measureText(baseText + '...').width;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(baseText + dots, centerX - fullW / 2, centerY);
  }

  function attachChartScroll(chart, canvas, scrollbarEl, liveBtnEl) {
    function syncUI() {
      var maxScroll = chart.getMaxScroll();
      if (chart.scrollOffset > maxScroll) {
        chart.scrollOffset = maxScroll;
      }
      if (chart.scrollOffset < 0) {
        chart.scrollOffset = 0;
      }
      if (scrollbarEl) {
        scrollbarEl.min = '0';
        scrollbarEl.max = String(maxScroll);
        scrollbarEl.value = String(maxScroll - chart.scrollOffset);
        scrollbarEl.disabled = maxScroll === 0;
      }
      if (liveBtnEl) {
        if (chart.scrollOffset > 0 && maxScroll > 0) {
          liveBtnEl.classList.add('is-visible');
          liveBtnEl.classList.remove('hidden');
          if (typeof liveBtnEl.setAttribute === 'function') {
            liveBtnEl.setAttribute('aria-hidden', 'false');
            liveBtnEl.setAttribute('tabindex', '0');
          }
        } else {
          liveBtnEl.classList.remove('is-visible');
          if (typeof liveBtnEl.setAttribute === 'function') {
            liveBtnEl.setAttribute('aria-hidden', 'true');
            liveBtnEl.setAttribute('tabindex', '-1');
          }
        }
      }
    }

    if (scrollbarEl && typeof scrollbarEl.addEventListener === 'function') {
      scrollbarEl.addEventListener('input', function () {
        var maxScroll = chart.getMaxScroll();
        var val = Number(this.value) || 0;
        chart.setScrollOffset(maxScroll - val);
      });
    }

    if (liveBtnEl && typeof liveBtnEl.addEventListener === 'function') {
      liveBtnEl.addEventListener('click', function () {
        chart.scrollToLive();
      });
    }

    if (canvas && typeof canvas.addEventListener === 'function') {
      var pointerDown = false;
      var canDrag = false;
      var moved = false;
      var downX = 0;
      var downY = 0;
      var lastX = 0;
      var dragCarry = 0;

      canvas.addEventListener(
        'wheel',
        function (e) {
          var maxScroll = chart.getMaxScroll();
          if (maxScroll <= 0) {
            return;
          }
          var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
          if (delta === 0) {
            return;
          }
          e.preventDefault();
          var rect = canvas.getBoundingClientRect();
          var plotW = Math.max(100, (rect && rect.width ? rect.width : 500) - 60);
          var winCount = chart.getWindowSize();
          var step = Math.max(1, Math.round((Math.abs(delta) / plotW) * winCount));
          // Positive deltaX / scroll-right reveals newer data (smaller offset); negative goes back into history
          if (delta < 0) {
            chart.setScrollOffset(chart.scrollOffset + step);
          } else {
            chart.setScrollOffset(chart.scrollOffset - step);
          }
        },
        { passive: false }
      );

      canvas.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) {
          return;
        }
        pointerDown = true;
        canDrag = chart.getMaxScroll() > 0;
        moved = false;
        downX = e.clientX;
        downY = e.clientY;
        lastX = e.clientX;
        dragCarry = 0;
        if (canDrag && typeof canvas.setPointerCapture === 'function') {
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch (_err) {
            // Ignore synthetic test events
          }
        }
      });

      canvas.addEventListener('pointermove', function (e) {
        if (!pointerDown) {
          return;
        }
        if (!moved && (Math.abs(e.clientX - downX) > 4 || Math.abs(e.clientY - downY) > 4)) {
          moved = true;
        }
        if (!canDrag || !moved) {
          return;
        }
        if (canvas.classList) canvas.classList.add('is-dragging');
        var dx = e.clientX - lastX;
        lastX = e.clientX;
        var rect = canvas.getBoundingClientRect();
        var plotW = Math.max(100, (rect && rect.width ? rect.width : 500) - 60);
        var pxPerSample = plotW / Math.max(2, chart.getWindowSize() - 1);
        dragCarry += dx / Math.max(0.25, pxPerSample);
        var whole = dragCarry > 0 ? Math.floor(dragCarry) : Math.ceil(dragCarry);
        if (whole !== 0) {
          dragCarry -= whole;
          // Dragging right pans back in history (scrollOffset increases)
          chart.setScrollOffset(chart.scrollOffset + whole);
        }
      });

      var endPointer = function (e, isCancel) {
        if (!pointerDown) return;
        var wasClick = !isCancel && !moved;
        pointerDown = false;
        canDrag = false;
        moved = false;
        if (canvas.classList) canvas.classList.remove('is-dragging');
        if (wasClick && typeof chart.inspectAtLocalPoint === 'function') {
          var rect = canvas.getBoundingClientRect();
          var localX = e.clientX - (rect && typeof rect.left === 'number' ? rect.left : 0);
          var localY = e.clientY - (rect && typeof rect.top === 'number' ? rect.top : 0);
          chart.inspectAtLocalPoint(localX, localY);
        }
      };

      canvas.addEventListener('pointerup', function (e) {
        endPointer(e, false);
      });
      canvas.addEventListener('pointercancel', function (e) {
        endPointer(e, true);
      });
      canvas.addEventListener('dblclick', function () {
        chart.scrollToLive();
        if (typeof chart.clearInspection === 'function') {
          chart.clearInspection();
        }
      });
    }

    syncUI();
    return syncUI;
  }

  /**
   * Real-time PPG Oscilloscope Canvas (emerald trace turning red over threshold + scrollable history).
   */
  class PPGChart {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.options = options || {};
      this.windowSamples = this.options.maxSamples || 800;
      this.maxSamples = this.windowSamples;
      this.maxHistory = this.options.maxHistory || 15000;
      this.autoScale = this.options.autoScale !== false;
      this.paused = false;
      this.data = [];
      this.questionMarkers = [];
      this.scrollOffset = 0;
      this.inspectIndex = null;
      this._lastPlot = null;
      this._waitDotStep = 0;
      this._waitTimerId = null;
      this._dirty = true;
      this._rafId = null;

      this._syncScrollUI = attachChartScroll(
        this,
        canvas,
        this.options.scrollbarEl || null,
        this.options.liveBtnEl || null
      );

      this._detachResize = attachResizeHandler(canvas, () => {
        this.requestDraw();
      });
      this.requestDraw();
    }

    getWindowSize() {
      return this.windowSamples;
    }

    getMaxScroll() {
      return Math.max(0, this.data.length - this.windowSamples);
    }

    setScrollOffset(offset) {
      var maxScroll = this.getMaxScroll();
      var next = Math.max(0, Math.min(maxScroll, Math.round(Number(offset) || 0)));
      if (next !== this.scrollOffset) {
        this.scrollOffset = next;
        this._syncScrollUI();
        this.requestDraw();
      }
    }

    scrollToLive() {
      this.setScrollOffset(0);
    }

    setMaxSamples(count) {
      this.windowSamples = Math.max(50, Number(count) || 800);
      this.maxSamples = this.windowSamples;
      this.scrollOffset = Math.min(this.scrollOffset, this.getMaxScroll());
      this._syncScrollUI();
      this.requestDraw();
    }

    setAutoScale(enabled) {
      this.autoScale = Boolean(enabled);
      this.requestDraw();
    }

    _setWaitingAnimation(active) {
      if (active) {
        if (this._waitTimerId === null) {
          this._waitTimerId = global.setInterval(() => {
            this._waitDotStep = (this._waitDotStep + 1) % 4;
            this.requestDraw();
          }, 420);
        }
      } else if (this._waitTimerId !== null) {
        global.clearInterval(this._waitTimerId);
        this._waitTimerId = null;
        this._waitDotStep = 0;
      }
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
        bpm: typeof sample.bpm === 'number' ? sample.bpm : null,
        status: sample.status,
        overThreshold: Boolean(sample.overThreshold),
        elapsedMs: typeof sample.elapsedMs === 'number' ? sample.elapsedMs : null
      });
      if (this.data.length > this.maxHistory) {
        this.data.shift();
        if (this.scrollOffset > 0) {
          this.scrollOffset = Math.max(0, this.scrollOffset - 1);
        }
        if (this.inspectIndex !== null) {
          this.inspectIndex -= 1;
          if (this.inspectIndex < 0) {
            this.inspectIndex = null;
          }
        }
      } else if (this.scrollOffset > 0) {
        this.scrollOffset = Math.min(this.getMaxScroll(), this.scrollOffset + 1);
      }
      this._syncScrollUI();
      if (!this.paused && this.scrollOffset === 0) {
        this.requestDraw();
      } else if (!this.paused && this.data.length <= this.windowSamples) {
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

    clearInspection() {
      if (this.inspectIndex !== null) {
        this.inspectIndex = null;
        this.requestDraw();
      }
    }

    inspectAtLocalPoint(localX, localY) {
      var plot = this._lastPlot;
      if (!plot || plot.n === 0) {
        return;
      }
      if (
        localX < plot.padLeft - 8 ||
        localX > plot.padLeft + plot.plotW + 8 ||
        localY < plot.padTop - 8 ||
        localY > plot.padTop + plot.plotH + 8
      ) {
        if (this.inspectIndex !== null) {
          this.inspectIndex = null;
          this.requestDraw();
        }
        return;
      }
      var k = plot.n > 1 ? Math.max(0, Math.min(plot.n - 1, Math.round((localX - plot.startX) / plot.stepX))) : 0;
      var absIdx = plot.sliceStart + k;
      if (this.inspectIndex !== null) {
        var curX = plot.startX + (this.inspectIndex - plot.sliceStart) * plot.stepX;
        if (this.inspectIndex === absIdx || Math.abs(localX - curX) <= 6) {
          this.inspectIndex = null;
          this.requestDraw();
          return;
        }
      }
      this.inspectIndex = absIdx;
      this.requestDraw();
    }

    clear() {
      this.data = [];
      this.questionMarkers = [];
      this.scrollOffset = 0;
      this.inspectIndex = null;
      this._syncScrollUI();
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

      var total = this.data.length;
      var sliceEnd = Math.max(0, total - this.scrollOffset);
      var sliceStart = Math.max(0, sliceEnd - this.windowSamples);
      var visible = this.data.slice(sliceStart, sliceEnd);

      var yMin = 0;
      var yMax = 1023;
      if (this.autoScale && visible.length > 2) {
        var minVal = Infinity;
        var maxVal = -Infinity;
        for (var i = 0; i < visible.length; i++) {
          var v = visible[i].adc;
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

      if (visible.length === 0) {
        this._lastPlot = null;
        this._setWaitingAnimation(true);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.font = '13px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
        drawWaitingDotsText(ctx, 'In attesa del segnale PPG', padLeft + plotW / 2, padTop + plotH / 2, this._waitDotStep);
        return;
      }
      this._setWaitingAnimation(false);

      var n = visible.length;
      var stepX = n > 1 ? plotW / (this.windowSamples - 1) : plotW;
      var startX = padLeft + plotW - (n - 1) * stepX;
      this._lastPlot = {
        padLeft: padLeft,
        padTop: padTop,
        plotW: plotW,
        plotH: plotH,
        sliceStart: sliceStart,
        sliceEnd: sliceEnd,
        startX: startX,
        stepX: stepX,
        n: n
      };

      // Status bands (STATE 1 = Calibration blue, STATE 4 = Motion amber; STATE 0/2/3 = none)
      for (var s = 0; s < n; s++) {
        var st = visible[s].status;
        if (st === 1 || st === 4) {
          var bx = startX + s * stepX - stepX * 0.5;
          var bw = Math.max(2, stepX + 0.5);
          ctx.fillStyle = st === 1 ? 'rgba(59, 130, 246, 0.18)' : 'rgba(245, 158, 11, 0.20)';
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
        var norm = (visible[k].adc - yMin) / (yMax - yMin || 1);
        var py = padTop + plotH - norm * plotH;
        coords.push({ x: px, y: py, red: Boolean(visible[k].overThreshold) || visible[k].status === 3 });
      }

      // Split into contiguous threshold runs so segments seamlessly change emerald <-> red
      var runs = [];
      var runStart = 0;
      for (var rIdx = 1; rIdx <= coords.length; rIdx++) {
        if (rIdx === coords.length || coords[rIdx].red !== coords[runStart].red) {
          runs.push({ start: runStart, end: rIdx - 1, red: coords[runStart].red });
          runStart = rIdx;
        }
      }

      var emeraldFill = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      emeraldFill.addColorStop(0, 'rgba(34, 197, 94, 0.20)');
      emeraldFill.addColorStop(1, 'rgba(34, 197, 94, 0.0)');

      var redFill = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      redFill.addColorStop(0, 'rgba(239, 68, 68, 0.24)');
      redFill.addColorStop(1, 'rgba(239, 68, 68, 0.0)');

      for (var u = 0; u < runs.length; u++) {
        var run = runs[u];
        var segStart = run.start > 0 ? run.start - 1 : run.start;
        var segEnd = run.end;

        if (segEnd - segStart >= 1) {
          ctx.beginPath();
          ctx.moveTo(coords[segStart].x, padTop + plotH);
          for (var f = segStart; f <= segEnd; f++) {
            ctx.lineTo(coords[f].x, coords[f].y);
          }
          ctx.lineTo(coords[segEnd].x, padTop + plotH);
          ctx.closePath();
          ctx.fillStyle = run.red ? redFill : emeraldFill;
          ctx.fill();

          ctx.beginPath();
          for (var p = segStart; p <= segEnd; p++) {
            if (p === segStart) ctx.moveTo(coords[p].x, coords[p].y);
            else ctx.lineTo(coords[p].x, coords[p].y);
          }
          ctx.strokeStyle = run.red ? '#ef4444' : '#34d399';
          ctx.lineWidth = run.red ? 1.55 : 1.35;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.shadowColor = run.red ? 'rgba(239, 68, 68, 0.48)' : 'rgba(52, 211, 153, 0.35)';
          ctx.shadowBlur = run.red ? 6 : 4;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      // Refined current-point halo dot
      var lastPt = coords[coords.length - 1];
      var lastSample = visible[n - 1];
      var dotColor = lastSample.status === 4
        ? '#fbbf24'
        : (lastSample.status === 1 ? '#60a5fa' : (lastSample.overThreshold || lastSample.status === 3 ? '#f87171' : '#6ee7b7'));
      var haloColor = lastSample.status === 4
        ? 'rgba(251, 191, 36, 0.26)'
        : (lastSample.status === 1 ? 'rgba(59, 130, 246, 0.26)' : (lastSample.overThreshold || lastSample.status === 3 ? 'rgba(239, 68, 68, 0.30)' : 'rgba(52, 211, 153, 0.24)'));

      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = haloColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      drawQuestionMarkers(
        ctx,
        this.questionMarkers,
        visible,
        function (idx) {
          return startX + idx * stepX;
        },
        padLeft,
        plotW,
        padTop,
        plotH
      );

      ctx.restore();

      if (this.inspectIndex !== null) {
        if (this.scrollOffset === 0 && this.inspectIndex < sliceStart) {
          this.inspectIndex = null;
        } else if (this.inspectIndex >= sliceStart && this.inspectIndex < sliceEnd) {
          var visIdx = this.inspectIndex - sliceStart;
          var inspPt = coords[visIdx];
          var inspSample = visible[visIdx];
          var inspDotColor = inspSample.status === 4
            ? '#fbbf24'
            : (inspSample.status === 1 ? '#60a5fa' : (inspSample.overThreshold || inspSample.status === 3 ? '#f87171' : '#34d399'));
          var inspLines = [
            {
              text: (typeof inspSample.elapsedMs === 'number' ? formatElapsedTenths(inspSample.elapsedMs) + ' · ' : '') + '#' + (this.inspectIndex + 1),
              color: '#94a3b8'
            },
            {
              text: 'ADC: ' + inspSample.adc,
              color: '#ffffff',
              bold: true,
              dotColor: inspDotColor
            }
          ];
          if (typeof inspSample.bpm === 'number' && inspSample.bpm > 0) {
            inspLines.push({
              text: 'BPM: ' + inspSample.bpm,
              color: '#cbd5e1'
            });
          }
          if (inspSample.status === 4) {
            inspLines.push({ text: 'Movimento', color: '#fbbf24' });
          } else if (inspSample.status === 1) {
            inspLines.push({ text: 'Calibrazione', color: '#60a5fa' });
          } else if (inspSample.overThreshold || inspSample.status === 3) {
            inspLines.push({ text: 'Stress / Bugia', color: '#f87171' });
          } else if (inspSample.status === 2) {
            inspLines.push({ text: 'Calma / Verità', color: '#34d399' });
          }

          drawInspectCallout(ctx, {
            x: inspPt.x,
            padLeft: padLeft,
            padTop: padTop,
            plotW: plotW,
            plotH: plotH,
            dots: [{ y: inspPt.y, color: inspDotColor }],
            lines: inspLines
          });
        }
      }

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      var hasTimes = typeof visible[0].elapsedMs === 'number' && typeof lastSample.elapsedMs === 'number';
      var leftLabel = hasTimes
        ? formatElapsedTenths(visible[0].elapsedMs) + ' – ' + formatElapsedTenths(lastSample.elapsedMs)
        : (n + ' / ' + this.windowSamples + ' campioni');
      if (this.scrollOffset > 0) {
        leftLabel += ' · Storico';
      }
      ctx.fillText(leftLabel, padLeft, padTop + plotH + 6);

      ctx.textAlign = 'right';
      ctx.fillText('ADC: ' + lastSample.adc, padLeft + plotW, padTop + plotH + 6);
    }
  }

  /**
   * Static Replay Chart for SPI Flash Dump records (ADC,BPM,TEMP,STATE).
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
        if (st === 1 || st === 3 || st === 4) {
          var sx = padLeft + (i / n) * plotW;
          if (st === 1) ctx.fillStyle = 'rgba(59, 130, 246, 0.18)';
          else if (st === 4) ctx.fillStyle = 'rgba(245, 158, 11, 0.20)';
          else ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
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
      this.windowPoints = this.options.windowPoints || this.options.maxPoints || 120;
      this.maxHistory = this.options.maxHistory || 3000;
      this.points = [];
      this.baselineBpm = null;
      this.baselineTemp = null;
      this.lieBpmThreshold = 10;
      this.lieTempThreshold = 0.3;
      this.showBaseline = true;
      this.questionMarkers = [];
      this.scrollOffset = 0;
      this.inspectIndex = null;
      this._lastPlot = null;
      this._waitDotStep = 0;
      this._waitTimerId = null;
      this._dirty = true;
      this._rafId = null;

      this._syncScrollUI = attachChartScroll(
        this,
        canvas,
        this.options.scrollbarEl || null,
        this.options.liveBtnEl || null
      );

      this._detachResize = attachResizeHandler(canvas, () => {
        this.requestDraw();
      });
      this.requestDraw();
    }

    getWindowSize() {
      return this.windowPoints;
    }

    getMaxScroll() {
      return Math.max(0, this.points.length - this.windowPoints);
    }

    setScrollOffset(offset) {
      var maxScroll = this.getMaxScroll();
      var next = Math.max(0, Math.min(maxScroll, Math.round(Number(offset) || 0)));
      if (next !== this.scrollOffset) {
        this.scrollOffset = next;
        this._syncScrollUI();
        this.requestDraw();
      }
    }

    scrollToLive() {
      this.setScrollOffset(0);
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

    _setWaitingAnimation(active) {
      if (active) {
        if (this._waitTimerId === null) {
          this._waitTimerId = global.setInterval(() => {
            this._waitDotStep = (this._waitDotStep + 1) % 4;
            this.requestDraw();
          }, 420);
        }
      } else if (this._waitTimerId !== null) {
        global.clearInterval(this._waitTimerId);
        this._waitTimerId = null;
        this._waitDotStep = 0;
      }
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
      if (this.points.length > this.maxHistory) {
        this.points.shift();
        if (this.scrollOffset > 0) {
          this.scrollOffset = Math.max(0, this.scrollOffset - 1);
        }
        if (this.inspectIndex !== null) {
          this.inspectIndex -= 1;
          if (this.inspectIndex < 0) {
            this.inspectIndex = null;
          }
        }
      } else if (this.scrollOffset > 0) {
        this.scrollOffset = Math.min(this.getMaxScroll(), this.scrollOffset + 1);
      }
      this._syncScrollUI();
      if (this.scrollOffset === 0 || this.points.length <= this.windowPoints) {
        this.requestDraw();
      }
    }

    addQuestionMarker(marker) {
      if (!marker) return;
      this.questionMarkers.push(marker);
      if (this.questionMarkers.length > 60) {
        this.questionMarkers.shift();
      }
      this.requestDraw();
    }

    clearInspection() {
      if (this.inspectIndex !== null) {
        this.inspectIndex = null;
        this.requestDraw();
      }
    }

    inspectAtLocalPoint(localX, localY) {
      var plot = this._lastPlot;
      if (!plot || plot.n === 0) {
        return;
      }
      if (
        localX < plot.padLeft - 8 ||
        localX > plot.padLeft + plot.plotW + 8 ||
        localY < plot.padTop - 8 ||
        localY > plot.padTop + plot.plotH + 8
      ) {
        if (this.inspectIndex !== null) {
          this.inspectIndex = null;
          this.requestDraw();
        }
        return;
      }
      var k = plot.n > 1 ? Math.max(0, Math.min(plot.n - 1, Math.round((localX - plot.startX) / plot.stepX))) : 0;
      var absIdx = plot.sliceStart + k;
      if (this.inspectIndex !== null) {
        var curX = plot.startX + (this.inspectIndex - plot.sliceStart) * plot.stepX;
        if (this.inspectIndex === absIdx || Math.abs(localX - curX) <= 6) {
          this.inspectIndex = null;
          this.requestDraw();
          return;
        }
      }
      this.inspectIndex = absIdx;
      this.requestDraw();
    }

    clear() {
      this.points = [];
      this.questionMarkers = [];
      this.scrollOffset = 0;
      this.inspectIndex = null;
      this._syncScrollUI();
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

      var total = this.points.length;
      var sliceEnd = Math.max(0, total - this.scrollOffset);
      var sliceStart = Math.max(0, sliceEnd - this.windowPoints);
      var visible = this.points.slice(sliceStart, sliceEnd);

      var bpmMin = 40;
      var bpmMax = 140;
      var tempMin = 24;
      var tempMax = 38;

      if (visible.length > 0) {
        var bMin = Infinity;
        var bMax = -Infinity;
        var tMin = Infinity;
        var tMax = -Infinity;
        for (var i = 0; i < visible.length; i++) {
          var pt = visible[i];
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

      if (visible.length === 0) {
        this._lastPlot = null;
        this._setWaitingAnimation(true);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.font = '13px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
        drawWaitingDotsText(ctx, 'In attesa di dati BPM e Temperatura', padLeft + plotW / 2, padTop + plotH / 2, this._waitDotStep);
        return;
      }
      this._setWaitingAnimation(false);

      var n = visible.length;
      var stepX = n > 1 ? plotW / (n - 1) : plotW;
      this._lastPlot = {
        padLeft: padLeft,
        padTop: padTop,
        plotW: plotW,
        plotH: plotH,
        sliceStart: sliceStart,
        sliceEnd: sliceEnd,
        startX: padLeft,
        stepX: stepX,
        n: n
      };

      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, plotW, plotH);
      ctx.clip();

      // Slim Redder BPM curve
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var x = padLeft + i * stepX;
        var yBpm = padTop + plotH - ((visible[i].bpm - bpmMin) / (bpmMax - bpmMin || 1)) * plotH;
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
        var yTemp = padTop + plotH - ((visible[j].temp - tempMin) / (tempMax - tempMin || 1)) * plotH;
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
        visible,
        function (idx) {
          return padLeft + idx * stepX;
        },
        padLeft,
        plotW,
        padTop,
        plotH
      );

      ctx.restore();

      if (this.inspectIndex !== null) {
        if (this.scrollOffset === 0 && this.inspectIndex < sliceStart) {
          this.inspectIndex = null;
        } else if (this.inspectIndex >= sliceStart && this.inspectIndex < sliceEnd) {
          var visIdx = this.inspectIndex - sliceStart;
          var ptX = padLeft + visIdx * stepX;
          var inspPt = visible[visIdx];
          var inspYBpm = padTop + plotH - ((inspPt.bpm - bpmMin) / (bpmMax - bpmMin || 1)) * plotH;
          var inspYTemp = padTop + plotH - ((inspPt.temp - tempMin) / (tempMax - tempMin || 1)) * plotH;

          var bpmSuffix = '';
          if (this.baselineBpm !== null) {
            var dBpm = inspPt.bpm - this.baselineBpm;
            bpmSuffix = ' (' + (dBpm >= 0 ? '+' : '') + dBpm + ')';
          }
          var tempSuffix = '';
          if (this.baselineTemp !== null) {
            var dTemp = inspPt.temp - this.baselineTemp;
            tempSuffix = ' (' + (dTemp >= 0 ? '+' : '') + dTemp.toFixed(1) + '°C)';
          }

          drawInspectCallout(ctx, {
            x: ptX,
            padLeft: padLeft,
            padTop: padTop,
            plotW: plotW,
            plotH: plotH,
            dots: [
              { y: inspYBpm, color: '#ef4444' },
              { y: inspYTemp, color: '#3b82f6' }
            ],
            lines: [
              {
                text: typeof inspPt.elapsedMs === 'number' ? formatElapsedTenths(inspPt.elapsedMs) : ('Punto #' + (this.inspectIndex + 1)),
                color: '#94a3b8'
              },
              {
                text: 'BPM: ' + inspPt.bpm + bpmSuffix,
                color: '#ffffff',
                bold: true,
                dotColor: '#ef4444'
              },
              {
                text: 'Temp: ' + inspPt.temp.toFixed(1) + ' °C' + tempSuffix,
                color: '#ffffff',
                bold: true,
                dotColor: '#3b82f6'
              }
            ]
          });
        }
      }

      // Axis labels
      ctx.font = '11px Inter, ui-monospace, SFMono-Regular, monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#f87171';
      ctx.textAlign = 'left';
      ctx.fillText('BPM', padLeft, padTop + plotH + 6);

      if (typeof visible[0].elapsedMs === 'number' && typeof visible[n - 1].elapsedMs === 'number') {
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        var spanLabel = formatElapsedTenths(visible[0].elapsedMs) + ' – ' + formatElapsedTenths(visible[n - 1].elapsedMs);
        if (this.scrollOffset > 0) {
          spanLabel += ' · Storico';
        }
        ctx.fillText(spanLabel, padLeft + plotW / 2, padTop + plotH + 6);
      }

      ctx.fillStyle = '#60a5fa';
      ctx.textAlign = 'right';
      ctx.fillText('Temp (°C)', padLeft + plotW, padTop + plotH + 6);
    }
  }

  TruthMeter.PPGChart = PPGChart;
  TruthMeter.TrendChart = TrendChart;
  TruthMeter.FlashChart = FlashChart;
})(window);
