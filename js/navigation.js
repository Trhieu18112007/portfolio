/**
 * navigation.js — Sticky nav, hamburger mobile menu, active section highlight
 * Depends on: data.js (T, CFG), theme.js
 */
(function () {
  'use strict';

  const NAV_SECTIONS = ['home', 'about', 'skills', 'projects', 'journey', 'certs', 'contact'];

  /* ── Scroll state ─────────────────────────────────────── */
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateNav);
      ticking = true;
    }
  }

  function updateNav() {
    ticking = false;
    const nav = document.getElementById('main-nav');
    if (!nav) return;

    // Add scrolled class when past 60px
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    // Active section highlight
    highlightActiveSection();
  }

  function highlightActiveSection() {
    const scrollMid = window.scrollY + window.innerHeight / 3;
    let active = NAV_SECTIONS[0];

    for (const id of NAV_SECTIONS) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollMid) {
        active = id;
      }
    }

    document.querySelectorAll('.nav-link[data-section]').forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-section') === active);
    });
  }

  /* ── Mobile menu ──────────────────────────────────────── */
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobile-nav');
    const overlay = document.getElementById('mobile-overlay');

    if (!hamburger || !mobileNav) return;

    function openMenu() {
      mobileNav.classList.add('open');
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (overlay) overlay.classList.add('show');
    }

    function closeMenu() {
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (overlay) overlay.classList.remove('show');
    }

    hamburger.addEventListener('click', () => {
      if (mobileNav.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (overlay) {
      overlay.addEventListener('click', closeMenu);
    }

    // Close on nav link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Close on escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  /* ── Smooth scroll for anchor links ──────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const navH = document.getElementById('main-nav')?.offsetHeight || 0;
        const top = target.getBoundingClientRect().top + window.scrollY - navH - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ── Init ─────────────────────────────────────────────── */
  function init() {
    window.addEventListener('scroll', onScroll, { passive: true });
    initMobileMenu();
    initSmoothScroll();
    updateNav(); // initial call
  }

  window.Navigation = { init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
