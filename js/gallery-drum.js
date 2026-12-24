/* Gallery page "All in one mix": the gallery photos wrap around the body of the PR Ventures tipper truck, then lift off as a drum
   and turns, then unrolls into a flat wall of nine pictures. Photos are read from the gallery grid below, so new ones join in.
   Scroll progress p (0 to 1) drives it. Reduced motion or no JS: a normal block with the truck photo and the text. */
(function () {
  'use strict';
  var sec = document.querySelector('.js-pv-drum'), src = [].slice.call(document.querySelectorAll('.pj-gallery .pj-thumb img'));
  if (!sec || src.length < 9 || !window.CSS || !CSS.supports('transform-style', 'preserve-3d')) return;
  var pin = sec.querySelector('.pv-drum-pin'), truck = sec.querySelector('.pv-drum-truck'), obj = sec.querySelector('.pv-drum-obj');
  var steps = [].slice.call(sec.querySelectorAll('.pv-drum-steps li')), still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ROWS = 9, TURNS = 13, DRUM = { x: .67, y: .41, len: .5 };     // DRUM: where the tipper body sits in the truck photo
  var tiles = [], W = 0, H = 0, t = 0, h = 0, R = 0, ox = 0, oy = 0, box = null, cur = 0, live = false, seen = false, raf = 0, active = -1;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function io(v) { return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; }
  function soft(v) { return v * v * (3 - 2 * v); }
  function mix(a, b, v) { return a + (b - a) * v; }

  function make() {
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < 3; c++) {
      var e = document.createElement('div'), im = document.createElement('img'), s = document.createElement('i');
      e.className = 'pv-drum-tile'; im.alt = ''; im.src = src[(r * 3 + c) % 9].getAttribute('src'); e.appendChild(im); e.appendChild(s); obj.appendChild(e);
      tiles.push({ e: e, s: s, r: r, c: c });
    }
  }
  function size() {
    W = pin.clientWidth; H = pin.clientHeight; var small = W < 1025, phone = W < 768;
    t = small ? Math.min(W * .92 / 3, (H - 400) / (phone ? 3 : 2.1)) : Math.min(W * .6 / 3, H * .72 / 2);
    h = phone ? t : t * 2 / 3; R = ROWS * h / (2 * Math.PI);
    ox = small ? W / 2 : W * .97 - t * 1.5; oy = small ? 350 + (H - 380) / 2 : H * .53;
    box = { w: truck.offsetWidth, h: truck.offsetHeight, x: truck.offsetLeft, y: truck.offsetTop };
    tiles.forEach(function (o) { o.e.style.width = t + 'px'; o.e.style.height = h + 'px'; o.e.style.transformOrigin = '50% 50%'; });
  }
  function draw(p) {
    var wrap = seg(p, .07, .15), lift = io(seg(p, .12, .32)), u = io(seg(p, .66, .88)), k = Math.max(1e-4, 1 - u);
    var turn = TURNS * soft(seg(p, .04, .7)), taper = 15 * (1 - u), helix = .3 * (1 - soft(seg(p, .58, .72)));
    truck.style.transform = 'scale(' + (1 + .03 * seg(p, 0, .3)).toFixed(4) + ')'; truck.style.transformOrigin = DRUM.x * 100 + '% ' + DRUM.y * 100 + '%';
    truck.style.opacity = (1 - seg(p, .17, .29)).toFixed(3);
    var s0 = box.w * DRUM.len / (t * 3), x = mix(box.x + box.w * DRUM.x, ox, lift), y = mix(box.y + box.h * DRUM.y, oy, lift);
    var swing = Math.sin(seg(p, .3, .66) * Math.PI);
    obj.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + mix(s0 * (1 + .03 * seg(p, 0, .3)), .88 + .12 * u, lift).toFixed(4) + ') rotateZ(' + (mix(1, -9, lift) * (1 - u)).toFixed(2) + 'deg) rotateY(' + ((mix(0, -16, lift) + 26 * swing) * (1 - u)).toFixed(2) + 'deg)';
    obj.style.visibility = wrap > 0 ? 'visible' : 'hidden';
    var step = 2 * Math.PI / ROWS;
    tiles.forEach(function (o) {
      var off = o.r - turn + (o.c - 1) * helix; off = ((off + 4.5) % ROWS + ROWS) % ROWS - 4.5;
      var a = off * step * k, rk = R / k, ty = rk * Math.sin(a), z = rk * (Math.cos(a) - 1) + R * (1 - u), side = o.c - 1;
      // outer rings lean in towards the axis, like the ends of a mixer drum
      o.e.style.transform = 'translate3d(' + ((side - .5) * t).toFixed(2) + 'px,' + (ty - h / 2).toFixed(2) + 'px,' + z.toFixed(2) + 'px) rotateX(' + (-a * 57.2958).toFixed(3) + 'deg)' +
        (side ? ' translateX(' + -side * t / 2 + 'px) rotateY(' + (side * taper).toFixed(2) + 'deg) translateX(' + side * t / 2 + 'px)' : '');
      var on = clamp(wrap * 3 - o.c * .9) * (Math.abs(off) > 1.6 ? 1 - (W < 1025 ? seg(u, .06, .3) : seg(u, .45, .95)) : 1);   // sooner on phones, so nothing passes behind the text
      o.e.style.opacity = on.toFixed(3); o.e.style.visibility = on > .004 ? 'visible' : 'hidden';
      o.s.style.opacity = (.72 * (1 - Math.max(0, Math.cos(a))) * (1 - u)).toFixed(3);
    });
  }
  function goal() { return clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - pin.offsetHeight)); }
  function text(p) {
    var n = p < .24 ? 0 : p < .72 ? 1 : 2;
    if (n === active) return; active = n; steps.forEach(function (e, i) { e.classList.toggle('is-on', i === n); });
  }
  function frame() {
    raf = 0; if (!live || !seen) return;
    var to = goal(), d = to - cur; cur += d * .13; if (Math.abs(d) < .0004) cur = to;
    if (d) { draw(cur); text(cur); }
    raf = requestAnimationFrame(frame);
  }
  function setup() {
    live = !still.matches; sec.classList.toggle('is-live', live);
    if (live) { if (!tiles.length) make(); size(); cur = goal(); draw(cur); text(cur); if (!raf) raf = requestAnimationFrame(frame); }
    else { truck.style.transform = ''; truck.style.opacity = ''; }
  }
  var last = window.innerWidth;
  window.addEventListener('resize', function () { if (!live || (window.innerWidth === last && window.innerWidth < 1025)) return; last = window.innerWidth; size(); draw(cur); });   // ignore the phone address bar
  if (still.addEventListener) still.addEventListener('change', setup);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && live && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '300px' }).observe(sec);
  setup();
})();
