/* About page "Building Beyond Boundaries": the PR mark builds itself, its pieces open onto photos, the view flies
   through the mark to the gate, then the logo's stripes sweep the screen and open onto the land.
   Scroll progress p (0 to 1) drives everything. The photos are the <img> tags in the list.
   Reduced motion or no JS: a normal block with the three photos in a grid. */
(function () {
  'use strict';
  var sec = document.querySelector('.js-pv-brand');
  if (!sec || !window.Path2D) return;
  var cv = sec.querySelector('canvas'), g = cv.getContext && cv.getContext('2d');
  if (!g) return;
  var pin = sec.querySelector('.pv-brand-pin');
  var steps = [].slice.call(sec.querySelectorAll('.pv-brand-steps li')), words = [].slice.call(sec.querySelectorAll('.pv-brand-title span'));
  var img = steps.map(function (s) { return s.querySelector('img'); });
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  // The mark, measured from the logo presentation (units = pixels of that sheet)
  var MARK = [
    { c: '#44545a', box: [68, 88, 555, 484], d: 'M68 88H345A210 210 0 0 1 444 484L399 438.6A152.6 152.6 0 0 0 332 148.6H152Q141 148.6 130 151Z' },
    { c: '#060807', box: [57, 159, 474, 593], d: 'M57 307V254A95 95 0 0 1 152 159H332A142.5 142.5 0 0 1 332 444H177A26 26 0 0 0 151 470V593H57V454A105 105 0 0 1 162 349H330A47.5 47.5 0 0 0 330 254H186A35 35 0 0 0 151 289V307Z' },
    { c: '#fa1e08', d: 'M207 455H293L432 594H346Z' },
    { c: '#ff9b05', d: 'M308 455Q351 456 387 444.5L536 594H446Z' }
  ];
  MARK.forEach(function (m) { m.path = new Path2D(m.d); });
  var CX = 306, CY = 341, FX = 426, FY = 301;                      // middle of the mark; the point the view flies through
  var W = 0, H = 0, s0 = 1, ox = 0, oy = 0, dpr = 1, cur = 0, live = false, seen = false, raf = 0, active = -1;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function out(t) { return 1 - Math.pow(1 - t, 3); }
  function io(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function ok(n) { return img[n].complete && img[n].naturalWidth > 0; }
  function base() { g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function cover(n, x, y, w, h, z, fx, fy) {                       // photo n covering a box, z = extra zoom about (fx, fy)
    var i = img[n], s = Math.max(w / i.naturalWidth, h / i.naturalHeight) * z, iw = i.naturalWidth * s, ih = i.naturalHeight * s;
    g.drawImage(i, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
  }
  function half(c) {                                               // everything left of the 45 degree line x - y = c (same slope as the logo stripes)
    g.beginPath(); g.moveTo(c - 10, -10); g.lineTo(c + H + 10, H + 10); g.lineTo(-H - 99, H + 10); g.lineTo(-H - 99, -10); g.closePath();
  }

  function guides(t, s, x, y) {                                    // construction lines of the mark
    var a = out(seg(t, 0, .4)) * (1 - seg(t, .72, 1)); if (a <= 0) return;
    var k = .35 + .65 * out(seg(t, 0, .5));
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.lineWidth = 1.1 / s; g.strokeStyle = 'rgba(68,84,90,.55)';
    [[345, 298, 210], [332, 301.5, 142.5], [332, 301.5, 47.5], [162, 454, 105], [152, 254, 95]].forEach(function (c, i) {
      g.beginPath(); g.arc(c[0], c[1], c[2], -1.57 + i, -1.57 + i + 6.283 * k); g.stroke();
    });
    g.setLineDash([7 / s, 6 / s]);
    [[-60, 159, 660, 159], [-60, 444, 660, 444], [-60, 594, 660, 594], [57, 20, 57, 680], [151, 20, 151, 680], [120, 368, 420, 668], [221, 368, 521, 668], [300, 358, 610, 668]].forEach(function (l) {
      g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[0] + (l[2] - l[0]) * k, l[1] + (l[3] - l[1]) * k); g.stroke();
    });
    g.restore();
  }

  function mark(p) {
    var t = .22 + .78 * seg(p, 0, .24), z = io(seg(p, .32, .56)), open = seg(p, .22, .31), end = Math.hypot(W, H) / 2 / 43;
    var s = s0 * Math.exp(z * Math.log(end / s0)), m = out(seg(p, .32, .5));
    var fx = (ox + (FX - CX) * s0) * (1 - m) + W / 2 * m, fy = (oy + (FY - CY) * s0) * (1 - m) + H / 2 * m;
    var x = fx - FX * s, y = fy - FY * s;                           // screen position of the mark's origin
    if (z >= 1) { cover(1, 0, 0, W, H, 1.02, .5, .5); return; }
    guides(t, s, x, y);
    MARK.forEach(function (q, n) {
      var e = out(seg(t, [.3, .42, .58, .66][n], [.74, .82, .92, 1][n])); if (e <= 0) return;
      g.save(); g.globalAlpha = Math.min(1, e * 1.6); g.translate(x, y); g.scale(s, s);
      if (n === 0) { g.translate(345, 298); g.rotate((e - 1) * 2.1); g.translate(-345, -298); }
      if (n === 1) g.translate((e - 1) * 330, 0);
      if (n > 1) g.translate((1 - e) * 300, (1 - e) * 300);         // stripes arrive along their own slope
      g.fillStyle = q.c; g.fill(q.path);
      if (n < 2 && open > 0 && ok(n)) {                             // the piece becomes a window
        g.clip(q.path); base();
        var x0 = Math.max(0, x + q.box[0] * s), y0 = Math.max(0, y + q.box[1] * s), x1 = Math.min(W, x + q.box[2] * s), y1 = Math.min(H, y + q.box[3] * s);
        g.globalAlpha = open;
        if (x1 > x0 && y1 > y0) cover(n, x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, 1.02 + .25 * (1 - out(open)), .5, n ? .5 : .85);
        if (!n) { g.globalAlpha = .42 * open * (1 - z); g.fillStyle = q.c; g.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2); }   // keeps the piece's shape against a pale sky
      }
      g.restore();
    });
  }

  function draw(p) {
    base(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    var sw = io(seg(p, .67, .87));
    if (sw < 1) {
      if (p < .56 || !ok(1)) mark(p); else cover(1, 0, 0, W, H, 1.02 + .5 * io(seg(p, .56, .88)), .49, .62);   // walk up to the gate
    }
    if (sw > 0) {
      var u = Math.max(46, Math.min(W, H) * .15), gap = u * .17, tot = 3 * (u + gap), c = -H - tot + sw * (W + H + tot * 2), k = c;
      [['#ff9b05'], ['#fa1e08'], ['#44545a']].forEach(function (b) { half(k); g.fillStyle = '#fff'; g.fill(); half(k - gap); g.fillStyle = b[0]; g.fill(); k -= u + gap; });
      half(k); g.fillStyle = '#fff'; g.fill();
      g.save(); half(k - gap); g.clip(); if (ok(2)) cover(2, 0, 0, W, H, 1.36 - .31 * out(seg(p, .67, 1)), .62, .5); g.restore();
    }
  }

  function size() {
    var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (W > 1024) { s0 = Math.min(W * .4 / 500, H * .68 / 506); ox = W * .7; oy = H * .5; }
    else { s0 = Math.min(W * .74 / 500, H * .4 / 506); ox = W * .5; oy = H * .7; }
  }
  function goal() { return clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - pin.offsetHeight)); }
  function text(p) {
    var n = p < .4 ? 0 : p < .74 ? 1 : 2;
    sec.style.setProperty('--shade', seg(p, .38, .47).toFixed(3)); sec.classList.toggle('is-photo', p > .4);
    sec.style.setProperty('--copy', (1 - seg(p, .335, .365) + seg(p, .435, .465)).toFixed(3));   // text steps aside while the view flies through the mark
    if (n === active) return; active = n;
    [steps, words].forEach(function (l) { l.forEach(function (e, i) { e.classList.toggle('is-on', i === n); e.classList.toggle('is-in', i <= n); }); });
  }
  function frame() {
    raf = 0; if (!live || !seen) return;
    var to = goal(); cur += (to - cur) * .13; if (Math.abs(to - cur) < .0004) cur = to;
    draw(cur); text(cur); raf = requestAnimationFrame(frame);
  }
  function setup() {
    live = !still.matches; sec.classList.toggle('is-live', live);
    if (live) { size(); cur = goal(); text(cur); if (!raf) raf = requestAnimationFrame(frame); }
  }
  window.addEventListener('resize', function () { if (live) size(); });
  if (still.addEventListener) still.addEventListener('change', setup);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && live && !raf) raf = requestAnimationFrame(frame); }).observe(sec);
  setup();
})();
