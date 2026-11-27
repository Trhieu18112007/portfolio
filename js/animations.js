/**
 * animations.js — Scroll reveal + hero typewriter
 * Respects prefers-reduced-motion
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Scroll Reveal ──────────────────────────────────────── */
  function initScrollReveal() {
    if (prefersReducedMotion) {
      // Immediately show all hidden elements
      document.querySelectorAll('.scroll-reveal').forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -48px 0px'
    });

    document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));
  }

  /* ── Typewriter ─────────────────────────────────────────── */
  let typewriterInterval = null;

  function initTypewriter() {
    const el = document.getElementById('hero-role');
    if (!el) return;

    function getRoles() {
      const lang = window.Theme ? window.Theme.getLang() : (localStorage.getItem('pf_lang') || 'vi');
      return (CFG && CFG.roles && CFG.roles[lang]) ? CFG.roles[lang] : ['Developer'];
    }

    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;
    const typingSpeed = prefersReducedMotion ? 0 : 80;
    const deleteSpeed = prefersReducedMotion ? 0 : 40;
    const pauseDuration = 1800;

    function tick() {
      const roles = getRoles();
      const current = roles[roleIdx];

      if (prefersReducedMotion) {
        el.textContent = roles[0];
        return;
      }

      if (!deleting) {
        el.textContent = current.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
          deleting = true;
          typewriterInterval = setTimeout(tick, pauseDuration);
          return;
        }
        typewriterInterval = setTimeout(tick, typingSpeed);
      } else {
        el.textContent = current.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          typewriterInterval = setTimeout(tick, 300);
          return;
        }
        typewriterInterval = setTimeout(tick, deleteSpeed);
      }
    }

    clearTimeout(typewriterInterval);
    charIdx = 0;
    deleting = false;
    roleIdx = 0;
    el.textContent = '';
    tick();

    // Restart when language changes
    document.addEventListener('langchange', () => {
      clearTimeout(typewriterInterval);
      charIdx = 0;
      deleting = false;
      roleIdx = 0;
      el.textContent = '';
      tick();
    });
  }

  /* ── Staggered child animations ─────────────────────────── */
  function initStaggered() {
    if (prefersReducedMotion) return;

    document.querySelectorAll('[data-stagger]').forEach(parent => {
      const delay = parseInt(parent.getAttribute('data-stagger')) || 80;
      Array.from(parent.children).forEach((child, i) => {
        child.style.transitionDelay = `${i * delay}ms`;
      });
    });
  }

  /* ── Init ───────────────────────────────────────────────── */
  function init() {
    initScrollReveal();
    initTypewriter();
    initStaggered();
  }

  window.Animations = { init, initScrollReveal };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
