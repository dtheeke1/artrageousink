/* Artrageous Ink — interactions. Works without the animation libraries; they only add motion. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = root.classList.contains('reduce');
  var G = window.gsap, ST = window.ScrollTrigger;
  var motion = !!(G && ST) && !reduce;
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  if (motion) { G.registerPlugin(ST); root.classList.add('anim', 'anim-ok'); } else { root.classList.remove('anim'); }

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    root.classList.add('lenis');
    lenis.on('scroll', ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); });
    G.ticker.lagSmoothing(0);
  }
  function scrollY() { return window.scrollY || window.pageYOffset; }

  /* ---------- header, menu, action bar ---------- */
  var head = document.querySelector('.head');
  var bar = document.querySelector('.actionbar');
  var lastY = 0;
  function onScroll() {
    var y = scrollY();
    if (head) {
      head.classList.toggle('solid', y > 40);
      head.classList.toggle('hide', y > 400 && y > lastY && !root.classList.contains('menu-open'));
    }
    if (bar) bar.classList.toggle('show', y > window.innerHeight * 0.6);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = document.querySelector('.burger');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
    var ov = document.getElementById('overlay'); if (ov) ov.setAttribute('aria-hidden', String(!open));
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger && burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100 && root.classList.contains('menu-open')) setMenu(false); });

  /* ---------- open now (Green Bay time) ---------- */
  var HOURS = { 1: [11, 19], 2: [11, 19], 3: [11, 19], 4: [11, 19], 5: [11, 19], 6: [11, 19] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function fmt(h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? 'pm' : 'am'); }
  try {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var m = {}; parts.forEach(function (p) { m[p.type] = p.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(m.weekday);
    var mins = (parseInt(m.hour, 10) % 24) * 60 + parseInt(m.minute, 10);
    var today = HOURS[day];
    var open = !!today && mins >= today[0] * 60 && mins < today[1] * 60;
    var text;
    if (open) text = 'Open now, until ' + fmt(today[1]);
    else if (today && mins < today[0] * 60) text = 'Closed, opens today at ' + fmt(today[0]);
    else { var d = day, s = 0; do { d = (d + 1) % 7; s++; } while (!HOURS[d] && s < 7); text = 'Closed, opens ' + (s === 1 ? 'tomorrow' : DAYS[d]) + ' at ' + fmt(HOURS[d][0]); }
    document.querySelectorAll('[data-status]').forEach(function (el) { el.textContent = text; el.classList.add(open ? 'open' : 'closed'); });
    document.querySelectorAll('.hours tr[data-day="' + day + '"]').forEach(function (tr) { tr.classList.add('today'); });
  } catch (e) {}

  /* ---------- hero video ---------- */
  var hv = document.querySelector('.hero-bg video'), vt = document.querySelector('.vid-toggle');
  if (hv) {
    var lab = function () {};
    if (reduce) { hv.removeAttribute('autoplay'); hv.pause(); }
    else { var pp = hv.play(); if (pp && pp.catch) pp.catch(lab); }
    hv.addEventListener('play', lab); hv.addEventListener('pause', lab);
    if (vt) vt.addEventListener('click', function () { hv.paused ? hv.play() : hv.pause(); });
    lab();
  }


  /* ---------- artist aftercare tabs ---------- */
  document.querySelectorAll('.ac-tabs').forEach(function (bar) {
    var tabs = [].slice.call(bar.querySelectorAll('.ac-tab'));
    function pick(t) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); } });
    });
  });

  /* ---------- hero: film plays once, music fades with it ---------- */
  var heroEl = document.querySelector('.hero'), music = document.querySelector('.hero-music'), sb = document.querySelector('.sound-btn');
  if (hv && heroEl && !reduce) {
    var FADE = 2.5, ended = false, actx = null, gain = null;
    var wantSound = store.get('ai-sound') !== 'off';
    function ensureGraph() {
      if (actx || !music) return;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        actx = new AC(); gain = actx.createGain(); gain.gain.value = 0;
        actx.createMediaElementSource(music).connect(gain); gain.connect(actx.destination);
      } catch (e) { actx = null; }
    }
    function ramp(to, secs) {
      if (gain) { var t = actx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(to, t + secs); }
      else if (music) music.volume = to;
    }
    function setBtn(on) { if (!sb) return; sb.setAttribute('aria-pressed', on ? 'true' : 'false'); sb.querySelector('.lbl').textContent = on ? 'Sound off' : 'Sound on'; }
    function startMusic(fromClick) {
      if (!music || ended) return Promise.reject();
      ensureGraph();
      var ready = actx && actx.state !== 'running' ? Promise.race([actx.resume(), new Promise(function (r) { setTimeout(r, 400); })]) : Promise.resolve();
      return Promise.resolve(ready).then(function () {
        if (actx && actx.state !== 'running') throw new Error('blocked');
        try { music.currentTime = Math.min(hv.currentTime || 0, (music.duration || 999) - .1); } catch (e) {}
        return music.play();
      }).then(function () { ramp(1, fromClick ? .6 : 1.2); setBtn(true); }, function (e) { music.pause(); setBtn(false); throw e; });
    }
    function stopMusic() { if (!music) return; ramp(0, .4); setTimeout(function () { music.pause(); }, 450); setBtn(false); }
    function endFilm() {
      if (ended) return; ended = true;
      heroEl.classList.add('film-done');
      if (music && !music.paused) { ramp(0, FADE); setTimeout(function () { music.pause(); }, FADE * 1000 + 100); }
      if (sb) sb.classList.add('gone');
    }
    hv.addEventListener('timeupdate', function () { if (hv.duration && hv.currentTime >= hv.duration - FADE) endFilm(); });
    hv.addEventListener('ended', endFilm);
    if (music && sb) {
      sb.hidden = false; setBtn(false);
      sb.addEventListener('click', function () {
        if (music.paused) { wantSound = true; store.set('ai-sound', 'on'); startMusic(true).catch(function () {}); }
        else { wantSound = false; store.set('ai-sound', 'off'); stopMusic(); }
      });
      // try sound right away; most browsers block it until a tap, which is fine: the button stays
      var tryAuto = function () { if (wantSound && music.paused && !ended) startMusic(false).catch(function () { setBtn(false); }); };
      if (!hv.paused) tryAuto(); else hv.addEventListener('playing', tryAuto, { once: true });
    }
    window.__heroRestart = function () { try { hv.currentTime = 0; } catch (e) {} if (music && !music.paused) { try { music.currentTime = 0; } catch (e) {} } };
  }

  /* ---------- fit the hero wordmark to the screen width ---------- */
  var mega = document.querySelector('.hero .mega');
  function fit() {
    if (!mega) return;
    mega.style.fontSize = '';
    var avail = mega.parentNode.clientWidth - parseFloat(getComputedStyle(mega.parentNode).paddingLeft) * 2;
    var fs = parseFloat(getComputedStyle(mega).fontSize), w = mega.scrollWidth;
    if (w > 0) mega.style.fontSize = Math.floor(fs * avail / w * 0.995) + 'px';
  }
  fit(); window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* ---------- map ---------- */
  document.querySelectorAll('[data-map]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.mapbox'), f = document.createElement('iframe');
      f.src = b.getAttribute('data-map'); f.title = 'Map of Artrageous Ink, 1035 Main Street, Green Bay';
      f.loading = 'lazy'; f.allowFullscreen = true; box.innerHTML = ''; box.appendChild(f);
    });
  });

  /* ---------- gallery filter ---------- */
  var fb = document.querySelector('.filters[data-filter-bar]');
  var tiles = [].slice.call(document.querySelectorAll('[data-gallery="work"] .tile'));
  var countEl = document.querySelector('.count');
  function applyFilter(v) {
    var n = 0;
    tiles.forEach(function (t) { var on = v === 'all' || (t.getAttribute('data-tags') || '').split(' ').indexOf(v) > -1; t.hidden = !on; if (on) n++; });
    if (countEl) countEl.textContent = n + (n === 1 ? ' piece' : ' pieces');
    if (motion) { G.fromTo(tiles.filter(function (t) { return !t.hidden; }), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .6, stagger: .03, ease: 'power3.out', overwrite: true }); ST.refresh(); }
  }
  if (fb) {
    fb.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      fb.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      applyFilter(b.getAttribute('data-filter'));
    });
    var fromHash = function () {
      var k = (location.hash || '').replace('#', '').replace(/[^a-z0-9-]/gi, '');
      var mt = k && fb.querySelector('[data-filter="' + k + '"]');
      if (mt) mt.click(); else applyFilter('all');
    };
    window.addEventListener('hashchange', fromHash); fromHash();
  }

  /* ---------- lightbox ---------- */
  var lb = document.getElementById('lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap'), cnt = lb.querySelector('.lb-count');
    var list = [], idx = 0, opener = null, BLANK = img.getAttribute('src');
    var show = function (i) {
      idx = (i + list.length) % list.length; var t = list[idx];
      img.src = t.getAttribute('data-full'); img.alt = t.querySelector('img').alt;
      cap.textContent = t.getAttribute('data-caption') || img.alt;
      if (cnt) cnt.textContent = (idx + 1) + ' / ' + list.length;
      if (motion) G.fromTo(img, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .5, ease: 'power3.out' });
    };
    document.addEventListener('click', function (e) {
      var t = e.target.closest('.tile[data-full]'); if (!t) return;
      var scope = t.closest('[data-gallery]') || document;
      list = [].slice.call(scope.querySelectorAll('.tile[data-full]')).filter(function (x) { return !x.hidden && !x.closest('[data-clone]'); });
      if (t.closest('[data-clone]')) t = list[+t.closest('[data-clone]').getAttribute('data-clone')] || list[0];
      opener = t; show(list.indexOf(t)); lb.showModal(); if (lenis) lenis.stop();
    });
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-in')) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    lb.addEventListener('close', function () { img.src = BLANK; if (lenis) lenis.start(); if (opener) opener.focus(); });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });
  }

  /* ---------- reviews slider ---------- */
  document.querySelectorAll('[data-slider]').forEach(function (sl) {
    var slides = [].slice.call(sl.querySelectorAll('.slide')), i = 0, timer = null;
    var prog = sl.querySelector('.prog i'), num = sl.querySelector('.n'), DUR = 7000;
    var go = function (n) {
      slides[i].classList.remove('on'); slides[i].setAttribute('aria-hidden', 'true');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('on'); slides[i].removeAttribute('aria-hidden');
      if (num) num.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      if (motion && prog) G.fromTo(prog, { width: '0%' }, { width: '100%', duration: DUR / 1000, ease: 'none' });
      if (motion) G.from(slides[i].querySelectorAll('blockquote, figcaption'), { y: 30, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out' });
    };
    var play = function () { stop(); if (!reduce) timer = setInterval(function () { go(i + 1); }, DUR); };
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    sl.querySelector('[data-prev]').addEventListener('click', function () { go(i - 1); play(); });
    sl.querySelector('[data-next]').addEventListener('click', function () { go(i + 1); play(); });
    sl.addEventListener('mouseenter', stop); sl.addEventListener('mouseleave', play);
    sl.addEventListener('focusin', stop);
    slides.forEach(function (s, k) { if (k) s.setAttribute('aria-hidden', 'true'); });
    go(0); play();
  });

  /* ---------- custom cursor + magnetic buttons ---------- */
  if (root.classList.contains('has-cursor')) {
    var cur = document.querySelector('.cursor'), dot = cur.querySelector('.dot'), ring = cur.querySelector('.ring'), lbl = ring.querySelector('span');
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; }, { passive: true });
    (function loop() { rx += (mx - rx) * .16; ry += (my - ry) * .16; ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', function (e) {
      var t = e.target.closest('[data-cursor]');
      if (t) { lbl.textContent = t.getAttribute('data-cursor'); cur.classList.add('big'); } else cur.classList.remove('big');
    });
    document.addEventListener('pointerleave', function () { cur.style.opacity = 0; });
    document.addEventListener('pointerenter', function () { cur.style.opacity = 1; });
    if (motion) document.querySelectorAll('.btn, .seal').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); G.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .3, duration: .4, ease: 'power3.out' }); });
      b.addEventListener('pointerleave', function () { G.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }); });
    });
  }

  /* ---------- page transitions ---------- */
  var curtain = document.querySelector('.curtain');
  if (curtain && !reduce) {
    if (store.get('ai-curtain')) {
      store.set('ai-curtain', '');
      curtain.classList.add('cover');
      requestAnimationFrame(function () { requestAnimationFrame(function () { curtain.classList.remove('cover'); curtain.classList.add('out'); }); });
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:|sms:)/i.test(href) || !/\.html(#.*)?$/.test(href)) return;
      e.preventDefault(); store.set('ai-curtain', '1'); setMenu(false);
      curtain.classList.remove('out'); curtain.classList.add('in');
      setTimeout(function () { location.href = a.href; }, 560);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { curtain.classList.remove('in', 'cover'); curtain.classList.add('out'); } });
  }

  /* ---------- auto-drifting reel (home "Straight from the chair") ---------- */
  document.querySelectorAll('.reel').forEach(function (r) {
    var vp = r.querySelector('.reel-viewport'), track = r.querySelector('.reel-track');
    if (!vp || !track) return;
    r.classList.add('drift');
    var items = [].slice.call(track.children);
    // second copy so the strip can loop forever
    items.forEach(function (el, k) {
      var c = el.cloneNode(true); c.setAttribute('data-clone', el.classList.contains('reel-card') ? items.filter(function (x) { return x.classList.contains('reel-card'); }).indexOf(el) : 0);
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('a,button').forEach(function (b) { b.setAttribute('tabindex', '-1'); });
      track.appendChild(c);
    });
    var setW = 0, pos = 0, last = 0, paused = 0, hover = false, visible = false, SPEED = 38; // px per second
    var measure = function () { var first = track.children[items.length]; setW = first ? first.offsetLeft - track.children[0].offsetLeft : 0; };
    measure(); window.addEventListener('resize', measure);
    var wrap = function () { if (setW > 0) { if (vp.scrollLeft >= setW) vp.scrollLeft -= setW; else if (vp.scrollLeft <= 0 && pos < 0) vp.scrollLeft += setW; } };
    var hold = function (ms) { paused = Math.max(paused, performance.now() + ms); };
    // starts as soon as any part of the section (the Recent Work banner) is on screen
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(r); else visible = true;
    // pause only when the mouse is actually being moved over the photos, not when the page scrolls under a still pointer
    vp.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) hold(1200); });
    vp.addEventListener('touchstart', function () { hold(3500); }, { passive: true });
    vp.addEventListener('touchmove', function () { hold(3500); }, { passive: true });
    vp.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) hold(2500); }, { passive: true });
    vp.addEventListener('focusin', function () { hover = true; });
    vp.addEventListener('focusout', function () { hover = false; });
    // drag with a mouse
    var drag = null, moved = false;
    vp.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; drag = { x: e.clientX, s: vp.scrollLeft }; moved = false; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 5) moved = true; if (moved) { vp.scrollLeft = drag.s - dx; wrap(); r.classList.add('dragging'); } });
    window.addEventListener('pointerup', function () { if (drag) { drag = null; hold(1500); setTimeout(function () { r.classList.remove('dragging'); }, 0); } });
    vp.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    vp.addEventListener('scroll', function () { if (performance.now() < paused || hover) { pos = vp.scrollLeft; wrap(); } }, { passive: true });
    if (reduce) return;
    var lbx = document.getElementById('lightbox');
    var tick = function (now) {
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      if (visible && !hover && !drag && now > paused && !document.hidden && !(lbx && lbx.open) && setW > 0) {
        pos += SPEED * dt; if (pos >= setW) pos -= setW;
        vp.scrollLeft = pos;
      } else { pos = vp.scrollLeft; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* ---------- motion ---------- */
  if (!motion) {
    document.querySelectorAll('.marquee').forEach(function (mq) { if (!reduce) mq.classList.add('css'); });
    var ld = document.querySelector('.loader'); if (ld) ld.remove();
    return;
  }

  // opening: the logo draws itself on black, then the black dissolves into the film
  var oldLoader = document.querySelector('.loader'); if (oldLoader) oldLoader.remove();
  var hero = document.querySelector('.hero'), veil = document.querySelector('.hero-bg .veil');
  var intro = G.timeline({ paused: true });
  if (document.querySelector('.hero-logo')) {
    intro.from('.hero-sub, .hero .actions, .hero .sound-btn, .hero .live, .hero .scroll-cue', { y: 18, autoAlpha: 0, duration: 1, stagger: .12, ease: 'power2.out' });
  }
  var first = veil && !store.get('ai-seen') && !root.classList.contains('no-loader');
  if (first) {
    store.set('ai-seen', '1');
    hero.classList.add('first-visit');
    var vid = document.querySelector('.hero-bg video');
    G.set('.hero-logo', { clipPath: 'inset(0 100% 0 0)' });
    G.set(veil, { opacity: 1 });
    G.set('.hero-bg video, .hero-bg img', { scale: 1.08 });
    var draw = G.timeline();
    draw.to('.hero-logo', { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'power2.inOut' });
    var ready = new Promise(function (res) {
      if (!vid || vid.readyState >= 3) return res();
      vid.addEventListener('playing', res, { once: true });
      vid.addEventListener('canplay', res, { once: true });
      setTimeout(res, 2500);
    });
    var drawn = new Promise(function (res) { draw.eventCallback('onComplete', res); });
    Promise.all([ready, drawn]).then(function () {
      if (window.__heroRestart) window.__heroRestart();
      G.timeline()
        .to(veil, { opacity: 0, duration: 2.2, ease: 'sine.inOut' }, 0)
        .to('.hero-bg video, .hero-bg img', { scale: 1, duration: 3.2, ease: 'power2.out' }, 0)
        .add(function () { intro.play(); }, .9)
        .add(function () { veil.remove(); root.classList.add('no-loader'); G.set('.hero-logo', { clearProps: 'clipPath' }); });
    });
  } else {
    if (veil) veil.remove();
    intro.from('.hero-logo', { autoAlpha: 0, duration: 1.2, ease: 'power2.out' }, 0);
    intro.play();
  }

  // hero: the film frame tilts up into place as you scroll
  if (document.querySelector('.hero-bg')) {
    G.to('.hero-bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // animates the logo image, not its wrapper, so it never fights the fade-in and always comes back at the top
    G.fromTo('.hero-logo img', { yPercent: 0, opacity: 1 }, { yPercent: -20, opacity: .2, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // marquee with scroll-velocity boost
  document.querySelectorAll('.marquee .track').forEach(function (track, k) {
    var dir = k % 2 ? 1 : -1, x = 0, boost = 0, w = 0;
    var measure = function () { w = track.scrollWidth / 2; }; measure(); window.addEventListener('resize', measure);
    ST.create({ trigger: track, start: 'top bottom', end: 'bottom top', onUpdate: function (self) { boost = Math.min(Math.abs(self.getVelocity()) / 300, 8); } });
    G.ticker.add(function () {
      boost *= .92; x += dir * (0.6 + boost);
      if (x <= -w) x += w; if (x > 0) x -= w;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
    });
  });

  // horizontal reel: drifts left on its own; never pins, so page scrolling carries on past it (see autoReel below)

  // big line reveals
  document.querySelectorAll('.line-mask > span').forEach(function (s) {
    G.fromTo(s, { yPercent: 105, y: 0 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: s.parentNode, start: 'top 90%' } });
  });
  // fade-up reveals
  ST.batch('.rv', { start: 'top 90%', onEnter: function (b) { G.to(b, { opacity: 1, y: 0, duration: 1, stagger: .08, ease: 'power3.out', overwrite: true }); } });

  // artist rows: portrait drift
  document.querySelectorAll('.a-grid .portrait img').forEach(function (im) {
    G.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // counters
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseFloat(el.getAttribute('data-count')), from = parseFloat(el.getAttribute('data-from') || '0'), o2 = { v: from };
    ST.create({ trigger: el, start: 'top 85%', once: true, onEnter: function () {
      G.to(o2, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o2.v); } });
    } });
  });

  // ghost words on interior headers

  window.addEventListener('load', function () { ST.refresh(); });
})();
