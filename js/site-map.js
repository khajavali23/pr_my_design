/* Farmland & Villa Projects "One map, two places": a folded paper map opens on the real plan drawing, a survey line
   crosses it and the drawing becomes the place, then the map folds, turns over and opens on the second project.
   Scroll progress p (0 to 1) drives everything. The Dyuloka drawing was aligned to the aerial, so roads stay put.
   Reduced motion or no JS: a normal block with the four pictures in a grid. */
(function () {
  'use strict';
  var sec = document.querySelector('.js-pv-map');
  if (!sec || !window.CSS || !CSS.supports('transform-style', 'preserve-3d')) return;
  var pin = sec.querySelector('.pv-map-pin'), stage = sec.querySelector('.pv-map-stage'), sheet = sec.querySelector('.pv-map-sheet');
  var steps = [].slice.call(sec.querySelectorAll('.pv-map-steps li')), pics = steps.map(function (s) { return s.querySelector('img'); });
  var pins = [].slice.call(sec.querySelectorAll('.pv-map-pins span')), line = sec.querySelector('.pv-map-line');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var AR = 1920 / 1078, FOCUS = [.92, .92, .3, 1];                 // which part shows when the sheet is squarer (phones)
  var cols = 6, rows = 2, w = 0, h = 0, W = 0, H = 0, crop = 1, panels = [], shown = -1, cur = 0, live = false, seen = false, raf = 0, active = -1;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function io(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function el(c, to) { var e = document.createElement('i'); e.className = c; to.appendChild(e); return e; }

  function build() {
    sheet.textContent = ''; panels = []; shown = -1;
    var small = window.innerWidth < 768; cols = small ? 4 : 6;
    var box = stage.getBoundingClientRect(), ar = small ? 1 : AR;
    W = Math.min(box.width * (window.innerWidth < 1025 ? .9 : 1), box.height * ar); w = Math.round(W / cols); W = w * cols; h = Math.round(W / ar / rows); H = h * rows;
    crop = Math.min(1, ar / AR);
    sheet.style.width = W + 'px'; sheet.style.height = H + 'px';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var e = el('pv-map-panel', sheet), o = { e: e, r: r, c: c, plan: el('pv-map-plan', e), photo: el('pv-map-photo', e), shade: el('pv-map-fold', e) };
      e.style.width = w + .5 + 'px'; e.style.height = h + .5 + 'px'; panels.push(o);
    }
    pins.forEach(function (s) {
      var x = (+s.getAttribute('data-x') - FOCUS[+s.getAttribute('data-map') ? 2 : 0] * (1 - crop)) / crop;
      s.style.left = x * 100 + '%'; s.style.top = +s.getAttribute('data-y') * 100 + '%'; s.hidden = x < .04 || x > .96;
    });
  }
  function paint(m) {                                               // m = 0 Dyuloka, 1 Ursava
    if (m === shown) return; shown = m;
    panels.forEach(function (o) {
      [[o.plan, m * 2], [o.photo, m * 2 + 1]].forEach(function (l) {
        var full = W / crop, x = FOCUS[l[1]] * (full - W);
        l[0].style.backgroundImage = 'url("' + (pics[l[1]].currentSrc || pics[l[1]].src) + '")';
        l[0].style.backgroundSize = full + 'px ' + H + 'px';
        l[0].style.backgroundPosition = -(x + o.c * w) + 'px ' + -o.r * h + 'px';
      });
    });
  }

  function draw(p) {
    // open = 0 folded, 1 flat; first and second map share the same movement
    var m = p < .5 ? 0 : 1, open = m ? seg(p, .52, .68) : seg(p, -.075, .17) * (1 - seg(p, .41, .5)), scan = m ? seg(p, .75, .93) : seg(p, .2, .36);
    paint(m);
    var a = (1 - io(clamp(open / .68))) * 1.42, b = (1 - io(clamp((open - .5) / .5))) * 180;   // strip fold, then the lower half swings down
    var ca = Math.cos(a), sa = Math.sin(a), wide = w * cols * ca, tall = b > 90 ? h : h + h * Math.cos(b * Math.PI / 180);
    var flat = io(open), rise = io(scan), turn = (m ? -1 : 1) * io(m ? 1 - seg(p, .5, .56) : seg(p, .455, .5)) * 90;
    sheet.style.transform = 'translate3d(' + (W - wide) / 2 + 'px,' + (H - tall) / 2 + 'px,0)';
    stage.style.setProperty('--rx', (46 - 14 * flat - 28 * rise).toFixed(2) + 'deg');
    stage.style.setProperty('--rz', (-24 + 14 * flat + 9 * rise).toFixed(2) + 'deg');
    stage.style.setProperty('--ry', turn.toFixed(2) + 'deg');
    stage.style.setProperty('--sc', (1.12 - .22 * flat + .1 * rise).toFixed(3));
    panels.forEach(function (o) {
      var odd = o.c % 2, x = o.c * w * ca, z = odd ? -w * sa : 0;
      o.e.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,' + z.toFixed(2) + 'px) rotateY(' + ((odd ? -a : a) * 57.2958).toFixed(3) + 'deg)' + (o.r ? ' translate3d(0,' + h + 'px,' + (b > 1 ? -1 : 0) + 'px) rotateX(' + b.toFixed(2) + 'deg)' : '');
      o.e.style.visibility = o.r && b > 91 ? 'hidden' : 'visible';
      o.shade.style.opacity = Math.min(1, (odd ? .42 : .08) * Math.min(1, a * 1.4) + (o.r ? .55 * Math.sin(Math.min(90, b) * Math.PI / 180) : 0)).toFixed(3);
      o.photo.style.clipPath = 'inset(0 ' + (100 - 100 * clamp(scan * cols - o.c)).toFixed(2) + '% 0 0)';
      o.photo.style.visibility = scan * cols > o.c ? 'visible' : 'hidden';
    });
    line.style.left = scan * 100 + '%'; line.style.opacity = scan > 0 && scan < 1 ? 1 : 0;
    var on = m ? seg(p, .69, .72) * (1 - seg(p, .75, .78)) : seg(p, .355, .375) * (1 - seg(p, .405, .42));
    pins.forEach(function (s) { s.style.opacity = +s.getAttribute('data-map') === m ? on : 0; });
  }

  function goal() { return clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - pin.offsetHeight)); }
  function text(p) {
    var n = p < .28 ? 0 : p < .5 ? 1 : p < .84 ? 2 : 3;
    if (n === active) return; active = n;
    steps.forEach(function (e, i) { e.classList.toggle('is-on', i === n); });
  }
  function frame() {
    raf = 0; if (!live || !seen) return;
    var to = goal(), d = to - cur; cur += d * .13; if (Math.abs(d) < .0004) cur = to;
    if (d || active < 0 || shown < 0) { draw(cur); text(cur); }
    raf = requestAnimationFrame(frame);
  }
  function setup() {
    live = !still.matches; sec.classList.toggle('is-live', live);
    if (live) { build(); cur = goal(); draw(cur); text(cur); if (!raf) raf = requestAnimationFrame(frame); }
  }
  var last = window.innerWidth;
  window.addEventListener('resize', function () { if (!live || (window.innerWidth === last && window.innerWidth < 1025)) return; last = window.innerWidth; build(); draw(cur); });   // ignore the phone address bar
  if (still.addEventListener) still.addEventListener('change', setup);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && live && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '300px' }).observe(sec);
  setup();
})();
