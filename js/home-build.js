/* Homepage "From open land to a place to live": four full-screen photos, changed by scroll.
   Each photo builds over the last one in blocks, like plots being laid out. The photos are the <img> tags in the list.
   Reduced motion or no JS: the section stays a normal block with the four photos in a grid. */
(function () {
  'use strict';
  var sec = document.querySelector('.js-pv-build');
  if (!sec) return;
  var cv = sec.querySelector('canvas'), g = cv.getContext && cv.getContext('2d');
  if (!g) return;
  var pin = sec.querySelector('.pv-build-pin');
  var steps = [].slice.call(sec.querySelectorAll('.pv-build-steps li'));
  var pics = steps.map(function (s) { var i = s.querySelector('img'); return { img: i, fx: +i.getAttribute('data-fx') || .5, fp: +i.getAttribute('data-fx-phone') || 0, fy: +i.getAttribute('data-fy') || .5 }; });
  var CHANGE = [[.13, .31], [.4, .58], [.67, .85]];               // scroll range of each photo change
  var FROM = [[0, 1], [1, 1], [.5, 1]];                           // corner each change starts from
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var W = 0, H = 0, cols = 8, rows = 5, cur = 0, mx = 0, my = 0, tmx = 0, tmy = 0, live = false, seen = false, raf = 0, active = -1;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function out(t) { return 1 - Math.pow(1 - t, 3); }
  function ready(n) { var i = pics[n].img; return i.complete && i.naturalWidth > 0; }

  // where photo n sits on the canvas: covers it, drifts slowly closer, follows the cursor a little
  function place(n, p) {
    var o = pics[n], a = n ? CHANGE[n - 1][0] : 0, b = n < 3 ? CHANGE[n][1] : 1, z = 1.05 + .13 * clamp((p - a) / (b - a));
    var s = Math.max(W / o.img.naturalWidth, H / o.img.naturalHeight) * z, w = o.img.naturalWidth * s, h = o.img.naturalHeight * s;
    var x = (W - w) * (W < 1025 && o.fp || o.fx) + mx * 10, y = (H - h) * o.fy + my * 8;
    return { s: s, x: Math.min(0, Math.max(W - w, x)), y: Math.min(0, Math.max(H - h, y)), w: w, h: h };
  }
  function whole(n, p) { var r = place(n, p); g.drawImage(pics[n].img, r.x, r.y, r.w, r.h); }

  function draw(p) {
    var n = 0, t = 0, i, j;
    for (i = 0; i < 3; i++) if (p >= CHANGE[i][0]) { n = i; t = clamp((p - CHANGE[i][0]) / (CHANGE[i][1] - CHANGE[i][0])); }
    if (t >= 1 && ready(n + 1)) { whole(n + 1, p); return; }
    g.fillStyle = '#11150c'; g.fillRect(0, 0, W, H);
    if (ready(n)) whole(n, p);
    if (t <= 0 || !ready(n + 1)) return;
    g.fillStyle = 'rgba(8,12,5,' + (.5 * Math.min(1, t * 2.5)) + ')'; g.fillRect(0, 0, W, H);
    var r = place(n + 1, p), im = pics[n + 1].img, tw = W / cols, th = H / rows, f = FROM[n], far = Math.hypot(Math.max(f[0], 1 - f[0]), Math.max(f[1], 1 - f[1]));
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      var ux = (i + .5) / cols, uy = (j + .5) / rows, wait = Math.hypot(ux - f[0], uy - f[1]) / far * .58 + ((i * 7 + j * 11) % 5) * .012;
      var q = clamp((t - wait) / .36); if (q <= 0) continue;
      var e = out(q), k = .5 + .5 * e, w = tw * k, h = th * k, x = (i + .5) * tw - w / 2, y = (j + .5) * th - h / 2 + (1 - e) * 70;
      var pad = q === 1 ? .6 : 0;                                   // finished blocks overlap by a hair, so no seams show
      var sx = (i * tw - pad - r.x) / r.s, sy = (j * th - pad - r.y) / r.s, sw = (tw + pad * 2) / r.s, sh = (th + pad * 2) / r.s;
      sx = Math.max(0, sx); sy = Math.max(0, sy); sw = Math.min(sw, im.naturalWidth - sx); sh = Math.min(sh, im.naturalHeight - sy);
      g.globalAlpha = Math.min(1, q * 2.2);
      g.drawImage(im, sx, sy, sw, sh, x - pad, y - pad, w + pad * 2, h + pad * 2);
      if (q < 1) { g.globalAlpha = Math.min(1, q * 4) * (1 - q); g.strokeStyle = '#C0FF70'; g.lineWidth = 1.5; g.strokeRect(x, y, w, h); }
    }
    g.globalAlpha = 1;
  }

  function size() {
    var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    cols = W < 600 ? 4 : W < 1025 ? 6 : 8; rows = W < 600 ? 7 : W < 1025 ? 7 : 5;
  }
  function goal() { return clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - pin.offsetHeight)); }
  function mark(p) {
    var n = p < .22 ? 0 : p < .49 ? 1 : p < .76 ? 2 : 3;
    sec.style.setProperty('--p', p.toFixed(4));
    if (n === active) return; active = n;
    steps.forEach(function (s, i) { s.classList.toggle('is-on', i === n); s.classList.toggle('is-past', i < n); });
  }
  function frame() {
    raf = 0; if (!live || !seen) return;
    var to = goal(); cur += (to - cur) * .14; if (Math.abs(to - cur) < .0004) cur = to;
    mx += (tmx - mx) * .06; my += (tmy - my) * .06;
    draw(cur); mark(cur); raf = requestAnimationFrame(frame);
  }
  function setup() {
    live = !still.matches; sec.classList.toggle('is-live', live);
    if (live) { size(); cur = goal(); mark(cur); if (!raf) raf = requestAnimationFrame(frame); }
  }
  window.addEventListener('resize', function () { if (live) size(); });
  if (window.matchMedia('(hover: hover)').matches) pin.addEventListener('mousemove', function (e) { tmx = 1 - 2 * e.clientX / W; tmy = 1 - 2 * e.clientY / H; });
  if (still.addEventListener) still.addEventListener('change', setup);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && live && !raf) raf = requestAnimationFrame(frame); }).observe(sec);
  setup();
})();
