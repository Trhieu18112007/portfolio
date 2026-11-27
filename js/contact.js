/**
 * contact.js — Contact form: Gmail compose URL + Zalo deeplink, validation, toast
 * Depends on: data.js (CFG, T), theme.js (getLang)
 */
(function () {
  'use strict';

  /* ── Toast ──────────────────────────────────────────────── */
  function showToast(msg, duration = 3000) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  }

  /* ── Copy to clipboard ──────────────────────────────────── */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  /* ── Gmail compose URL ──────────────────────────────────── */
  function gmailUrl(to, subject, body) {
    const params = new URLSearchParams({ to, su: subject, body });
    return `https://mail.google.com/mail/?view=cm&${params.toString()}`;
  }

  /* ── Init email copy button ─────────────────────────────── */
  function initEmailChannel() {
    const emailBtn = document.getElementById('contact-email-btn');
    if (!emailBtn) return;

    emailBtn.addEventListener('click', () => {
      const email = CFG ? CFG.email : 'trunghieu18112007@gmail.com';
      copyText(email).then(() => {
        const lang = window.Theme ? window.Theme.getLang() : 'vi';
        showToast(T[lang]?.copied || 'Email copied!');
      }).catch(() => {
        showToast('Could not copy email');
      });
    });
  }

  /* ── Init contact form ──────────────────────────────────── */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('form-name');
    const msgInput = document.getElementById('form-message');
    const gmailBtn = document.getElementById('send-gmail');
    const zaloBtn = document.getElementById('send-zalo');

    function validate() {
      const lang = window.Theme ? window.Theme.getLang() : 'vi';
      const name = nameInput ? nameInput.value.trim() : '';
      const msg = msgInput ? msgInput.value.trim() : '';
      if (!name || !msg) {
        showToast(T[lang]?.qfill || 'Please enter your name and message first!');
        if (!name && nameInput) nameInput.focus();
        else if (msgInput) msgInput.focus();
        return null;
      }
      return { name, msg };
    }

    if (gmailBtn) {
      gmailBtn.addEventListener('click', e => {
        e.preventDefault();
        const data = validate();
        if (!data) return;

        const email = CFG ? CFG.email : 'trunghieu18112007@gmail.com';
        const subject = `[Portfolio] Message from ${data.name}`;
        const body = `Hi Hiếu,\n\n${data.msg}\n\nBest regards,\n${data.name}`;
        window.open(gmailUrl(email, subject, body), '_blank', 'noopener');
      });
    }

    if (zaloBtn) {
      zaloBtn.addEventListener('click', e => {
        e.preventDefault();
        const data = validate();
        if (!data) return;

        const lang = window.Theme ? window.Theme.getLang() : 'vi';
        const fullMsg = `[${data.name}]: ${data.msg}`;
        copyText(fullMsg).then(() => {
          showToast(T[lang]?.qzalo_ok || 'Message copied & opening Zalo!');
          setTimeout(() => {
            const zaloLink = CFG ? CFG.zalo : 'https://zalo.me/0933745675';
            window.open(zaloLink, '_blank', 'noopener');
          }, 600);
        }).catch(() => {
          const zaloLink = CFG ? CFG.zalo : 'https://zalo.me/0933745675';
          window.open(zaloLink, '_blank', 'noopener');
        });
      });
    }
  }

  /* ── Update form placeholders on lang change ─────────────── */
  function updateLangStrings() {
    // data-t-ph attributes are handled by theme.js
    // Additional per-element updates if needed
  }

  /* ── Init ───────────────────────────────────────────────── */
  function init() {
    initEmailChannel();
    initContactForm();
    updateLangStrings();

    document.addEventListener('langchange', updateLangStrings);
  }

  window.Contact = { init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
