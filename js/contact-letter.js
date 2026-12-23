/* Contact page "Write, call or visit": a letter writes itself, folds into an envelope, gets a wax seal, turns over to show
   the office address, and the view flies into the postage stamp to arrive at the door. Scroll progress p (0 to 1) drives it.
   Reduced motion or no JS: a normal block with the three ways to get in touch. */
(function () {
  'use strict';
  var sec = document.querySelector('.js-pv-letter');
  if (!sec || !window.CSS || !CSS.supports('transform-style', 'preserve-3d')) return;
  var $ = function (s) { return sec.querySelector(s); };
  var pin = $('.pv-letter-pin'), obj = $('.pl-obj'), letter = $('.pl-letter'), page = $('.pl-page'), env = $('.pl-env'), flap = $('.pl-flap'), seal = $('.pl-seal'), face = $('.pl-face'), view = $('.pl-view'), shadow = $('.pl-shadow');
  var steps = [].slice.call(sec.querySelectorAll('.pv-letter-steps li')), still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var panels = [], lines = [], addr = [].slice.call(sec.querySelectorAll('.pl-address span'));
  var W = 0, H = 0, ew = 0, eh = 0, ph = 0, ox = 0, oy = 0, small = false, cur = 0, live = false, seen = false, raf = 0, active = -1;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function io(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function out(t) { return 1 - Math.pow(1 - t, 3); }
  function mix(a, b, t) { return a + (b - a) * t; }

  [0, 1, 2].forEach(function (n) {                                  // one sheet cut into three panels, so it can fold
    var d = document.createElement('div'), f = document.createElement('div'), b = document.createElement('div');
    d.className = 'pl-panel'; f.className = 'pl-front'; b.className = 'pl-back'; f.appendChild(page.cloneNode(true)); d.appendChild(f); d.appendChild(b); letter.appendChild(d); panels.push(d);
    [].forEach.call(f.querySelectorAll('.pl-line'), function (l, i) { (lines[i] = lines[i] || []).push(l); });
  });
  page.remove();

  function size() {
    W = pin.clientWidth; H = pin.clientHeight; small = W < 1025;
    ew = Math.round(small ? Math.min(W * .84, (H - 330) * .95) : Math.min(W * .42, H * .74)); eh = Math.round(ew * .62); ph = Math.round(eh * .74);
    ox = small ? W / 2 : W * .69; oy = small ? 300 + (H - 300) * .5 : H * .53;
    sec.style.setProperty('--ew', ew + 'px'); sec.style.setProperty('--eh', eh + 'px'); sec.style.setProperty('--ph', ph + 'px');
  }
  function draw(p) {
    var write = seg(p, -.03, .2), fold = seg(p, .23, .35), come = io(seg(p, .3, .4)), slide = io(seg(p, .4, .48)), close = io(seg(p, .48, .55)), press = seg(p, .56, .6), turn = io(seg(p, .63, .72)), addrT = seg(p, .7, .76), fly = io(seg(p, .8, .94));
    var step = 1 / lines.length;
    lines.forEach(function (l, i) { var t = clamp((write - i * step) / step); l.forEach(function (e) { e.style.clipPath = 'inset(-20% ' + (100 - 108 * t).toFixed(1) + '% -30% -2%)'; }); });
    addr.forEach(function (e, i) { e.style.clipPath = 'inset(-20% ' + (100 - 108 * clamp(addrT * addr.length - i)).toFixed(1) + '% -30% -2%)'; });

    // letter: lower third folds up, upper third folds down over it, then it drops into the envelope
    var f1 = io(seg(fold, 0, .55)), f2 = io(seg(fold, .4, 1)), ly = mix(mix(0, -eh * .82, io(seg(p, .28, .4))), eh * .02, slide);
    letter.style.transform = 'translate3d(0,' + ly.toFixed(1) + 'px,6px)';
    panels[0].style.transform = 'translate3d(0,' + -ph + 'px,0) rotateX(' + (-179 * f2).toFixed(2) + 'deg)';
    panels[1].style.transform = 'none';
    panels[2].style.transform = 'translate3d(0,' + ph + 'px,0) rotateX(' + (179.5 * f1).toFixed(2) + 'deg)';
    panels[0].style.setProperty('--sh', (.3 * Math.sin(f2 * Math.PI)).toFixed(3)); panels[2].style.setProperty('--sh', (.3 * Math.sin(f1 * Math.PI)).toFixed(3));
    letter.style.visibility = p > .6 ? 'hidden' : 'visible';

    env.style.transform = 'translate3d(0,' + (H * (1 - come)).toFixed(1) + 'px,0)'; env.style.visibility = come > 0 ? 'visible' : 'hidden';
    flap.style.transform = 'translateZ(' + mix(1, 15, close).toFixed(1) + 'px) rotateX(' + (180 * (1 - close)).toFixed(2) + 'deg)';
    seal.style.opacity = clamp(press * 4); seal.style.transform = 'translate3d(-50%,-50%,18px) scale(' + mix(2.3, 1, out(press)).toFixed(3) + ') rotate(' + mix(-30, -8, out(press)).toFixed(1) + 'deg)';

    var sc = mix(small ? .66 : .74, 1, io(seg(p, .28, .42))) * mix(1, 1.05, turn), down = mix(0, eh * .2, come) * (1 - close), knock = Math.sin(seg(p, .575, .62) * Math.PI) * -.02;
    var rx = mix(14, 24, seg(p, .2, .4)) * (1 - turn), ry = mix(-14, 0, seg(p, .1, .3)) + 180 * turn, rz = mix(5, -3, io(seg(p, .2, .5))) * (1 - fly);
    var x = ox, y = oy + down, s = sc * (1 + knock);
    // flight into the stamp: its centre moves to the middle of the screen while everything grows
    var sx = ew * .5 - ew * .145, sy = -eh * .5 + eh * .235, tw = ew * .19 * s, th = eh * .33 * s, T = small ? 375 : 0, end = Math.max(W / tw, (H - T) / th) * 1.12, g = Math.exp(fly * Math.log(end)), m = out(seg(p, .8, .9));
    var r = rz * Math.PI / 180, dx = (sx * Math.cos(r) - sy * Math.sin(r)) * s, dy = (sx * Math.sin(r) + sy * Math.cos(r)) * s;
    var px = mix(ox + dx, W / 2, m), py = mix(y + dy, (H + T) / 2, m);   // T: on phones the picture stops below the text
    if (fly > 0) { x = px - dx * g; y = py - dy * g; }
    obj.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + (s * g).toFixed(4) + ') rotateZ(' + rz.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    obj.style.visibility = fly >= 1 ? 'hidden' : 'visible'; env.classList.toggle('is-turned', turn >= 1); face.style.opacity = small ? 1 - seg(fly, .6, .9) : 1;
    if (fly > 0) {                                                  // the stamp picture, redrawn sharp at every size
      var a = Math.max(0, px - tw * g / 2), b = Math.max(T * m, py - th * g / 2), c = Math.min(W, px + tw * g / 2), d = Math.min(H, py + th * g / 2);
      view.style.cssText = 'visibility:visible;left:' + a + 'px;top:' + b + 'px;width:' + (c - a) + 'px;height:' + (d - b) + 'px;transform:rotate(' + (fly < .9 ? rz.toFixed(2) : 0) + 'deg)';
    } else view.style.cssText = 'visibility:hidden';
    shadow.style.opacity = (come * (1 - fly * 3) * .5).toFixed(3); shadow.style.transform = 'translate3d(' + (ox - ew / 2) + 'px,' + (oy + down + eh * .56) + 'px,0)';
    sec.style.setProperty('--shade', small ? 0 : seg(p, .86, .93).toFixed(3)); sec.classList.toggle('is-photo', !small && p > .885);
    sec.style.setProperty('--copy', (1 - seg(p, .8, .83) + seg(p, .9, .93)).toFixed(3));
  }
  function goal() { return clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - pin.offsetHeight)); }
  function text(p) {
    var n = p < .4 ? 0 : p < .86 ? 1 : 2;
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
    if (live) { size(); cur = goal(); draw(cur); text(cur); if (!raf) raf = requestAnimationFrame(frame); }
  }
  var last = window.innerWidth;
  window.addEventListener('resize', function () { if (!live || (window.innerWidth === last && window.innerWidth < 1025)) return; last = window.innerWidth; size(); draw(cur); });   // ignore the phone address bar
  if (still.addEventListener) still.addEventListener('change', setup);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && live && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '300px' }).observe(sec);
  setup();
})();
