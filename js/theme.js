/**
 * theme.js — Dark/Light theme toggle + language switching
 * Depends on: data.js (T, LANGS, LVL, CFG) loaded before this
 */
(function () {
  'use strict';

  /* ── State ──────────────────────────────────────────────── */
  let currentLang = localStorage.getItem('pf_lang') || 'vi';
  let currentTheme = localStorage.getItem('pf_theme') || 'dark';

  /* ── Apply theme to <html> ──────────────────────────────── */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pf_theme', theme);
    currentTheme = theme;

    const btn = document.getElementById('theme-btn');
    if (!btn) return;
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    btn.innerHTML = theme === 'dark' ? iconSun() : iconMoon();
  }

  function iconSun() {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/>
      <line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>`;
  }

  function iconMoon() {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>`;
  }

  /* ── Apply language ─────────────────────────────────────── */
  function applyLang(lang) {
    if (!T || !T[lang]) return;
    currentLang = lang;
    localStorage.setItem('pf_lang', lang);
    document.documentElement.setAttribute('lang', lang);

    // Update all [data-t] elements
    document.querySelectorAll('[data-t]').forEach(el => {
      const key = el.getAttribute('data-t');
      if (T[lang][key] !== undefined) {
        el.textContent = T[lang][key];
      }
    });

    // Update all [data-t-ph] placeholders
    document.querySelectorAll('[data-t-ph]').forEach(el => {
      const key = el.getAttribute('data-t-ph');
      if (T[lang][key] !== undefined) {
        el.setAttribute('placeholder', T[lang][key]);
      }
    });

    // Update all [data-t-aria] aria-labels
    document.querySelectorAll('[data-t-aria]').forEach(el => {
      const key = el.getAttribute('data-t-aria');
      if (T[lang][key] !== undefined) {
        el.setAttribute('aria-label', T[lang][key]);
      }
    });

    // Update active lang button state
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    // Dispatch event so other modules can re-render
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }

  /* ── Init ───────────────────────────────────────────────── */
  function init() {
    // Apply saved theme immediately (before paint)
    applyTheme(currentTheme);

    // Wire theme toggle button
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
      });
    }

    // Wire language buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        if (lang && LANGS.includes(lang)) {
          applyLang(lang);
        }
      });
    });

    // Apply saved language
    applyLang(currentLang);
  }

  /* ── Public API ─────────────────────────────────────────── */
  window.Theme = {
    init,
    applyLang,
    applyTheme,
    getLang: () => currentLang,
    getTheme: () => currentTheme,
  };

  // Auto-init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
