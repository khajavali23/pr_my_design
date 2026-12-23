/* PR CONMIX page "Strength, by the cube": concrete fills a mould, a press squeezes the cube while the grade climbs from M10
   to M30, more cubes stack into a wall, then every cube turns and together they show the real plant photo.
   Scroll progress p (0 to 1) drives it. Reduced motion or no JS: a normal block with the plant photo and the text. */
(function () {
  'use strict';
  var sec = document.querySelector('.js-pv-cube');
  if (!sec || !window.CSS || !CSS.supports('transform-style', 'preserve-3d')) return;
  var pin = sec.querySelector('.pv-cube-pin'), photo = sec.querySelector('.pv-cube-photo'), obj = sec.querySelector('.pv-cube-obj');
  var steps = [].slice.call(sec.querySelectorAll('.pv-cube-steps > li')), marks = [].slice.call(sec.querySelectorAll('.pv-cube-grades span'));
  var still = window.matchMedia('(prefers-reduced-motion: reduce)'), GRADES = [10, 15, 20, 25, 30], AR = 1300 / 867;
  var cubes = [], main = null, frameBox = null, up = null, low = null, label = null, whole = null, small = false;
  var W = 0, H = 0, c = 0, cols = 0, rows = 0, big = 1, ox = 0, oy = 0, cur = 0, live = false, seen = false, raf = 0, active = -1, grade = -1;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function io(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function box(cls, faces, to) {
    var b = document.createElement('div'); b.className = cls; b.f = {};
    faces.forEach(function (n) { var i = document.createElement('i'); i.className = 'is-' + n; b.appendChild(i); b.f[n] = i; });
    to.appendChild(b); return b;
  }
  // set the six sides of a box of width w, height h, depth d, centred on its own origin
  function shape(b, w, h, d) {
    var q = { front: [w, h, 'translateZ(' + d / 2 + 'px)'], back: [w, h, 'rotateY(180deg) translateZ(' + d / 2 + 'px)'], left: [d, h, 'rotateY(-90deg) translateZ(' + w / 2 + 'px)'], right: [d, h, 'rotateY(90deg) translateZ(' + w / 2 + 'px)'], top: [w, d, 'rotateX(90deg) translateZ(' + h / 2 + 'px)'], bottom: [w, d, 'rotateX(-90deg) translateZ(' + h / 2 + 'px)'] };
    Object.keys(b.f).forEach(function (n) { var s = b.f[n].style, v = q[n]; s.width = v[0] + 'px'; s.height = v[1] + 'px'; s.left = -v[0] / 2 + 'px'; s.top = -v[1] / 2 + 'px'; s.transform = v[2]; });
  }
  function build() {
    W = pin.clientWidth; H = pin.clientHeight; small = W < 1025; var phone = W < 768;
    cols = phone ? 4 : 6; rows = phone ? 5 : 4;
    c = Math.floor(small ? Math.min(W * .9 / cols, (H - 420) / rows) : Math.min(W * .58 / cols, H * .7 / rows));
    big = (small ? Math.min(W * .4, (H - 380) * .42) : Math.min(W * .22, H * .36)) / c;
    ox = small ? W / 2 : W * .965 - c * cols / 2; oy = small ? 385 + (H - 400) / 2 : H * .54;
    obj.textContent = ''; cubes = [];
    var pw = Math.max(c * cols, c * rows * AR), ph = pw / AR, fx = (pw - c * cols) * .28, fy = (ph - c * rows) / 2, url = 'url("' + (photo.currentSrc || photo.src) + '")';
    for (var r = rows - 1; r >= 0; r--) for (var k = 0; k < cols; k++) {
      var b = box('pv-cube-box', ['front', 'left', 'top', 'right'], obj), o = { b: b, r: r, k: k, n: cubes.length };
      shape(b, c + .6, c + .6, c + .6);
      ['front', 'left', 'top'].forEach(function (n, i) { b.f[n].style.backgroundPosition = ((r * 37 + k * 61 + i * 29) % 100) + '% ' + ((r * 53 + k * 23 + i * 47) % 100) + '%'; });
      b.f.right.style.background = url + ' ' + -(fx + k * c) + 'px ' + -(fy + r * c) + 'px / ' + pw + 'px ' + ph + 'px';
      if (r === rows - 1 && k === Math.floor(cols / 2)) main = o;
      cubes.push(o);
    }
    whole = document.createElement('i'); whole.className = 'pv-cube-whole'; whole.style.cssText = 'width:' + c * cols + 'px;height:' + c * rows + 'px;left:' + -c * cols / 2 + 'px;top:' + -c * rows / 2 + 'px;transform:translateZ(' + (c / 2 + 1.5) + 'px);background:' + url + ' ' + -fx + 'px ' + -fy + 'px / ' + pw + 'px ' + ph + 'px'; obj.appendChild(whole);   // one clean photo over the finished wall
    label = document.createElement('b'); label.style.fontSize = c * .38 + 'px'; main.b.f.front.appendChild(label); grade = -1;
    frameBox = box('pv-cube-frame', ['back', 'right', 'bottom', 'left', 'front', 'top'], obj); shape(frameBox, c * 1.03, c * 1.03, c * 1.03);
    up = box('pv-cube-plate', ['front', 'left', 'top'], obj); low = box('pv-cube-plate', ['front', 'left', 'top'], obj); shape(up, c * 1.45, c * .24, c * 1.45); shape(low, c * 1.45, c * .24, c * 1.45);
    var rod = document.createElement('u'); rod.style.cssText = 'width:' + c * .5 + 'px;height:' + c * (small ? .42 : 3) + 'px;left:' + -c * .25 + 'px;top:' + -c * (small ? .52 : 3.1) + 'px'; up.appendChild(rod);
  }
  function draw(p) {
    var fill = seg(p, -.03, .17), near = io(seg(p, .19, .26)), go = seg(p, .27, .45), away = io(seg(p, .47, .54)), back = io(seg(p, .5, .68)), turnAll = seg(p, .74, .91), face = io(seg(p, .76, .92));
    var plate = near * (1 - away), s = mix(big, 1, back) * (1 - .12 * Math.sin(turnAll * Math.PI)), rx = mix(-20, -14, back) * (1 - face), ry = (mix(34, 24, back) - 10 * Math.sin(seg(p, 0, .5) * Math.PI)) * (1 - face);
    var mx = (main.k - (cols - 1) / 2) * c, my = (main.r - (rows - 1) / 2) * c;
    obj.style.transform = 'translate3d(' + ox + 'px,' + oy + 'px,0) scale3d(' + s + ',' + s + ',' + s + ') rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translate3d(' + (-mx * (1 - back)).toFixed(2) + 'px,' + (-my * (1 - back)).toFixed(2) + 'px,0)';
    var squeeze = go * plate, gap = 1 + .09 * Math.sin(turnAll * Math.PI);

    cubes.forEach(function (o) {
      var own = o === main, t = own ? 1 : seg(p, .53 + .12 * o.n / cubes.length, .61 + .12 * o.n / cubes.length), drop = own ? 0 : -(1 - t * t) * (small ? c * 1.2 : H / s + c * 2);   // short drop on phones, so nothing crosses the text
      o.b.style.setProperty('--o', small ? clamp(t * 1.6).toFixed(2) : 1);
      var w = io(clamp(turnAll * 1.9 - .9 * (o.k + (rows - 1 - o.r)) / (cols + rows - 2)));
      o.b.style.transform = 'translate3d(' + ((o.k - (cols - 1) / 2) * c * gap).toFixed(2) + 'px,' + ((o.r - (rows - 1) / 2) * c * gap + drop).toFixed(2) + 'px,0) rotateY(' + (-90 * w).toFixed(2) + 'deg)' + (own ? ' scale3d(' + (1 + .012 * squeeze) + ',' + (1 - .02 * squeeze) + ',' + (1 + .012 * squeeze) + ')' : '');
      o.b.style.visibility = t > 0 ? 'visible' : 'hidden';
      o.b.f.right.style.visibility = w > 0 ? 'inherit' : 'hidden'; o.b.f.top.style.visibility = w >= 1 ? 'hidden' : 'inherit';
    });
    var f = main.b.f, cut = 'inset(' + (100 - 100 * fill).toFixed(1) + '% 0 0 0)';
    f.front.style.clipPath = f.left.style.clipPath = fill < 1 ? cut : 'none';
    f.top.style.transform = 'rotateX(90deg) translateZ(' + (c / 2 - (1 - fill) * c).toFixed(2) + 'px)'; f.top.style.filter = fill < 1 ? 'brightness(.72)' : 'none';
    frameBox.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)'; frameBox.style.visibility = p < .24 ? 'visible' : 'hidden'; frameBox.style.setProperty('--o', (1 - seg(p, .18, .23)).toFixed(2));
    var far = (1 - plate) * (small ? c * .3 : H / s * .9), rest = c * .62 - c * .01 * squeeze;
    up.style.transform = 'translate3d(' + mx + 'px,' + (my - rest - far).toFixed(2) + 'px,0)'; low.style.transform = 'translate3d(' + mx + 'px,' + (my + rest + far).toFixed(2) + 'px,0)';
    up.style.setProperty('--o', small ? plate.toFixed(2) : 1); low.style.setProperty('--o', small ? plate.toFixed(2) : 1); whole.style.opacity = seg(p, .92, .95).toFixed(2);
    up.style.visibility = low.style.visibility = plate > 0 ? 'visible' : 'hidden';
    var g = go <= 0 ? -1 : Math.min(4, Math.floor(go * 5));
    if (g !== grade) { grade = g; label.textContent = g < 0 ? '' : 'M' + GRADES[g]; marks.forEach(function (m, i) { m.classList.toggle('is-on', i <= g); }); }
    label.style.opacity = (1 - seg(p, .7, .76)).toFixed(2);
  }
  function goal() { return clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - pin.offsetHeight)); }
  function text(p) {
    var n = p < .22 ? 0 : p < .54 ? 1 : p < .8 ? 2 : 3;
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
    if (live) { build(); cur = goal(); draw(cur); text(cur); if (!raf) raf = requestAnimationFrame(frame); }
  }
  var last = window.innerWidth;
  window.addEventListener('resize', function () { if (!live || (window.innerWidth === last && window.innerWidth < 1025)) return; last = window.innerWidth; build(); draw(cur); });   // ignore the phone address bar
  if (still.addEventListener) still.addEventListener('change', setup);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && live && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '300px' }).observe(sec);
  setup();
})();
