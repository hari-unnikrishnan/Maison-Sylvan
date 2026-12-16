/* ==========================================================================
   MAISON SYLVAN — Cinematic Video Tropical Preloader Controller
   Shows on initial visit and page refresh; stays out of normal navigation.
   ========================================================================== */

(function (window, document) {
  'use strict';

  var SESSION_KEY = 'maison_sylvan_preloader_seen';

  function shouldShowPreloader() {
    try {
      var navEntry = (window.performance && window.performance.getEntriesByType)
        ? window.performance.getEntriesByType('navigation')[0]
        : null;
      var navType = navEntry ? navEntry.type : '';

      if (!navType && window.performance && window.performance.navigation) {
        if (window.performance.navigation.type === 1) navType = 'reload';
        else if (window.performance.navigation.type === 2) navType = 'back_forward';
        else navType = 'navigate';
      }

      if (navType === 'reload') return true;
      if (navType === 'back_forward') return false;
      if (window.sessionStorage.getItem(SESSION_KEY)) return false;

      // Skip during normal internal link navigation even on file:// origins
      if (navType === 'navigate' && document.referrer) {
        var refUrl = new URL(document.referrer);
        var curUrl = new URL(window.location.href);
        if (curUrl.origin !== 'null' && refUrl.origin === curUrl.origin) return false;
        if (curUrl.protocol === 'file:' && refUrl.protocol === 'file:' &&
            refUrl.pathname.indexOf('/luxury-fragrance/') !== -1 &&
            curUrl.pathname.indexOf('/luxury-fragrance/') !== -1) {
          return false;
        }
      }

      return true;
    } catch (err) {
      return true;
    }
  }

  function getBasePath() {
    if (document.body && document.body.dataset.base) {
      return document.body.dataset.base;
    }
    return '';
  }

  function ensurePreloaderMarkup() {
    var existing = document.getElementById('atelierPreloader');
    if (existing) return existing;

    var base = getBasePath();
    var deskVideo = base + 'assets/videos/preloader-tropical-desktop.mp4';
    var mobVideo = base + 'assets/videos/preloader-tropical-mobile.mp4';
    var deskPoster = base + 'assets/images/preloader-tropical.jpg';
    var mobPoster = base + 'assets/images/preloader-tropical-mobile.jpg';

    var wrapper = document.createElement('div');
    wrapper.id = 'atelierPreloader';
    wrapper.className = 'atelier-preloader';
    wrapper.setAttribute('role', 'status');
    wrapper.setAttribute('aria-label', 'Discovering Your Fragrance');
    wrapper.innerHTML = [
      '<div class="preloader-backdrop">',
      '  <img src="' + deskPoster + '" alt="" class="preloader-bg-img" id="preloaderPosterFallback">',
      '  <video class="preloader-video" id="preloaderVideo" muted loop playsinline autoplay preload="auto" disablepictureinpicture aria-hidden="true"',
      '    data-o="' + deskVideo + '" data-v="' + mobVideo + '"',
      '    data-poster-o="' + deskPoster + '" data-poster-v="' + mobPoster + '"></video>',
      '</div>',
      '<div class="preloader-sunlight" aria-hidden="true"></div>',
      '<div class="preloader-vignette" aria-hidden="true"></div>',
      '<canvas id="preloaderParticles" class="preloader-particles-canvas" aria-hidden="true"></canvas>',
      '<div class="preloader-center">',
      '  <div class="preloader-emblem-wrap">',
      '    <svg class="preloader-orbit-ring" viewBox="0 0 88 88" aria-hidden="true">',
      '      <circle class="preloader-orbit-track" cx="44" cy="44" r="40"></circle>',
      '      <circle class="preloader-orbit-arc" id="preloaderOrbitArc" cx="44" cy="44" r="40"></circle>',
      '    </svg>',
      '    <div class="preloader-logo-badge">',
      '      <svg class="preloader-bottle-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">',
      '        <rect x="12.5" y="4" width="7" height="3.5" rx="0.8" stroke="#B49A69" stroke-width="1.35"/>',
      '        <path d="M13.8 7.5H18.2V10.2L22.5 12.6C23.4 13.1 24 14 24 15.1V25.5C24 26.88 22.88 28 21.5 28H10.5C9.12 28 8 26.88 8 25.5V15.1C8 14 8.6 13.1 9.5 12.6L13.8 10.2V7.5Z" stroke="#F6F3EC" stroke-width="1.35" stroke-linejoin="round"/>',
      '        <path d="M10.5 18.5H21.5" stroke="#B49A69" stroke-width="1.15" stroke-linecap="round"/>',
      '        <circle cx="16" cy="22.2" r="1.4" fill="#B49A69"/>',
      '      </svg>',
      '    </div>',
      '  </div>',
      '  <div class="preloader-brand-title">Maison Sylvan</div>',
      '  <div class="preloader-status-text">Discovering Your Fragrance...</div>',
      '  <span class="preloader-percent" id="preloaderPercent">0%</span>',
      '</div>'
    ].join('');

    if (document.body.firstChild) {
      document.body.insertBefore(wrapper, document.body.firstChild);
    } else {
      document.body.appendChild(wrapper);
    }
    return wrapper;
  }

  function startParticles(canvas, prefersReduced) {
    if (!canvas || prefersReduced) return function () {};
    var ctx = canvas.getContext('2d');
    if (!ctx) return function () {};

    var rafId = null;
    var active = true;
    var pts = [];
    for (var i = 0; i < 24; i++) {
      pts.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.1 + (i % 4) * 0.65,
        vx: (Math.random() - 0.5) * 0.00035,
        vy: -0.00035 - Math.random() * 0.0005,
        alpha: 0.2 + Math.random() * 0.42,
        warm: i % 3 === 0
      });
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      if (!active) return;
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (var k = 0; k < pts.length; k++) {
        var p = pts[k];
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        ctx.fillStyle = p.warm
          ? 'rgba(242, 168, 86, ' + p.alpha + ')'
          : 'rgba(246, 243, 236, ' + p.alpha + ')';
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r * (w / 1280 + 0.8), 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    }

    rafId = window.requestAnimationFrame(draw);

    return function stop() {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }

  var initialized = false;
  var finished = false;

  function initPreloader() {
    if (initialized || !document.body) return;
    if (!shouldShowPreloader()) return;
    initialized = true;

    var preloader = ensurePreloaderMarkup();
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobilePortraitQuery = window.matchMedia('(max-width: 767.98px), (orientation: portrait) and (max-width: 1023.98px)');
    var videoEl = document.getElementById('preloaderVideo');
    var posterFallback = document.getElementById('preloaderPosterFallback');
    var percentLabel = document.getElementById('preloaderPercent');
    var orbitArc = document.getElementById('preloaderOrbitArc');

    document.body.classList.add('is-preloading');
    var startTime = Date.now();
    var stopParticles = startParticles(document.getElementById('preloaderParticles'), prefersReduced);

    function applyResponsiveVideoSource() {
      if (!videoEl) return;
      var isMobile = mobilePortraitQuery.matches;
      var nextSrc = isMobile ? videoEl.dataset.v : videoEl.dataset.o;
      var nextPoster = isMobile ? videoEl.dataset.posterV : videoEl.dataset.posterO;

      if (posterFallback && nextPoster && posterFallback.getAttribute('src') !== nextPoster) {
        posterFallback.setAttribute('src', nextPoster);
      }
      if (nextPoster) videoEl.setAttribute('poster', nextPoster);

      if (prefersReduced) return;

      if (nextSrc && videoEl.getAttribute('src') !== nextSrc) {
        videoEl.setAttribute('src', nextSrc);
        videoEl.load();
        var playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {
            // Autoplay blocked -> poster remains smoothly visible
          });
        }
      }
    }

    if (posterFallback) {
      posterFallback.addEventListener('error', function () {
        posterFallback.style.display = 'none';
      });
    }

    var videoReadyResolved = false;
    var resolveVideoReady = function () {};
    var videoReadyPromise = new Promise(function (resolve) {
      resolveVideoReady = function () {
        if (!videoReadyResolved) {
          videoReadyResolved = true;
          resolve();
        }
      };
    });

    if (videoEl) {
      videoEl.addEventListener('loadeddata', function () {
        videoEl.classList.add('is-playing');
        resolveVideoReady();
      });
      videoEl.addEventListener('playing', function () {
        videoEl.classList.add('is-playing');
        resolveVideoReady();
      });
      videoEl.addEventListener('error', function () {
        videoEl.classList.remove('is-playing');
        resolveVideoReady();
      });
    } else {
      resolveVideoReady();
    }

    applyResponsiveVideoSource();
    if (prefersReduced) resolveVideoReady();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (finished) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(applyResponsiveVideoSource, 160);
    });

    var currentPercent = 12;

    function setProgress(pct) {
      var clamped = Math.max(currentPercent, Math.min(100, Math.round(pct)));
      currentPercent = clamped;
      if (percentLabel) percentLabel.textContent = clamped + '%';
      if (orbitArc) {
        // Circumference ~251 -> map arc sweep dynamically from 180 to 50
        orbitArc.style.strokeDashoffset = String(Math.round(180 - (clamped / 100) * 130));
      }
    }

    function finalizeReveal() {
      if (finished) return;
      finished = true;
      setProgress(100);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch (err) {
        // Ignore storage errors in restricted contexts
      }

      window.setTimeout(function () {
        preloader.classList.add('is-complete');
        document.body.classList.remove('is-preloading');
        stopParticles();
        if (videoEl && typeof videoEl.pause === 'function') {
          videoEl.pause();
        }
        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
          window.ScrollTrigger.refresh();
        }
      }, prefersReduced ? 40 : 240);
    }

    function measureRealProgress() {
      if (finished) return;
      var score = 18;
      if (document.readyState === 'interactive') score = 46;
      if (document.readyState === 'complete') score = 84;
      if (videoReadyResolved) score = Math.max(score, 62);

      var imgs = Array.prototype.slice.call(document.images || []).slice(0, 10);
      if (imgs.length) {
        var doneCount = imgs.filter(function (img) { return img.complete; }).length;
        score = Math.max(score, 22 + (doneCount / imgs.length) * 68);
      }
      setProgress(score);
    }

    measureRealProgress();
    document.addEventListener('readystatechange', measureRealProgress);
    var progressPoll = window.setInterval(measureRealProgress, 100);

    var fontReady = (document.fonts && document.fonts.ready)
      ? document.fonts.ready.catch(function () {})
      : Promise.resolve();

    var windowLoaded = new Promise(function (resolve) {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', resolve, { once: true });
      }
    });

    // Do not wait endlessly for video buffer if network is slow (cap video wait at 900ms)
    var videoTimeout = new Promise(function (resolve) {
      window.setTimeout(resolve, 900);
    });

    // Hard 2.8s failsafe guarantees slow external CDNs never keep the overlay stuck
    var hardFailsafe = window.setTimeout(function () {
      window.clearInterval(progressPoll);
      finalizeReveal();
    }, 2800);

    Promise.all([windowLoaded, fontReady, Promise.race([videoReadyPromise, videoTimeout])]).then(function () {
      window.clearTimeout(hardFailsafe);
      window.clearInterval(progressPoll);

      // Brief cinematic opening beat (~950ms min) on initial load/refresh so logo + video loop register cleanly
      var elapsed = Date.now() - startTime;
      var minDisplay = prefersReduced ? 40 : 950;
      var remaining = Math.max(0, minDisplay - elapsed);

      window.setTimeout(finalizeReveal, remaining);
    });

    // Ensure browser Back/Forward bfcache never leaves preloader visible
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) {
        preloader.classList.add('is-complete');
        document.body.classList.remove('is-preloading');
        stopParticles();
        if (videoEl && typeof videoEl.pause === 'function') {
          videoEl.pause();
        }
      }
    });
  }

  // Mount immediately when executed right after <body> opens to avoid FOUC
  if (document.body) {
    initPreloader();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPreloader, { once: true });
  } else {
    initPreloader();
  }
})(window, document);
