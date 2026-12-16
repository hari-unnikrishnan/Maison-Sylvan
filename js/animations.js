/* ==========================================================================
   MAISON SYLVAN — GSAP Horizontal Hero Product Slider & Scroll Animations
   ========================================================================== */

(function (window) {
  'use strict';

  function initFallbackReveals() {
    const els = document.querySelectorAll('.reveal-up');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });

    els.forEach(function (el) { observer.observe(el); });
  }

  /* --------------------------------------------------------------------------
     6-Stage Scroll-Controlled Luxury Perfume Storytelling Sequence
     -------------------------------------------------------------------------- */
  function initHeroScrollStory(gsap, heroVideoCtrl) {
    const heroSection = document.getElementById('heroSection');
    if (!heroSection) return;

    const stages = gsap.utils.toArray('.hero-stage');
    if (!stages.length) return;

    const headerEl = document.getElementById('siteHeader');
    const heroMedia = heroSection.querySelector('.hero-media');
    const stageNumEl = document.getElementById('heroStageNum');
    const stageLabelEl = document.getElementById('heroStageLabel');
    const progressEl = document.getElementById('heroStoryProgress');
    const navDots = document.querySelectorAll('.hero-nav-dot');

    const bgOud = heroSection.querySelector('.hero-bg--oud');
    const bgFloral = heroSection.querySelector('.hero-bg--floral');
    const bgAmber = heroSection.querySelector('.hero-bg--amber');
    const bgMidnight = heroSection.querySelector('.hero-bg--midnight');
    const bgCollection = heroSection.querySelector('.hero-bg--collection');

    const stageNames = [
      'The Art of Fragrance',
      'Oud Essence',
      'Velvet Rose',
      'Amber Woods',
      'Midnight Bloom',
      'Complete Collection'
    ];

    // Stage target positions across normalized master progress (0..1)
    const stageStops = [0, 0.22, 0.42, 0.62, 0.80, 0.96];

    function setActiveStageUI(activeIdx, progress) {
      const clamped = Math.max(0, Math.min(1, progress));
      if (progressEl) {
        progressEl.style.width = (clamped * 100).toFixed(2) + '%';
      }
      if (stageNumEl) {
        stageNumEl.textContent = '0' + (activeIdx + 1);
      }
      if (stageLabelEl && stageNames[activeIdx]) {
        stageLabelEl.textContent = stageNames[activeIdx];
      }

      stages.forEach(function (stEl, idx) {
        stEl.classList.toggle('is-active', idx === activeIdx);
      });

      navDots.forEach(function (dot, idx) {
        const isCurrent = idx === activeIdx;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
      });

      const isFloralLight = activeIdx === 2;
      heroSection.classList.toggle('is-light-stage', isFloralLight);
      if (headerEl) {
        headerEl.classList.toggle('hero-light-header', isFloralLight);
      }
    }

    // Immediate entrance choreography for Stage 01 before scroll
    const introStage = stages[0];
    if (introStage) {
      const introWords = introStage.querySelectorAll('.hero-word');
      const introExtras = introStage.querySelectorAll('.hero-intro-eyebrow, .hero-intro-subtitle, .hero-intro-actions');
      const bootTl = gsap.timeline({ delay: 0.12 });
      if (introWords.length) {
        bootTl.from(introWords, {
          yPercent: 112,
          opacity: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      }
      if (introExtras.length) {
        bootTl.from(introExtras, {
          y: 20,
          opacity: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }, '-=0.45');
      }
    }

    if (typeof window.ScrollTrigger === 'undefined') return;

    const mm = gsap.matchMedia();

    // Desktop & Tablet (>= 768px): Pinned Continuous 6-Stage Storytelling Sequence
    mm.add('(min-width: 768px)', function () {
      let masterTrigger = null;

      // Prepare stages 02..06 hidden initially
      stages.forEach(function (st, idx) {
        gsap.set(st, { autoAlpha: idx === 0 ? 1 : 0, clearProps: idx === 0 ? 'transform' : '' });
      });

      function stageParts(el) {
        return {
          copy: el.querySelector('.hero-stage-copy'),
          name: el.querySelector('.hero-stage-name'),
          bottle: el.querySelector('.hero-bottle-showcase')
        };
      }

      const s2 = stageParts(stages[1]);
      const s3 = stageParts(stages[2]);
      const s4 = stageParts(stages[3]);
      const s5 = stageParts(stages[4]);
      const s6Header = stages[5].querySelector('.hero-collection-header');
      const s6Cards = stages[5].querySelectorAll('.hero-quartet-card');
      const s6Cta = stages[5].querySelector('.hero-collection-cta');

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: function () {
            const isTablet = window.innerWidth < 992;
            const unitH = Math.max(600, heroSection.offsetHeight || window.innerHeight);
            return '+=' + Math.round(unitH * (isTablet ? 4.3 : 5.1));
          },
          pin: true,
          pinSpacing: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            masterTrigger = self;
            heroVideoCtrl.setScrollProgress(self.progress);
            if (heroMedia) {
              heroMedia.style.transform = 'scale(' + (1 + self.progress * 0.08).toFixed(4) + ')';
            }

            // Pick closest active stage cleanly for UI + pointer events
            let activeIdx = 0;
            if (self.progress >= 0.86) activeIdx = 5;
            else if (self.progress >= 0.68) activeIdx = 4;
            else if (self.progress >= 0.49) activeIdx = 3;
            else if (self.progress >= 0.30) activeIdx = 2;
            else if (self.progress >= 0.11) activeIdx = 1;
            setActiveStageUI(activeIdx, self.progress);
          }
        }
      });

      masterTrigger = masterTl.scrollTrigger;

      // 01 -> 02 (t: 0.0 to 1.8): Brand Intro out, Oud Essence in
      masterTl
        .to(stages[0], { autoAlpha: 0, y: -36, duration: 1.0, ease: 'power2.inOut' }, 0.35)
        .to(bgOud, { opacity: 1, duration: 1.1, ease: 'power1.inOut' }, 0.55)
        .fromTo(stages[1], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.85, ease: 'power2.out' }, 0.9)
        .fromTo(s2.bottle, { x: 75, scale: 0.82, rotateY: 10, opacity: 0 }, { x: 0, scale: 1, rotateY: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }, 0.9)
        .fromTo(s2.name, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 1.0)
        .fromTo(s2.copy, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, 1.05)

      // 02 -> 03 (t: 2.4 to 4.1): Oud out, Velvet Rose (Cream Light Split) in
        .to(s2.bottle, { x: -45, scale: 0.92, rotateY: -6, duration: 0.9, ease: 'power2.in' }, 2.45)
        .to(stages[1], { autoAlpha: 0, duration: 0.85, ease: 'power2.inOut' }, 2.55)
        .to(bgOud, { opacity: 0, duration: 1.0, ease: 'power1.inOut' }, 2.65)
        .to(bgFloral, { opacity: 1, duration: 1.0, ease: 'power1.inOut' }, 2.65)
        .fromTo(stages[2], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.85, ease: 'power2.out' }, 2.95)
        .fromTo(s3.bottle, { x: -75, scale: 0.84, rotateY: -10, opacity: 0 }, { x: 0, scale: 1, rotateY: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }, 2.95)
        .fromTo(s3.name, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 3.05)
        .fromTo(s3.copy, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, 3.1)

      // 03 -> 04 (t: 4.5 to 6.2): Velvet Rose out, Amber Woods in
        .to(s3.bottle, { x: 45, scale: 0.92, rotateY: 6, duration: 0.9, ease: 'power2.in' }, 4.55)
        .to(stages[2], { autoAlpha: 0, duration: 0.85, ease: 'power2.inOut' }, 4.65)
        .to(bgFloral, { opacity: 0, duration: 1.0, ease: 'power1.inOut' }, 4.75)
        .to(bgAmber, { opacity: 1, duration: 1.0, ease: 'power1.inOut' }, 4.75)
        .fromTo(stages[3], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.85, ease: 'power2.out' }, 5.05)
        .fromTo(s4.bottle, { x: 75, scale: 0.82, rotateY: 9, opacity: 0 }, { x: 0, scale: 1, rotateY: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }, 5.05)
        .fromTo(s4.name, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 5.15)
        .fromTo(s4.copy, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, 5.2)

      // 04 -> 05 (t: 6.6 to 8.2): Amber out, Midnight Bloom dramatic reveal
        .to(s4.bottle, { x: -45, scale: 0.92, duration: 0.85, ease: 'power2.in' }, 6.6)
        .to(stages[3], { autoAlpha: 0, duration: 0.85, ease: 'power2.inOut' }, 6.7)
        .to(bgAmber, { opacity: 0, duration: 1.0, ease: 'power1.inOut' }, 6.8)
        .to(bgMidnight, { opacity: 1, duration: 1.0, ease: 'power1.inOut' }, 6.8)
        .fromTo(stages[4], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.85, ease: 'power2.out' }, 7.05)
        .fromTo(s5.bottle, { y: 55, scale: 0.78, rotateY: -8, opacity: 0 }, { y: 0, scale: 1, rotateY: 0, opacity: 1, duration: 1.15, ease: 'power3.out' }, 7.05)
        .fromTo(s5.name, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 7.15)
        .fromTo(s5.copy, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, 7.2)

      // 05 -> 06 (t: 8.6 to 10.6): Midnight out, All Four Collection arranged + hold
        .to(s5.bottle, { scale: 0.88, y: -26, duration: 0.85, ease: 'power2.in' }, 8.65)
        .to(stages[4], { autoAlpha: 0, duration: 0.85, ease: 'power2.inOut' }, 8.7)
        .to(bgMidnight, { opacity: 0, duration: 1.0, ease: 'power1.inOut' }, 8.8)
        .to(bgCollection, { opacity: 1, duration: 1.0, ease: 'power1.inOut' }, 8.8)
        .fromTo(stages[5], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.75, ease: 'power2.out' }, 9.05)
        .fromTo(s6Header, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, 9.1)
        .fromTo(s6Cards, { y: 36, scale: 0.9, opacity: 0 }, { y: 0, scale: 1, opacity: 1, stagger: 0.12, duration: 0.85, ease: 'power3.out' }, 9.25)
        .fromTo(s6Cta, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 9.75)
        .to({}, { duration: 0.65 }); // Short beat holding complete quartet before releasing pin

      function handleDotJump(e) {
        const idx = parseInt(e.currentTarget.dataset.stageJump || '0', 10);
        const st = masterTrigger || masterTl.scrollTrigger;
        if (!st) return;
        const ratio = stageStops[idx] !== undefined ? stageStops[idx] : 0;
        const targetY = st.start + (st.end - st.start) * ratio;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }

      navDots.forEach(function (dot) {
        dot.addEventListener('click', handleDotJump);
      });

      setActiveStageUI(0, 0);

      return function cleanupDesktopStory() {
        navDots.forEach(function (dot) {
          dot.removeEventListener('click', handleDotJump);
        });
        heroSection.classList.remove('is-light-stage');
        if (headerEl) headerEl.classList.remove('hero-light-header');
        if (heroMedia) heroMedia.style.transform = '';
        heroVideoCtrl.setScrollProgress(0);
      };
    });

    // Mobile (<= 767.98px): Stacked Per-Stage Scroll Reveals (No Pinned Scroll Conflict)
    mm.add('(max-width: 767.98px)', function () {
      stages.forEach(function (stageEl) {
        gsap.set(stageEl, { autoAlpha: 1, clearProps: 'transform,opacity,visibility' });
      });

      stages.slice(1).forEach(function (stageEl) {
        const targets = stageEl.querySelectorAll('.hero-stage-copy, .hero-bottle-showcase, .hero-quartet-card');
        if (!targets.length) return;
        gsap.from(targets, {
          y: 26,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: stageEl,
            start: 'top 82%',
            once: true
          }
        });
      });

      return function cleanupMobileStory() {
        if (headerEl) headerEl.classList.remove('hero-light-header');
        heroVideoCtrl.setScrollProgress(0);
      };
    });

    window.addEventListener('load', function () {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  function initStaticStoryFallback() {
    const heroSection = document.getElementById('heroSection');
    if (!heroSection) return;
    heroSection.classList.add('hero-static-stack');
    heroSection.querySelectorAll('.hero-stage').forEach(function (st) {
      st.style.opacity = '1';
      st.style.visibility = 'visible';
      st.style.pointerEvents = 'auto';
    });
  }

  function initGSAPAnimations() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const heroVideoCtrl = window.SYLVAN_HERO_VIDEO
      ? window.SYLVAN_HERO_VIDEO.create(prefersReduced)
      : { init: function (cb) { cb(); }, setScrollProgress: function () {} };

    if (typeof window.gsap === 'undefined') {
      initFallbackReveals();
      initStaticStoryFallback();
      heroVideoCtrl.init(function () {});
      return;
    }

    const gsap = window.gsap;
    if (prefersReduced) {
      document.querySelectorAll('.reveal-up').forEach(function (el) {
        el.style.opacity = 1;
        el.style.transform = 'none';
      });
      initStaticStoryFallback();
      heroVideoCtrl.init(function () {});
      return;
    }

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    heroVideoCtrl.init(function () {
      initHeroScrollStory(gsap, heroVideoCtrl);
    });

    // Existing Section Animations (Outside Hero — Preserved Unchanged)
    if (typeof window.ScrollTrigger !== 'undefined') {
      const immersiveImg = document.querySelector('.immersive-bg-img');
      if (immersiveImg) {
        gsap.fromTo(
          immersiveImg,
          { yPercent: -10, scale: 1.06 },
          {
            yPercent: 12,
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.immersive-showcase',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }

      document.querySelectorAll('.reveal-up').forEach(function (el) {
        gsap.fromTo(
          el,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true
            }
          }
        );
      });

      document.querySelectorAll('.stagger-grid').forEach(function (grid) {
        const items = grid.querySelectorAll('.collection-card, .product-card');
        if (!items.length) return;
        gsap.from(items, {
          y: 32,
          opacity: 0,
          duration: 0.85,
          stagger: 0.11,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            once: true
          }
        });
      });
    } else {
      initFallbackReveals();
    }
  }

  document.addEventListener('DOMContentLoaded', initGSAPAnimations);
})(window);
