/* ==========================================================================
   PR Ventures – static replica · main.js (shared by every page)
   Re-implements the reference's interactions without jQuery/Elementor:
   1. Scroll-in animations          7. FAQ accordion
   2. Counters                      8. Property-values tabs (+ mobile accordion)
   3. Mobile drawer                 9. Swiper sliders (testimonials, team, blog)
   4. Magnetic button              10. Marquees
   5. Video popup                  11. Scroll-to-top
   6. Projects accordion          12. Background video (YouTube)
                                  13. Scroll parallax (Elementor motion effect)
                                  14. Project archive (filter + pagination)
                                  15. Nested tabs (project details; mobile accordion)
                                  16. Image lightbox (Elementor slideshow)
                                  17. Post share links
                                  18. Comment + contact forms (validation only)
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.remove('no-js');
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* 1. Scroll-in animations (Elementor "animated-fast", 0.75s) ------------ */
  function initReveal() {
    var items = $$('[data-anim]');
    var show = function (el) {
      var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
      if (delay) el.style.animationDelay = delay + 'ms';
      el.classList.add('animated');
    };
    if (!('IntersectionObserver' in window)) { items.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* 2. Counters (duration 2000ms, delimiter ",") ------------------------- */
  function formatNumber(value, decimals) {
    var fixed = value.toFixed(decimals);
    var parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function runCounter(el) {
    var to = parseFloat(el.getAttribute('data-to'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var duration = parseInt(el.getAttribute('data-duration') || '2000', 10);
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      el.textContent = formatNumber(to * p, decimals);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function initCounters() {
    var counters = $$('.at-counter-number[data-to]');
    if (!('IntersectionObserver' in window)) { counters.forEach(runCounter); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); }
      });
    });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* 3. Mobile drawer (html.mobile-nav-active, sub-menu slide 400ms) ------- */
  function slide(el, open, duration) {
    el.style.overflow = 'hidden';
    el.style.transition = 'height ' + duration + 'ms ease';
    if (open) {
      el.style.display = 'block';
      var h = el.scrollHeight;
      el.style.height = '0px';
      el.offsetHeight; // reflow
      el.style.height = h + 'px';
    } else {
      el.style.height = el.scrollHeight + 'px';
      el.offsetHeight;
      el.style.height = '0px';
    }
    window.setTimeout(function () {
      if (!open) el.style.display = 'none';
      el.style.height = ''; el.style.overflow = ''; el.style.transition = '';
    }, duration);
  }
  function initDrawer() {
    var toggle = $('.menu-toggle');
    var close = $('.mobile-nav-close');
    var overlay = $('.atamisa-overlay');
    var flip = function (e) { if (e) e.preventDefault(); docEl.classList.toggle('mobile-nav-active'); };
    if (toggle) toggle.addEventListener('click', flip);
    if (close) close.addEventListener('click', flip);
    if (overlay) overlay.addEventListener('click', flip);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && docEl.classList.contains('mobile-nav-active')) flip();
    });
    $$('.mobile-navigation .menu-item-has-children > a').forEach(function (a) {
      var btn = document.createElement('button');
      btn.className = 'dropdown-toggle';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Toggle sub-menu');
      a.insertAdjacentElement('afterend', btn);
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var sub = btn.parentElement.querySelector(':scope > .sub-menu');
        var open = !btn.classList.contains('toggled-on');
        btn.classList.toggle('toggled-on', open);
        if (sub) slide(sub, open, 400);
      });
    });
  }

  /* 4. Magnetic button (±20px follow) ------------------------------------ */
  function initMagnetic() {
    $$('.movingButton').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = Math.max(-20, Math.min(20, e.clientX - r.left - r.width / 2));
        var y = Math.max(-20, Math.min(20, e.clientY - r.top - r.height / 2));
        btn.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = 'translate3d(0px, 0px, 0px)'; });
    });
  }

  /* 5. Video popup (YouTube, autoplay) ----------------------------------- */
  function initVideoPopup() {
    var box = $('#videoLightbox');
    if (!box) return;
    var frame = $('.video-lightbox-frame', box);
    var open = function (id) {
      frame.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id + '?autoplay=1" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe>';
      box.classList.add('open');
      box.setAttribute('aria-hidden', 'false');
    };
    var shut = function () {
      box.classList.remove('open');
      box.setAttribute('aria-hidden', 'true');
      window.setTimeout(function () { frame.innerHTML = ''; }, 300);
    };
    $$('[data-video]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); open(a.getAttribute('data-video')); });
    });
    $('.video-lightbox-close', box).addEventListener('click', shut);
    $('.video-lightbox-bg', box).addEventListener('click', shut);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) shut(); });
  }

  /* 6. Projects accordion (project-style-4) ------------------------------ */
  function initProjects() {
    var items = $$('.project-item');
    if (!items.length) return;
    var content = function (item) { return item.querySelector('.project-content'); };
    var openItem = function (item) {
      var c = content(item);
      c.style.height = 'auto';
      var h = c.scrollHeight;
      c.style.height = '0px';
      c.offsetHeight;
      c.style.height = h + 'px';
      item.classList.add('active');
      c.addEventListener('transitionend', function done(e) {
        if (e.propertyName !== 'height') return;
        c.removeEventListener('transitionend', done);
        if (item.classList.contains('active')) c.style.height = 'auto';
      });
    };
    var closeItem = function (item) {
      var c = content(item);
      c.style.height = c.scrollHeight + 'px';
      c.offsetHeight;
      c.style.height = '0px';
      item.classList.remove('active');
    };
    var active = items.filter(function (i) { return i.classList.contains('active'); })[0];
    if (active) content(active).style.height = 'auto'; else openItem(items[0]);
    items.forEach(function (item) {
      item.addEventListener('click', function () {
        if (item.classList.contains('active')) return;
        items.filter(function (i) { return i.classList.contains('active'); }).forEach(closeItem);
        openItem(item);
      });
      $$('a', item).forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.stopPropagation();
          var href = a.getAttribute('href');
          if (href && href !== '#') { e.preventDefault(); window.open(href, '_blank'); }
        });
      });
    });
  }

  /* 7. FAQ accordion (first open, one at a time, 400ms) ------------------ */
  function initFaq() {
    var items = $$('.faq-item');
    var setOpen = function (item, open) {
      var body = item.querySelector('.faq-body');
      var btn = item.querySelector('.faq-title');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        item.classList.add('open');
        body.style.height = '0px';
        body.offsetHeight;
        body.style.height = body.scrollHeight + 'px';
      } else {
        body.style.height = body.scrollHeight + 'px';
        body.offsetHeight;
        body.style.height = '0px';
        item.classList.remove('open');
      }
      window.setTimeout(function () { if (item.classList.contains('open')) body.style.height = 'auto'; }, 400);
    };
    items.forEach(function (item) {
      var body = item.querySelector('.faq-body');
      if (item.classList.contains('open')) body.style.height = 'auto';
      item.querySelector('.faq-title').addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        items.forEach(function (other) { if (other !== item && other.classList.contains('open')) setOpen(other, false); });
        setOpen(item, !isOpen);
      });
    });
  }

  /* 8. Property-values tabs --------------------------------------------- */
  function initTabs() {
    var wrap = $('.value-tabs');
    if (!wrap) return;
    var tabs = $$('.value-tab', wrap);
    var panels = $$('.value-panel', wrap);
    var select = function (index) {
      tabs.forEach(function (t) {
        var on = parseInt(t.getAttribute('data-index'), 10) === index;
        t.classList.toggle('active', on);
        if (t.getAttribute('role') === 'tab') {
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.setAttribute('tabindex', on ? '0' : '-1');
        }
      });
      panels.forEach(function (p, i) { p.classList.toggle('active', i === index); });
    };
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { select(parseInt(t.getAttribute('data-index'), 10)); });
    });
    var heading = $('.value-tabs-heading', wrap);
    heading.addEventListener('keydown', function (e) {
      var list = $$('[role="tab"]', heading);
      var i = list.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var n = (i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length;
        list[n].focus();
        select(n);
      }
    });
  }

  /* 9. Sliders (Swiper 8.4.5; reference: autoplay 5000, speed 500, loop) - */
  function initSliders() {
    if (typeof Swiper === 'undefined') return;
    var pauseOnHover = function (swiper) {
      swiper.el.addEventListener('mouseenter', function () { swiper.autoplay.stop(); });
      swiper.el.addEventListener('mouseleave', function () { swiper.autoplay.start(); });
    };
    var base = { loop: true, speed: 500, watchSlidesProgress: true, autoplay: { delay: 5000, disableOnInteraction: true } };

    var t = $('.js-testimonials');
    if (t) {
      var ts = new Swiper(t, Object.assign({}, base, {
        slidesPerView: 1,
        spaceBetween: 30,
        navigation: { prevEl: '.testimonials-slider .at-swiper-prev', nextEl: '.testimonials-slider .at-swiper-next' }
      }));
      pauseOnHover(ts);
    }
    // Team: the theme applies Elementor's device values as Swiper min-width breakpoints
    // 767 / 880 / 1024 (measured on the reference). Pages may override them with
    // data-slides='{"<min-width>":[slidesPerView, spaceBetween], ...}'.
    $$('.js-team').forEach(function (team) {
      var cfg = { 0: [1.1, 15], 767: [2.3, 30], 880: [2.5, 30], 1024: [3, 30] };
      if (team.getAttribute('data-slides')) cfg = JSON.parse(team.getAttribute('data-slides'));
      var bps = {};
      Object.keys(cfg).forEach(function (k) { bps[k] = { slidesPerView: cfg[k][0], spaceBetween: cfg[k][1] }; });
      var tm = new Swiper(team, Object.assign({}, base, {
        slidesPerView: cfg[0][0],
        spaceBetween: cfg[0][1],
        breakpoints: bps
      }));
      pauseOnHover(tm);
    });
    var blog = $('.js-blog');
    if (blog) {
      var bl = new Swiper(blog, Object.assign({}, base, {
        slidesPerView: 1,
        spaceBetween: 30,
        breakpoints: { 767: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
      }));
      pauseOnHover(bl);
    }
    // Project details floor plans: 1 slide, gap 30, arrows; observer re-measures when its tab is shown
    var fp = $('.js-floorplans');
    if (fp) {
      var wrapFp = fp.parentNode;
      var fs = new Swiper(fp, Object.assign({}, base, {
        slidesPerView: 1,
        spaceBetween: 30,
        observer: true,
        observeParents: true,
        navigation: { prevEl: $('.pd-floor-prev', wrapFp), nextEl: $('.pd-floor-next', wrapFp) }
      }));
      pauseOnHover(fs);
    }
  }

  /* 10. Marquees: clone the item set so the loop never shows a gap ------- */
  function initMarquees() {
    $$('.at-scrolling').forEach(function (m) {
      var inner = $('.scrolling-inner', m);
      var wrapper = $('.scrolling-wrapper', m);
      if (!inner || !wrapper) return;
      var speed = m.getAttribute('data-speed') || '30';
      var mobile = m.getAttribute('data-speed-mobile');
      var apply = function () {
        var s = (mobile && window.matchMedia('(max-width: 767px)').matches) ? mobile : speed;
        $$('.scrolling-inner', m).forEach(function (el) { el.style.setProperty('--marquee-duration', s + 's'); });
      };
      // The reference renders several copies of the list side by side; each copy runs the same keyframe.
      var copies = Math.max(2, Math.ceil((window.innerWidth * 2) / Math.max(inner.scrollWidth, 1)) + 1);
      for (var i = 1; i < copies; i++) {
        var c = inner.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        wrapper.appendChild(c);
      }
      apply();
      window.addEventListener('resize', apply);
    });
  }

  /* 12. Background video (Elementor background_video_link: muted loop, cover) */
  function initBgVideo() {
    $$('.bg-video[data-youtube]').forEach(function (box) {
      var id = box.getAttribute('data-youtube');
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + id +
        '&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3';
      frame.setAttribute('allow', 'autoplay; encrypted-media');
      frame.setAttribute('tabindex', '-1');
      frame.title = 'Background video';
      var fit = function () {
        var w = box.offsetWidth, h = box.offsetHeight;
        if (w / h > 16 / 9) { frame.style.width = w + 'px'; frame.style.height = Math.ceil(w * 9 / 16) + 'px'; }
        else { frame.style.height = h + 'px'; frame.style.width = Math.ceil(h * 16 / 9) + 'px'; }
      };
      box.appendChild(frame);
      fit();
      window.addEventListener('resize', fit);
    });
  }

  /* 13. Scroll parallax: Elementor motion effect "translateY" on an element.
     progress p = (viewport height - parent top) / (viewport height + parent content height), 0-100,
     translateY = -(p - 50) * speed px. Active above 1024px only
     (reference devices: desktop, laptop, tablet_extra). */
  function initParallax() {
    var items = $$('[data-parallax]');
    if (!items.length) return;
    var mq = window.matchMedia('(min-width: 1025px)');
    var ticking = false;
    var update = function () {
      ticking = false;
      items.forEach(function (el) {
        if (!mq.matches) { el.style.transform = ''; return; }
        // Elementor: border-box top of the parent, but its content height (jQuery .height())
        var parent = el.parentElement, cs = getComputedStyle(parent), r = parent.getBoundingClientRect();
        var h = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        var vh = window.innerHeight;
        var p = Math.max(0, Math.min(100, (vh - r.top) / (vh + h) * 100));
        el.style.transform = 'translateY(' + (-(p - 50) * parseFloat(el.getAttribute('data-parallax'))) + 'px)';
      });
    };
    var request = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  /* 11. Scroll-to-top (visible after 50px, 600ms scroll) ----------------- */
  function initScrollTop() {
    var btn = $('.scrollup');
    if (!btn) return;
    var update = function () { btn.classList.toggle('activate', window.pageYOffset > 50); };
    window.addEventListener('scroll', update, { passive: true });
    update();
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      animateScroll(0, 600);
    });
  }

  /* Reference: $("html, body").animate({scrollTop: y}, ms) – jQuery "swing" easing, one scrollTop write per
     frame. <html> has scroll-behavior: smooth, so every write is itself smoothed (as on the reference). */
  var scrollAnim = null;
  function animateScroll(to, ms) {
    var root = document.scrollingElement || document.documentElement;
    var from = root.scrollTop, start = null, id = {};
    scrollAnim = id;
    var step = function (ts) {
      if (scrollAnim !== id) return;
      if (start === null) start = ts;
      var p = Math.min((ts - start) / ms, 1);
      root.scrollTop = from + (to - from) * (0.5 - Math.cos(p * Math.PI) / 2);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* 14. Project archive: filter form + pagination (reference: theme project.js, AJAX) --------------
     The reference requests the filtered/paged list from the server: it adds .preloader (shimmer
     placeholders) while waiting, swaps the list, pushes the URL and animates the window to the
     list top - 100px in 400ms. Here every project is already in the page; the state lives in the
     query string (?type=&location=&budget=&paged=) and the swap waits data-loading-ms (default
     1000ms, about the reference server's response time: 1.07–1.32s measured). */
  function initProjectArchive() {
    var root = $('.js-project-archive');
    if (!root) return;
    var KEYS = ['type', 'location', 'budget'];
    // Reference quirk: a query on type "apartment" lists Apartment Building before The Coral Villa
    // (every other term keeps the default order).
    var TERM_ORDER = { 'type=apartment': ['the-palm-residence', 'apartment-building', 'the-coral-villa', 'residential-building'] };
    var perPage = parseInt(root.getAttribute('data-per-page'), 10) || 6;
    var loadMs = parseInt(root.getAttribute('data-loading-ms') || '1000', 10);
    var form = $('.pj-filter-form', root), grid = $('.pj-grid', root), empty = $('.pj-empty', root);
    var pager = $('.pj-pagination', root), list = $('ul', pager);
    var base = form.getAttribute('action');
    var items = $$('.pj-grid-item', grid);
    var timer = null;

    var parse = function (search) {
      var q = new URLSearchParams(search), s = { paged: Math.max(1, parseInt(q.get('paged'), 10) || 1) };
      KEYS.forEach(function (k) { s[k] = q.get(k) || ''; });
      return s;
    };
    var href = function (s, page) {
      var q = [];
      KEYS.forEach(function (k) { if (s[k]) q.push(k + '=' + encodeURIComponent(s[k])); });
      if (page > 1) q.push('paged=' + page);
      return base + (q.length ? '?' + q.join('&') : '');
    };
    var render = function (s) {
      var found = items.filter(function (it) {
        return KEYS.every(function (k) { return !s[k] || it.getAttribute('data-' + k) === s[k]; });
      });
      KEYS.forEach(function (k) {
        var order = TERM_ORDER[k + '=' + s[k]];
        if (order) found.sort(function (a, b) { return order.indexOf(a.getAttribute('data-id')) - order.indexOf(b.getAttribute('data-id')); });
      });
      var pages = Math.ceil(found.length / perPage);
      var shown = found.slice((s.paged - 1) * perPage, s.paged * perPage);
      items.forEach(function (it) { it.hidden = true; });
      shown.forEach(function (it) { it.hidden = false; grid.appendChild(it); });
      grid.hidden = !shown.length;
      empty.hidden = !!shown.length;
      KEYS.forEach(function (k) { form.elements[k].value = s[k]; });
      // pagination (WordPress paginate_links: prev, numbers, next)
      pager.hidden = !shown.length || pages < 2;
      var li = [];
      if (s.paged > 1) li.push('<li><a class="prev page-numbers" href="' + href(s, s.paged - 1) + '" aria-label="Previous page"></a></li>');
      for (var n = 1; n <= pages; n++) {
        li.push(n === s.paged ? '<li><span aria-current="page" class="page-numbers current">' + n + '</span></li>'
                              : '<li><a class="page-numbers" href="' + href(s, n) + '">' + n + '</a></li>');
      }
      if (s.paged < pages) li.push('<li><a class="next page-numbers" href="' + href(s, s.paged + 1) + '" aria-label="Next page"></a></li>');
      list.innerHTML = li.join('');
    };
    var go = function (url, push) {
      window.clearTimeout(timer);
      root.classList.add('preloader');
      timer = window.setTimeout(function () {
        root.classList.remove('preloader');
        render(parse(url.indexOf('?') < 0 ? '' : url.slice(url.indexOf('?'))));
        if (push) { try { history.pushState(null, '', url); } catch (e) { /* file:// */ } }
        animateScroll(root.closest('.pj-archive').getBoundingClientRect().top + window.pageYOffset - 100, 400);
      }, loadMs);
    };

    root.addEventListener('click', function (e) {
      var a = e.target.closest('.pj-pagination a.page-numbers');
      if (!a) return;
      e.preventDefault();
      go(a.getAttribute('href'), true);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = { paged: 1 };
      KEYS.forEach(function (k) { s[k] = form.elements[k].value; });
      go(href(s, 1), true);
    });
    window.addEventListener('popstate', function () { go(location.pathname.split('/').pop() + location.search, false); });
    render(parse(location.search));
  }

  /* 15. Nested tabs (project details: Photos / Video / Floor Plans) --------
     Desktop: titles row above the panels. <768px CSS turns it into an accordion
     (each title ordered above its own panel); the behaviour stays the same. */
  function initNestedTabs() {
    $$('.js-pd-tabs').forEach(function (wrap) {
      var tabs = $$('[role="tab"]', wrap);
      var select = function (tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.setAttribute('tabindex', on ? '0' : '-1');
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          panel.hidden = !on;
          panel.classList.toggle('active', on);
        });
        if (focus) tab.focus();
      };
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(t, false); });
        t.addEventListener('keydown', function (e) {
          var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
          if (n === undefined) return;
          e.preventDefault();
          select(tabs[(n + tabs.length) % tabs.length], true);
        });
      });
    });
  }

  /* 16. Image lightbox (Elementor lightbox slideshow) ---------------------
     Every .js-lightbox is one slideshow of its a[href] images (loop duplicates excluded).
     Counter "n / total", fullscreen, zoom, share menu, close; arrows / ← → / Esc / swipe. */
  function initLightbox() {
    var groups = $$('.js-lightbox');
    if (!groups.length) return;
    var svg = function (d, vb) { return '<svg viewBox="' + (vb || '0 0 1000 1000') + '" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var ICON = {
      close: svg('M742 167L500 408 258 167C246 154 233 150 217 150 196 150 179 158 167 175 154 188 150 200 150 217 150 233 154 246 167 258L408 500 167 742C154 754 150 767 150 783 150 804 158 821 175 833 188 846 200 850 217 850 233 850 246 846 258 833L500 592 742 833C754 846 767 850 783 850 804 850 821 842 833 825 846 812 850 800 850 783 850 767 846 754 833 742L592 500 833 258C846 246 850 233 850 217 850 196 842 179 825 167 812 154 800 150 783 150 767 150 754 154 742 167Z'),
      share: svg('M946 383L667 133C642 112 604 129 604 162V292C391 292 154 354 63 573 34 646 25 729 25 804 25 834 25 875 25 900 25 925 50 921 54 900 104 650 333 617 604 617V742C604 775 642 792 667 771L946 521C987 483 987 421 946 383Z'),
      zoom: svg('M750 750L938 938M425 288V563M288 425H563M425 750C246 750 100 604 100 425 100 246 246 100 425 100 604 100 750 246 750 425 750 604 604 750 425 750Z" stroke="currentColor" stroke-width="70" fill="none'),
      expand: svg('M863 583C890 583 914 605 916 632L917 637V863L916 868C914 893 893 914 868 916L863 917H638L632 916C607 914 586 893 584 868L583 863 584 857C586 832 607 811 632 809L638 808H808V637L809 632C811 605 835 583 863 583ZM138 583C165 583 189 605 191 632L192 637V808H363C390 808 414 830 416 857L417 863C417 890 395 914 368 916L363 917H138C110 917 86 895 84 868L83 863V637C83 607 108 583 138 583ZM363 83C393 83 417 108 417 138 417 165 395 189 368 191L363 192H192V363C192 390 170 414 143 416L138 417C110 417 86 395 84 368L83 363V138C83 110 105 86 132 84L138 83H363ZM863 83C890 83 914 105 916 132L917 138V363C917 393 892 417 863 417 835 417 811 395 809 368L808 363V192H638C610 192 586 170 584 143L583 138C583 110 605 86 632 84L638 83H863Z'),
      prev: svg('M646 125C629 125 613 133 604 142L308 442C296 454 292 471 292 487 292 504 296 521 308 533L604 854C617 867 629 875 646 875 663 875 679 871 692 858 704 846 713 829 713 812 713 796 708 779 692 767L438 487 692 225C700 217 708 204 708 187 708 171 704 154 692 142 675 129 663 125 646 125Z'),
      next: svg('M696 533C708 521 713 504 713 487 713 471 708 454 696 446L400 146C388 133 375 125 354 125 338 125 325 129 313 142 300 154 292 171 292 187 292 204 296 221 308 233L563 492 304 771C292 783 288 800 288 817 288 833 296 850 308 863 321 871 338 875 354 875 371 875 388 867 400 854L696 533Z')
    };
    var box = document.createElement('div');
    box.className = 'at-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML =
      '<div class="at-lightbox-stage"><img alt=""></div>' +
      '<header class="at-lightbox-header"><span class="at-lightbox-counter"></span>' +
        '<button class="at-lightbox-tool" type="button" data-act="fullscreen" aria-label="Fullscreen">' + ICON.expand + '</button>' +
        '<button class="at-lightbox-tool" type="button" data-act="zoom" aria-label="Zoom">' + ICON.zoom + '</button>' +
        '<button class="at-lightbox-tool" type="button" data-act="share" aria-label="Share">' + ICON.share + '</button></header>' +
      '<div class="at-lightbox-share"></div>' +
      '<button class="at-lightbox-close" type="button" aria-label="Close (Esc)">' + ICON.close + '</button>' +
      '<button class="at-lightbox-arrow at-lightbox-prev" type="button" aria-label="Previous">' + ICON.prev + '</button>' +
      '<button class="at-lightbox-arrow at-lightbox-next" type="button" aria-label="Next">' + ICON.next + '</button>' +
      '<footer class="at-lightbox-footer"><div class="at-lightbox-title"></div></footer>';
    document.body.appendChild(box);
    var img = $('.at-lightbox-stage img', box), counter = $('.at-lightbox-counter', box),
        title = $('.at-lightbox-title', box), share = $('.at-lightbox-share', box);
    var items = [], index = 0, opener = null;
    var show = function (i) {
      index = (i + items.length) % items.length;
      var it = items[index];
      img.src = it.href; img.alt = it.title;
      counter.textContent = (index + 1) + ' / ' + items.length;
      title.textContent = it.title;
      box.classList.remove('zoomed', 'sharing');
      var page = encodeURIComponent(location.href), pic = encodeURIComponent(new URL(it.href, location.href).href);
      share.innerHTML =
        '<a href="https://www.facebook.com/sharer.php?u=' + page + '" target="_blank" rel="noopener">Share on Facebook</a>' +
        '<a href="https://twitter.com/intent/tweet?text=' + page + '" target="_blank" rel="noopener">Share on Twitter</a>' +
        '<a href="https://www.pinterest.com/pin/create/button/?url=' + page + '&amp;media=' + pic + '" target="_blank" rel="noopener">Pin it</a>' +
        '<a href="' + it.href + '" download>Download image</a>';
      // restart the zoom-in entrance
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    };
    var open = function (list, i, from) {
      items = list; opener = from;
      show(i);
      box.classList.add('open');
      box.setAttribute('aria-hidden', 'false');
      docEl.style.overflow = 'hidden';
      $('.at-lightbox-close', box).focus();
    };
    var close = function () {
      box.classList.remove('open', 'zoomed', 'sharing');
      box.setAttribute('aria-hidden', 'true');
      docEl.style.overflow = '';
      if (document.fullscreenElement) document.exitFullscreen();
      if (opener) opener.focus();
    };
    groups.forEach(function (g) {
      var links = $$('a[href]', g).filter(function (a) { return !a.closest('.swiper-slide-duplicate'); });
      var list = links.map(function (a) { return { href: a.getAttribute('href'), title: a.getAttribute('data-title') || '' }; });
      g.addEventListener('click', function (e) {
        var a = e.target.closest('a[href]');
        if (!a || !g.contains(a)) return;
        e.preventDefault();
        var href = a.getAttribute('href');
        var i = list.map(function (x) { return x.href; }).indexOf(href);
        open(list, Math.max(i, 0), a);
      });
    });
    $('.at-lightbox-close', box).addEventListener('click', close);
    $('.at-lightbox-prev', box).addEventListener('click', function () { show(index - 1); });
    $('.at-lightbox-next', box).addEventListener('click', function () { show(index + 1); });
    $$('.at-lightbox-tool', box).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var act = b.getAttribute('data-act');
        if (act === 'zoom') box.classList.toggle('zoomed');
        if (act === 'share') box.classList.toggle('sharing');
        if (act === 'fullscreen') {
          if (document.fullscreenElement) document.exitFullscreen();
          else if (box.requestFullscreen) box.requestFullscreen();
        }
      });
    });
    // click on the dark area (not the image or controls) closes, as in Elementor
    box.addEventListener('click', function (e) {
      if (box.classList.contains('sharing') && !share.contains(e.target)) { box.classList.remove('sharing'); return; }
      if (e.target === box || e.target.classList.contains('at-lightbox-stage')) close();
    });
    img.addEventListener('click', function () { if (box.classList.contains('zoomed')) box.classList.remove('zoomed'); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50 && !box.classList.contains('zoomed')) show(index + (dx < 0 ? 1 : -1));
    });
  }

  /* 17. Post share links (theme atamisa-social-share): append this page's URL to each sharer */
  function initPostShare() {
    $$('.js-share').forEach(function (a) { a.href = a.getAttribute('href') + encodeURIComponent(location.href); });
  }

  /* 18. Comment + contact forms: a static site has no form endpoint, so only the browser's field checks run */
  function initCommentForm() {
    $$('.js-comment-form, .js-contact-form').forEach(function (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); form.reportValidity(); });
    });
  }

  /* Business scroll story: maps scroll progress through the pinned section to --grow and --reveal.
     With WebGL it also draws both photos on a canvas: cursor ripple + RGB split, and a noise "boundary"
     a soft wave curtain that slides PR CONMIX over Real Estate. No WebGL → CSS version. */
  function initBizStory() {
    var sec = $('.js-bz-story');
    if (!sec) return;
    var mq = window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)');
    var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var state = sec.bzState = { grow: 0, reveal: 0 };   // exposed for debugging

    // letter-by-letter titles
    $$('.bz-layer-title', sec).forEach(function (h) {
      var i = 0;
      h.innerHTML = h.innerHTML.split(/(<br>)/).map(function (part) {
        if (part === '<br>') return part;
        var tmp = document.createElement('div'); tmp.innerHTML = part;
        return tmp.textContent.split(' ').map(function (word) {
          return '<span style="display:inline-block;white-space:nowrap">' + word.split('').map(function (ch) {
            return '<span class="bz-char" style="--i:' + (i++) + '">' + ch.replace('&', '&amp;') + '</span>';
          }).join('') + '</span>';
        }).join(' ');
      }).join('');
      h.classList.add('is-split');
    });

    // stat counters
    var counted = { a: false };
    var runCount = function () {
      $$('.bz-layer-a [data-count]', sec).forEach(function (el) {
        var to = +el.getAttribute('data-count'), pad = +(el.getAttribute('data-pad') || 0), t0 = performance.now();
        (function tick(now) {
          var k = clamp((now - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          el.textContent = pad ? String(v).padStart(pad, '0') : v;
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    };

    var update = function () {
      if (mq.matches) { sec.style.setProperty('--grow', 1); sec.style.setProperty('--reveal', 0); sec.classList.add('show-a', 'show-b'); return; }
      var r = sec.getBoundingClientRect();
      var p = clamp(-r.top / (sec.offsetHeight - window.innerHeight));
      state.grow = ease(clamp(p / .28));                 // 0–28%: frame opens
      state.reveal = ease(clamp((p - .48) / .26));       // 48–74%: the wave curtain crosses to PR CONMIX
      sec.style.setProperty('--grow', state.grow.toFixed(4));
      sec.style.setProperty('--reveal', state.reveal.toFixed(4));
      var a = state.grow > .85 && state.reveal < .5;
      sec.classList.toggle('show-a', a);
      sec.classList.toggle('show-b', state.reveal >= .5);
      if (a && !counted.a) { counted.a = true; runCount(); }
    };
    window.addEventListener('scroll', update, { passive: true });   // cheap: one rect read + two custom properties
    window.addEventListener('resize', update);
    update();
    if (!mq.matches) initBizGL(sec, state);
  }

  function initBizGL(sec, state) {
    var canvas = $('.bz-gl', sec);
    var gl = canvas && (canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false }) || canvas.getContext('experimental-webgl'));
    if (!gl) return;
    var srcs = $$('.bz-layer-img', sec).map(function (d) { return (d.style.backgroundImage.match(/url\(["']?([^"')]+)/) || [])[1]; });
    if (srcs.length < 2 || !srcs[0] || !srcs[1]) return;

    var vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    var fs = [
      'precision highp float;varying vec2 v;',
      'uniform sampler2D tA,tB;uniform vec2 res,rA,rB,mouse;uniform float grow,prog,time,hover;',
      'vec2 cover(vec2 uv,vec2 img){float s=max(res.x/img.x,res.y/img.y);vec2 sz=img*s;return (uv*res-(res-sz)*.5)/sz;}',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}',
      'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}',
      'vec3 samp(sampler2D t,vec2 uv,vec2 r,vec2 off){vec2 c=cover(uv,r);return vec3(texture2D(t,c+off).r,texture2D(t,c).g,texture2D(t,c-off).b);}',
      'void main(){',
      ' vec2 uv=v;uv.y=1.-uv.y;',
      ' float z=1.+(1.-grow)*.22;uv=(uv-.5)/z+.5;',                                   // zoom while the frame opens
      ' vec2 asp=vec2(res.x/res.y,1.);vec2 d=(uv-mouse)*asp;float dist=length(d);',
      ' float rip=smoothstep(.32,0.,dist)*hover;',                                     // soft cursor lens
      ' vec2 warp=-d/asp*rip*rip*.18+normalize(d+1e-5)/asp*rip*.0035*sin(dist*40.-time*3.);',
      ' vec2 uvw=uv+warp;vec2 off=normalize(d+1e-5)/asp*rip*rip*.004;',
      ' float pe=prog*prog*(3.-2.*prog);',                                             // smooth wave-curtain transition
      ' vec2 uvA=(uvw-.5)*.9+.5+vec2(-pe*.05,0.);',                                  // land drifts left (pre-zoomed so it never runs off the photo)
      ' vec2 uvB=(uvw-.5)*(.86+pe*.04)+.5+vec2((1.-pe)*.05,0.);',                    // concrete slides in and settles
      ' vec3 A=samp(tA,uvA,rA,off),B=samp(tB,uvB,rB,off);',
      ' float wave=sin(uv.y*3.2+time*.5)*.035+sin(uv.y*7.1-time*.35)*.012;',          // gentle curved edge, no noise
      ' float field=uv.x+wave+(uv.y-.5)*.12;',
      ' float edge=1.25-prog*1.5;',
      ' float m=smoothstep(edge-.035,edge+.035,field);',                              // soft feathered edge
      ' float sh=smoothstep(.14,0.,edge-field)*(1.-m);',                              // soft shadow cast on the land side
      ' vec3 col=mix(A*(1.-sh*.3*step(.001,prog)*step(prog,.999)),B,m);',
      ' float shade=mix(1.,.2,smoothstep(.72,.02,v.x))*mix(1.,.5,smoothstep(.45,0.,v.y))*mix(1.,.75,smoothstep(.8,1.,v.y));',
      ' col*=mix(1.,shade,grow);',
      ' col*=.94+.06*n(uv*res*.5+time);',                                              // film grain
      ' gl_FragColor=vec4(col,1.);}'
    ].join('\n');

    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
    var prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw gl.getProgramInfoLog(prog);
    } catch (e) { return; }
    gl.useProgram(prog);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['tA', 'tB', 'res', 'rA', 'rB', 'mouse', 'grow', 'prog', 'time', 'hover'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });

    var sizes = [], loaded = 0;
    var tex = function (unit, src, i) {
      var t = gl.createTexture(), img = new Image();
      img.onload = function () {
        try {
          gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        } catch (e) { return; }                       // e.g. opened from disk: keep the CSS version
        sizes[i] = [img.naturalWidth, img.naturalHeight];
        if (++loaded === 2) start();
      };
      img.src = src;
    };
    tex(0, srcs[0], 0); tex(1, srcs[1], 1);

    var mouse = { x: .5, y: .5, tx: .5, ty: .5, h: 0, th: 0 }, visible = false, running = false, t0 = performance.now();
    sec.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width; mouse.ty = (e.clientY - r.top) / r.height; mouse.th = 1;
    });
    sec.addEventListener('pointerleave', function () { mouse.th = 0; });

    var resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    var frame = function (now) {
      if (!visible) { running = false; return; }
      mouse.x += (mouse.tx - mouse.x) * .08; mouse.y += (mouse.ty - mouse.y) * .08; mouse.h += (mouse.th - mouse.h) * .05;
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform2f(U.mouse, mouse.x, mouse.y);
      gl.uniform1f(U.hover, mouse.h);
      gl.uniform1f(U.grow, state.grow);
      gl.uniform1f(U.prog, state.reveal);
      gl.uniform1f(U.time, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(frame);
    };
    var start = function () {
      gl.uniform1i(U.tA, 0); gl.uniform1i(U.tB, 1);
      gl.uniform2f(U.rA, sizes[0][0], sizes[0][1]); gl.uniform2f(U.rB, sizes[1][0], sizes[1][1]);
      sec.classList.add('has-gl');                    // show the canvas first so it has a size to measure
      resize(); window.addEventListener('resize', resize);
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible && !running) { running = true; requestAnimationFrame(frame); }
      }).observe(sec);
    };
  }

  function init() {
    initReveal();
    initCounters();
    initDrawer();
    initMagnetic();
    initVideoPopup();
    initProjects();
    initFaq();
    initTabs();
    initSliders();
    initMarquees();
    initScrollTop();
    initBgVideo();
    initParallax();
    initProjectArchive();
    initNestedTabs();
    initLightbox();
    initPostShare();
    initCommentForm();
    initBizStory();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
