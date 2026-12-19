// title3d.js - turns every <img data-logo3d> into a 3D extruded logo that follows the pointer
(function () {
  'use strict';

  var imgs = document.querySelectorAll('img[data-logo3d]');
  if (!imgs.length) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LAYERS = 22;       // how many slices make the depth
  var DEPTH_RATIO = 0.1; // depth at full tilt = 10% of the logo height
  var MAX_RY = 18;       // max left/right tilt in degrees
  var MAX_RX = 12;       // max up/down tilt in degrees

  // last pointer position, shared by all logos
  var pointer = { x: 0, y: 0, time: -1e9 };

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

  // one 3D logo
  function Logo(img) {
    var canvas = document.createElement('canvas');
    canvas.className = 'title3d-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    var ctx = canvas.getContext('2d');

    var wrap = document.createElement('span');
    wrap.className = 'title3d-wrap';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    wrap.appendChild(canvas);

    var face = document.createElement('canvas');   // white logo
    var sheen = document.createElement('canvas');  // face + moving light
    var sides = [];                                 // tinted copies for the depth
    var w = 0, h = 0, dpr = 1, pad = 0, maxDepth = 0;
    var ready = false;

    var cur = { rx: 0, ry: 0, press: 0 };
    var tgt = { rx: 0, ry: 0, press: 0 };

    function build() {
      if (!(img.complete && img.naturalWidth)) return false;
      var r = img.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      if (ready && Math.abs(r.width - w) < 0.5 && Math.abs(r.height - h) < 0.5) return true;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      maxDepth = Math.max(3, h * DEPTH_RATIO);
      pad = Math.ceil(maxDepth * 2 + 8);

      canvas.width = Math.round((w + pad * 2) * dpr);
      canvas.height = Math.round((h + pad * 2) * dpr);
      canvas.style.width = (w + pad * 2) + 'px';
      canvas.style.height = (h + pad * 2) + 'px';
      canvas.style.left = -pad + 'px';
      canvas.style.top = -pad + 'px';

      face.width = sheen.width = Math.round(w * dpr);
      face.height = sheen.height = Math.round(h * dpr);
      var f = face.getContext('2d');
      f.clearRect(0, 0, face.width, face.height);
      f.drawImage(img, 0, 0, face.width, face.height);

      // 6 color bands from the front (slate-blue) to the back (almost black)
      sides = [];
      for (var i = 0; i < 6; i++) {
        var t = i / 5;
        sides.push(tinted(face, 'rgb(' + mix(92, 22, t) + ',' + mix(108, 27, t) + ',' + mix(150, 40, t) + ')'));
      }
      ready = true;
      wrap.classList.add('is-3d');
      return true;
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // depth goes opposite to where the logo faces; pressing pushes it in
      var amount = Math.min(1, Math.hypot(cur.rx / MAX_RX, cur.ry / MAX_RY));
      var depth = maxDepth * (0.45 + 0.55 * amount) * (1 - 0.6 * cur.press) * dpr;
      var len = Math.hypot(cur.ry, cur.rx);
      var dx = len ? (-cur.ry / len) * depth : 0;
      var dy = len ? (cur.rx / len) * depth : depth;
      var o = pad * dpr;

      // back slices first, front slice last
      for (var i = LAYERS; i >= 1; i--) {
        var k = i / LAYERS;
        ctx.drawImage(sides[Math.min(5, Math.floor(k * 6))], o + dx * k, o + dy * k);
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
      g.addColorStop(1, 'rgba(120,135,170,0.35)');
      s.fillStyle = g;
      s.fillRect(0, 0, sheen.width, sheen.height);
      ctx.drawImage(sheen, o, o);

      canvas.style.transform =
        'perspective(' + Math.round(Math.max(400, w * 1.6)) + 'px) rotateX(' + cur.rx.toFixed(2) + 'deg) rotateY(' + cur.ry.toFixed(2) + 'deg) scale(' + (1 - 0.03 * cur.press).toFixed(3) + ')';
    }

    function visible() {
      return img.getClientRects().length > 0;
    }

    function update(now) {
      if (!visible() || !build()) return;

      if (now - pointer.time > 2500) {
        // no pointer for 2.5 s: slow idle sway
        tgt.ry = Math.sin(now / 2200) * 9;
        tgt.rx = Math.sin(now / 3100) * 4 + 3;
      } else {
        // tilt toward the pointer, measured from this logo's center
        var r = img.getBoundingClientRect();
        var nx = (pointer.x - (r.left + r.width / 2)) / (window.innerWidth / 2);
        var ny = (pointer.y - (r.top + r.height / 2)) / (window.innerHeight / 2);
        tgt.ry = Math.max(-1, Math.min(1, nx)) * MAX_RY;
        tgt.rx = -Math.max(-1, Math.min(1, ny)) * MAX_RX;
      }

      cur.rx += (tgt.rx - cur.rx) * 0.09; // easing
      cur.ry += (tgt.ry - cur.ry) * 0.09;
      cur.press += (tgt.press - cur.press) * 0.2;
      draw();
    }

    function still() {
      // reduced motion: one frame with a small fixed tilt
      if (!visible() || !build()) return;
      cur.rx = 4;
      cur.ry = -6;
      draw();
    }

    img.addEventListener('pointerdown', function () { tgt.press = 1; }); // canvas lets clicks pass through
    window.addEventListener('pointerup', function () { tgt.press = 0; });
    window.addEventListener('pointercancel', function () { tgt.press = 0; });

    return { update: update, still: still };
  }

  var logos = [];
  imgs.forEach(function (img) { logos.push(Logo(img)); });

  if (reduceMotion) {
    var drawAll = function () { logos.forEach(function (l) { l.still(); }); };
    drawAll();
    window.addEventListener('load', drawAll);
    window.addEventListener('resize', drawAll);
    // the dashboard logo is hidden at first: draw it when it shows up
    new MutationObserver(drawAll).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
    return;
  }

  function onPointer(ev) {
    pointer.x = ev.clientX;
    pointer.y = ev.clientY;
    pointer.time = performance.now();
  }
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('pointerdown', onPointer, { passive: true });

  function loop(now) {
    if (!document.hidden) {
      logos.forEach(function (l) { l.update(now); });
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
