// title3d.js - makes the landing title a 3D extruded logo that follows the pointer
(function () {
  'use strict';

  var img = document.getElementById('landing-title-svg');
  if (!img) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var PAD = 48;          // extra canvas space so the extrusion is not cut off
  var LAYERS = 22;       // how many slices make the depth
  var MAX_DEPTH = 24;    // depth in css px at full tilt
  var MAX_RY = 18;       // max left/right tilt in degrees
  var MAX_RX = 12;       // max up/down tilt in degrees

  var canvas = document.createElement('canvas');
  canvas.className = 'title3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  var ctx = canvas.getContext('2d');

  var wrap = document.createElement('div');
  wrap.className = 'title3d-wrap';
  img.parentNode.insertBefore(wrap, img);
  wrap.appendChild(img);
  wrap.appendChild(canvas);

  var face = document.createElement('canvas');   // white logo
  var sides = [];                                 // tinted copies for the depth
  var sheen = document.createElement('canvas');  // face + moving light, redrawn each frame
  var w = 0, h = 0, dpr = 1;

  // tilt state: current value eases toward target
  var cur = { rx: 0, ry: 0, press: 0 };
  var tgt = { rx: 0, ry: 0, press: 0 };
  var lastPointer = 0;

  function tinted(src, color) {
    var c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    var x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in'; // keep the logo shape, change the color
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function mix(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function build() {
    var r = img.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;

    canvas.width = Math.round((w + PAD * 2) * dpr);
    canvas.height = Math.round((h + PAD * 2) * dpr);
    canvas.style.width = (w + PAD * 2) + 'px';
    canvas.style.height = (h + PAD * 2) + 'px';

    face.width = sheen.width = Math.round(w * dpr);
    face.height = sheen.height = Math.round(h * dpr);
    var f = face.getContext('2d');
    f.clearRect(0, 0, face.width, face.height);
    f.drawImage(img, 0, 0, face.width, face.height);

    // 6 color bands from the front (lighter slate-blue) to the back (almost black)
    sides = [];
    for (var i = 0; i < 6; i++) {
      var t = i / 5;
      sides.push(tinted(face, 'rgb(' + mix(92, 22, t) + ',' + mix(108, 27, t) + ',' + mix(150, 40, t) + ')'));
    }
    return true;
  }

  function draw() {
    var cw = canvas.width, ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    // depth goes opposite to where the logo faces; pressing pushes it in
    var depth = MAX_DEPTH * (0.45 + 0.55 * Math.min(1, Math.hypot(cur.rx / MAX_RX, cur.ry / MAX_RY))) * (1 - 0.6 * cur.press);
    var len = Math.hypot(cur.ry, cur.rx) || 1;
    var dx = (-cur.ry / len) * depth * dpr;
    var dy = (cur.rx / len) * depth * dpr;
    if (len === 1 && cur.rx === 0 && cur.ry === 0) { dx = 0; dy = depth * dpr; }

    var ox = PAD * dpr, oy = PAD * dpr;

    // back slices first, front slice last
    for (var i = LAYERS; i >= 1; i--) {
      var k = i / LAYERS;
      var band = sides[Math.min(sides.length - 1, Math.floor(k * sides.length))];
      ctx.drawImage(band, ox + dx * k, oy + dy * k);
    }

    // face with a soft light that moves with the tilt
    var s = sheen.getContext('2d');
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, sheen.width, sheen.height);
    s.drawImage(face, 0, 0);
    s.globalCompositeOperation = 'source-atop'; // only paint on the logo
    var lx = sheen.width * (0.5 + cur.ry / MAX_RY * 0.45);
    var ly = sheen.height * (0.5 - cur.rx / MAX_RX * 0.6);
    var g = s.createRadialGradient(lx, ly, 0, lx, ly, sheen.width * 0.55);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(120,135,170,0.35)'); // edges a bit darker and cooler
    s.fillStyle = g;
    s.fillRect(0, 0, sheen.width, sheen.height);
    ctx.drawImage(sheen, ox, oy);

    canvas.style.transform =
      'perspective(900px) rotateX(' + cur.rx.toFixed(2) + 'deg) rotateY(' + cur.ry.toFixed(2) + 'deg) scale(' + (1 - 0.03 * cur.press).toFixed(3) + ')';
  }

  function visible() {
    return img.offsetParent !== null && !document.hidden;
  }

  function loop(now) {
    if (!visible()) {
      setTimeout(function () { requestAnimationFrame(loop); }, 400); // landing hidden: check again later
      return;
    }

    // no pointer for 2.5 s: slow idle sway
    if (now - lastPointer > 2500) {
      tgt.ry = Math.sin(now / 2200) * 9;
      tgt.rx = Math.sin(now / 3100) * 4 + 3;
    }

    var e = 0.09; // easing
    cur.rx += (tgt.rx - cur.rx) * e;
    cur.ry += (tgt.ry - cur.ry) * e;
    cur.press += (tgt.press - cur.press) * 0.2;
    draw();
    requestAnimationFrame(loop);
  }

  function onPointer(ev) {
    var r = img.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var nx = Math.max(-1, Math.min(1, (ev.clientX - cx) / (window.innerWidth / 2)));
    var ny = Math.max(-1, Math.min(1, (ev.clientY - cy) / (window.innerHeight / 2)));
    tgt.ry = nx * MAX_RY;
    tgt.rx = -ny * MAX_RX;
    lastPointer = performance.now();
  }

  function start() {
    if (!build()) {
      setTimeout(start, 200);
      return;
    }
    wrap.classList.add('is-3d');

    if (reduceMotion) {
      // no animation: one still frame with a small fixed tilt
      cur.rx = 4; cur.ry = -6;
      draw();
      window.addEventListener('resize', function () { if (build()) draw(); });
      return;
    }

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });
    img.addEventListener('pointerdown', function () { tgt.press = 1; }); // canvas lets clicks pass through
    window.addEventListener('pointerup', function () { tgt.press = 0; });
    window.addEventListener('pointercancel', function () { tgt.press = 0; });

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { build(); }).observe(img);
    } else {
      window.addEventListener('resize', build);
    }
    requestAnimationFrame(loop);
  }

  if (img.complete && img.naturalWidth) {
    start();
  } else {
    img.addEventListener('load', start, { once: true });
  }
})();
