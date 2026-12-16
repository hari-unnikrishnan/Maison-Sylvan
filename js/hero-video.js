/* ==========================================================================
   MAISON SYLVAN — Dual Responsive Hero Video Controller (data-v / data-o)
   Selects portrait (data-v) on mobile/portrait and landscape (data-o) on desktop.
   ========================================================================== */

(function (window) {
  'use strict';

  function createHeroVideoController(prefersReduced) {
    const heroSection = document.getElementById('heroSection');
    const videoEl = document.getElementById('heroVideo');
    const posterImg = document.getElementById('heroPosterFallback');
    const canvasEl = document.getElementById('heroSequenceCanvas');
    const playPauseBtn = document.getElementById('heroPlayPauseBtn');

    if (!heroSection || !videoEl) {
      return {
        setScrollProgress: function () {},
        onReady: function (cb) { cb(); }
      };
    }

    const mobileOrPortraitQuery = window.matchMedia('(max-width: 767.98px), (orientation: portrait) and (max-width: 1023.98px)');
    let currentOrientationMode = null; // 'v' | 'o'
    let engineMode = 'poster'; // 'video' | 'canvas' | 'poster'
    let isUserPaused = Boolean(prefersReduced);
    let isInViewport = true;
    let scrollProgress = 0;
    let smoothedProgress = 0;
    let ambientTime = 0;
    let resizeDebounceTimer = null;

    function updateControlUI() {
      if (!playPauseBtn) return;
      const icon = playPauseBtn.querySelector('i');
      const label = playPauseBtn.querySelector('.hero-control-label');
      playPauseBtn.setAttribute('aria-pressed', String(isUserPaused));
      playPauseBtn.setAttribute('aria-label', isUserPaused ? 'Play background film' : 'Pause background film');
      if (icon) icon.className = isUserPaused ? 'bi bi-play-fill' : 'bi bi-pause-fill';
      if (label) label.textContent = isUserPaused ? 'Play' : 'Pause';
    }

    function getTargetModeKey() {
      return mobileOrPortraitQuery.matches ? 'v' : 'o';
    }

    function syncResponsivePoster(modeKey) {
      const desktopPoster = videoEl.dataset.posterO || 'assets/images/preloader-tropical.jpg';
      const mobilePoster = videoEl.dataset.posterV || 'assets/images/preloader-tropical-mobile.jpg';
      const chosenPoster = modeKey === 'v' ? mobilePoster : desktopPoster;
      videoEl.setAttribute('poster', chosenPoster);
      if (posterImg && posterImg.getAttribute('src') !== chosenPoster) {
        posterImg.setAttribute('src', chosenPoster);
      }
    }

    /* ------------------------------------------------------------------------
       Canvas Volumetric Fallback (when MP4 placeholders are not yet enabled)
       ------------------------------------------------------------------------ */
    const ctx = canvasEl ? canvasEl.getContext('2d') : null;
    const frames = { desktop: null, mobile: null, mid: null, close: null };
    let framesLoaded = 0;

    const mistParticles = Array.from({ length: 18 }, function (_, idx) {
      return {
        x: (idx * 0.055 + 0.06) % 1,
        y: (idx * 0.091 + 0.12) % 1,
        r: 44 + (idx % 5) * 24,
        speed: 0.011 + (idx % 4) * 0.004,
        alpha: 0.03 + (idx % 3) * 0.018
      };
    });

    function loadCanvasImage(key, src) {
      if (!src) return;
      const img = new Image();
      img.onload = function () {
        frames[key] = img;
        framesLoaded += 1;
        if (framesLoaded >= 1 && engineMode === 'canvas') {
          canvasEl.classList.add('is-active');
          renderCanvasFrame();
        }
      };
      img.src = src;
    }

    function resizeCanvas() {
      if (!canvasEl || !heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvasEl.width !== w || canvasEl.height !== h) {
        canvasEl.width = w;
        canvasEl.height = h;
      }
    }

    function drawCoverImage(img, scale, offsetXPercent, alpha) {
      if (!img || !ctx || alpha <= 0.005) return;
      const cw = canvasEl.width;
      const ch = canvasEl.height;
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) return;

      const baseScale = Math.max(cw / iw, ch / ih) * scale;
      const drawW = iw * baseScale;
      const drawH = ih * baseScale;
      const dx = (cw - drawW) * 0.5 + cw * offsetXPercent;
      const dy = (ch - drawH) * 0.5;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    }

    function smoothstep(edge0, edge1, x) {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    }

    function renderCanvasFrame() {
      if (!ctx || engineMode !== 'canvas') return;
      const primaryFrame = currentOrientationMode === 'v' ? (frames.mobile || frames.desktop) : frames.desktop;
      if (!primaryFrame) return;

      resizeCanvas();
      const cw = canvasEl.width;
      const ch = canvasEl.height;
      ctx.clearRect(0, 0, cw, ch);

      const p = smoothedProgress;
      const paused = isUserPaused || !isInViewport;
      const ambientDrift = paused ? 0 : Math.sin(ambientTime * 0.42) * 0.01;

      const midMix = smoothstep(0.22, 0.58, p);
      const closeMix = smoothstep(0.68, 0.96, p);

      drawCoverImage(primaryFrame, 1.05 + p * 0.06, -p * 0.03 + ambientDrift, 1 - midMix * 0.85);
      if (frames.mid) {
        drawCoverImage(frames.mid, 1.04 + (1 - p) * 0.04, (0.5 - p) * 0.03, midMix * (1 - closeMix * 0.8));
      }
      if (frames.close) {
        drawCoverImage(frames.close, 1.04, (0.9 - p) * 0.025, closeMix);
      }

      ctx.save();
      const beamX = cw * (0.28 + p * 0.44 + ambientDrift * 2);
      const beamGrad = ctx.createRadialGradient(beamX, ch * 0.42, cw * 0.02, beamX, ch * 0.46, cw * 0.52);
      beamGrad.addColorStop(0, 'rgba(203, 179, 133, 0.16)');
      beamGrad.addColorStop(0.55, 'rgba(180, 154, 105, 0.05)');
      beamGrad.addColorStop(1, 'rgba(26, 41, 32, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();

      if (!prefersReduced) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        mistParticles.forEach(function (pt, idx) {
          const yCycle = (pt.y - ambientTime * pt.speed) % 1;
          const py = (yCycle < 0 ? yCycle + 1 : yCycle) * ch;
          const px = (pt.x - p * 0.25 + Math.sin(ambientTime * 0.28 + idx) * 0.02) % 1;
          const drawX = (px < 0 ? px + 1 : px) * cw;
          const rad = pt.r * (cw / 1280);
          const g = ctx.createRadialGradient(drawX, py, 0, drawX, py, rad);
          g.addColorStop(0, 'rgba(246, 243, 236, ' + pt.alpha + ')');
          g.addColorStop(1, 'rgba(246, 243, 236, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(drawX, py, rad, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }
    }

    function activateCanvasFallback() {
      if (prefersReduced) {
        engineMode = 'poster';
        return;
      }
      engineMode = 'canvas';
      if (canvasEl && !frames.desktop) {
        loadCanvasImage('desktop', videoEl.dataset.posterO || canvasEl.dataset.framePrimary);
        loadCanvasImage('mobile', videoEl.dataset.posterV || canvasEl.dataset.frameClose);
        loadCanvasImage('mid', canvasEl.dataset.frameMid);
        loadCanvasImage('close', canvasEl.dataset.frameClose);
      } else if (canvasEl) {
        canvasEl.classList.add('is-active');
        renderCanvasFrame();
      }
    }

    /* ------------------------------------------------------------------------
       Dual-Source Video Switching (Single Active Download at Any Time)
       ------------------------------------------------------------------------ */
    function switchVideoSource(modeKey, onInitialReady) {
      const targetUrl = modeKey === 'v' ? videoEl.dataset.v : videoEl.dataset.o;
      syncResponsivePoster(modeKey);

      const videoEnabled = videoEl.dataset.videoEnabled === 'true';
      if (!videoEnabled || !targetUrl || prefersReduced) {
        activateCanvasFallback();
        if (onInitialReady) onInitialReady();
        return;
      }

      // Prevent redundant reload if same source is already attached
      if (videoEl.getAttribute('src') === targetUrl && engineMode === 'video') {
        if (onInitialReady) onInitialReady();
        return;
      }

      const wasPlaying = !videoEl.paused && !isUserPaused;
      const previousProgressRatio = (videoEl.duration && Number.isFinite(videoEl.duration) && videoEl.duration > 0)
        ? (videoEl.currentTime / videoEl.duration)
        : 0;

      // Keep poster / canvas visible while new source buffers to prevent blank flash
      videoEl.classList.remove('is-ready');

      let settled = false;
      function fallbackToPosterOrCanvas() {
        if (settled) return;
        settled = true;
        activateCanvasFallback();
        if (onInitialReady) onInitialReady();
      }

      const loadTimeout = window.setTimeout(fallbackToPosterOrCanvas, 3500);

      function handleCanPlay() {
        if (settled) return;
        settled = true;
        window.clearTimeout(loadTimeout);
        engineMode = 'video';
        if (canvasEl) canvasEl.classList.remove('is-active');

        if (previousProgressRatio > 0 && videoEl.duration && Number.isFinite(videoEl.duration)) {
          try {
            videoEl.currentTime = previousProgressRatio * videoEl.duration;
          } catch (e) {}
        }

        videoEl.classList.add('is-ready');
        if ((wasPlaying || !isUserPaused) && isInViewport) {
          videoEl.play().catch(function () {
            // Autoplay blocked -> keep poster/canvas graceful fallback visible
            videoEl.classList.remove('is-ready');
            activateCanvasFallback();
          });
        }
        if (onInitialReady) onInitialReady();
      }

      videoEl.addEventListener('canplay', handleCanPlay, { once: true });
      videoEl.addEventListener('loadeddata', handleCanPlay, { once: true });
      videoEl.addEventListener('error', function () {
        window.clearTimeout(loadTimeout);
        fallbackToPosterOrCanvas();
      }, { once: true });

      videoEl.setAttribute('src', targetUrl);
      videoEl.load();
    }

    function handleViewportEvaluation() {
      const nextKey = getTargetModeKey();
      if (nextKey !== currentOrientationMode) {
        currentOrientationMode = nextKey;
        switchVideoSource(nextKey);
      } else if (engineMode === 'canvas') {
        resizeCanvas();
        renderCanvasFrame();
      }
    }

    function init(onReadyCallback) {
      currentOrientationMode = getTargetModeKey();
      switchVideoSource(currentOrientationMode, onReadyCallback);

      window.addEventListener('resize', function () {
        window.clearTimeout(resizeDebounceTimer);
        resizeDebounceTimer = window.setTimeout(handleViewportEvaluation, 220);
      });

      window.addEventListener('orientationchange', function () {
        window.clearTimeout(resizeDebounceTimer);
        resizeDebounceTimer = window.setTimeout(handleViewportEvaluation, 180);
      });

      // Pause video/canvas when hero scrolls outside viewport to conserve battery & CPU
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            isInViewport = entry.isIntersecting;
            if (engineMode === 'video') {
              if (!isInViewport && !videoEl.paused) {
                videoEl.pause();
              } else if (isInViewport && !isUserPaused && videoEl.paused) {
                videoEl.play().catch(function () {});
              }
            }
          });
        }, { threshold: 0.02 });
        io.observe(heroSection);
      }

      if (playPauseBtn) {
        updateControlUI();
        playPauseBtn.addEventListener('click', function () {
          isUserPaused = !isUserPaused;
          updateControlUI();
          if (engineMode === 'video') {
            if (isUserPaused) videoEl.pause();
            else if (isInViewport) videoEl.play().catch(function () {});
          }
        });
      }
    }

    function tick(deltaSec) {
      if (!isUserPaused && isInViewport) {
        ambientTime += Math.min(deltaSec || 0.016, 0.05);
      }
      smoothedProgress += (scrollProgress - smoothedProgress) * 0.14;

      if (engineMode === 'canvas' && isInViewport) {
        renderCanvasFrame();
      }
    }

    if (typeof window.gsap !== 'undefined' && window.gsap.ticker) {
      window.gsap.ticker.add(function (_, deltaMs) {
        tick(deltaMs / 1000);
      });
    } else {
      (function loop() {
        tick(0.016);
        window.requestAnimationFrame(loop);
      })();
    }

    return {
      init: init,
      setScrollProgress: function (p) {
        scrollProgress = Math.max(0, Math.min(1, p));
      }
    };
  }

  window.SYLVAN_HERO_VIDEO = {
    create: createHeroVideoController
  };
})(window);
