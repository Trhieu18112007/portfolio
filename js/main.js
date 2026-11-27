/**
 * main.js — App orchestrator: renders all dynamic sections on load + language change
 * Load order: data.js → navigation.js → theme.js → animations.js → projects.js → contact.js → main.js
 */
(function () {
  'use strict';

  /* ── Helpers ────────────────────────────────────────────── */
  function getLang() {
    return window.Theme ? window.Theme.getLang() : (localStorage.getItem('pf_lang') || 'vi');
  }

  function t(key) {
    const lang = getLang();
    return (T && T[lang] && T[lang][key]) ? T[lang][key] : '';
  }

  /* ── Render: About stats ─────────────────────────────────── */
  function renderAboutStats() {
    const lang = getLang();
    const stats = [
      { num: '10+', labelKey: 's1' },
      { num: '3',   labelKey: 's2' },
      { num: '40',  labelKey: 's3' },
      { num: '100%',labelKey: 's4' },
    ];

    const grid = document.getElementById('about-stats');
    if (!grid) return;
    grid.innerHTML = stats.map(s => `
      <div class="stat-item">
        <span class="stat-number">${s.num}</span>
        <span class="stat-label">${t(s.labelKey)}</span>
      </div>
    `).join('');
  }

  /* ── Render: About paragraphs ───────────────────────────── */
  function renderAbout() {
    ['a1', 'a2', 'a3'].forEach(key => {
      const el = document.getElementById(`about-${key}`);
      if (el) el.textContent = t(key);
    });

    const badge = document.getElementById('avail-badge');
    if (badge) badge.textContent = t('avail');

    const availStatus = document.getElementById('avail-status');
    if (availStatus) availStatus.textContent = t('avail');

    renderAboutStats();
  }

  /* ── Render: Skills tabs + chips ─────────────────────────── */
  function renderSkills() {
    const lang = getLang();
    const container = document.getElementById('skills-container');
    if (!container || !window.skills) return;

    const categories = [
      { key: 'fe',   labelKeys: ['f_fe'],   label: 'Frontend' },
      { key: 'be',   labelKeys: ['f_be'],   label: 'Backend & DB' },
      { key: 'tool', labelKeys: ['f_tool'], label: 'Tools & Design' },
    ];

    container.innerHTML = categories.map(cat => {
      const catSkills = skills.filter(s => s.c === cat.key);
      const catLabel = t(cat.labelKeys[0]) || cat.label;

      const chips = catSkills.map(sk => {
        const icon = SK_IC[sk.ic] || '';
        const level = LVL[lang] ? LVL[lang][sk.lv] || sk.lv : sk.lv;
        return `<div class="skill-chip">
          <span class="chip-icon">${icon}</span>
          <span class="chip-name">${sk.n}</span>
          <span class="chip-level">${level}</span>
        </div>`;
      }).join('');

      return `<div class="skill-group scroll-reveal">
        <h3 class="skill-group-title">${catLabel}</h3>
        <div class="skill-chips">${chips}</div>
      </div>`;
    }).join('');

    if (window.Animations) window.Animations.initScrollReveal();
  }

  /* ── Render: Journey (Education Timeline) ───────────────── */
  function renderJourney() {
    const lang = getLang();
    const section = document.getElementById('journey-list');
    if (!section || !window.journey) return;

    const items = journey[lang] || journey.en || [];
    section.innerHTML = items.map((item, i) => {
      const tags = (item.tags || []).map(tag => `<span class="badge">${tag}</span>`).join('');
      return `<div class="timeline-item scroll-reveal">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <span class="timeline-date">${item.date || ''}</span>
          <h3 class="timeline-title">${item.title || ''}</h3>
          <p class="timeline-org">${item.org || ''}</p>
          <p class="timeline-desc">${item.desc || ''}</p>
          ${tags ? `<div class="timeline-tags">${tags}</div>` : ''}
        </div>
      </div>`;
    }).join('');

    if (window.Animations) window.Animations.initScrollReveal();
  }

  /* ── Render: Certificates ───────────────────────────────── */
  function renderCerts() {
    const lang = getLang();
    const grid = document.getElementById('certs-grid');
    if (!grid || !window.certs) return;

    grid.innerHTML = certs.map(cert => {
      const title = cert.t || '';
      const issuer = cert.iss ? (cert.iss[lang] || cert.iss.en || '') : '';
      const date = cert.date ? (cert.date[lang] || cert.date.en || '') : '';
      const desc = cert.d ? (cert.d[lang] || cert.d.en || '') : '';
      const imgSrc = cert.img || '';
      const imgHTML = imgSrc
        ? `<div class="cert-img-wrap"><img src="${imgSrc}" alt="${title}" loading="lazy"></div>`
        : `<div class="cert-img-placeholder" aria-hidden="true"></div>`;

      return `<article class="cert-card scroll-reveal">
        ${imgHTML}
        <div class="cert-body">
          <h3 class="cert-title">${title}</h3>
          <p class="cert-issuer"><span class="cert-label">${t('iss') || 'Issuer'}</span> ${issuer}</p>
          <p class="cert-date"><span class="cert-label">${t('dt') || 'Completed'}</span> ${date}</p>
          <p class="cert-desc">${desc.slice(0, 160)}${desc.length > 160 ? '…' : ''}</p>
        </div>
      </article>`;
    }).join('');

    if (window.Animations) window.Animations.initScrollReveal();
  }

  /* ── Render: Services (optional section) ─────────────────── */
  function renderServices() {
    const lang = getLang();
    const container = document.getElementById('services-grid');
    if (!container || !window.services) return;

    const svcs = services[lang] || services.en || [];
    container.innerHTML = svcs.map(([iconKey, title, desc]) => {
      const icon = SV_IC[iconKey] || '';
      return `<div class="service-card scroll-reveal">
        <div class="service-icon">${icon}</div>
        <h3 class="service-title">${title}</h3>
        <p class="service-desc">${desc}</p>
      </div>`;
    }).join('');

    if (window.Animations) window.Animations.initScrollReveal();
  }

  /* ── Render: Nav links ───────────────────────────────────── */
  function renderNav() {
    // Nav links text
    const navLinks = [
      { id: 'nav-n2', key: 'n2', href: '#about' },
      { id: 'nav-n4', key: 'n4', href: '#projects' },
      { id: 'nav-n5', key: 'n5', href: '#skills' },
      { id: 'nav-n6', key: 'n6', href: '#contact' },
    ];
    navLinks.forEach(({ id, key }) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t(key);
    });
  }

  /* ── Render: Hero ─────────────────────────────────────────── */
  function renderHero() {
    const badge = document.getElementById('hero-avail');
    if (badge) badge.textContent = t('avail');

    const tagline = document.getElementById('hero-tagline');
    if (tagline) {
      tagline.textContent = 'Building digital experiences that feel intuitive, thoughtful, and powerful.';
    }

    const ctaWork = document.getElementById('cta-work');
    if (ctaWork) ctaWork.textContent = t('n4') || 'Projects';

    const ctaCv = document.getElementById('cta-cv');
    if (ctaCv) ctaCv.textContent = t('cv') || 'Download CV';
  }

  /* ── Render: Footer ──────────────────────────────────────── */
  function renderFooter() {
    const ft4 = document.getElementById('footer-tagline');
    if (ft4) ft4.textContent = t('ft4');
  }

  /* ── Render: Contact section text ─────────────────────────── */
  function renderContact() {
    const ctHeading = document.getElementById('contact-heading');
    if (ctHeading) ctHeading.textContent = t('ct');

    const ctSub = document.getElementById('contact-sub');
    if (ctSub) ctSub.textContent = t('ctp');

    const qtitle = document.getElementById('qtitle');
    if (qtitle) qtitle.textContent = t('qtitle');

    const qsub = document.getElementById('qsub');
    if (qsub) qsub.textContent = t('qsub');

    const gmailBtn = document.getElementById('send-gmail');
    if (gmailBtn) gmailBtn.textContent = t('qgmail') || 'Send via Gmail ↗';

    const zaloBtn = document.getElementById('send-zalo');
    if (zaloBtn) zaloBtn.textContent = t('qzalo') || 'Chat on Zalo ↗';
  }

  /* ── Full render on lang change ───────────────────────────── */
  function renderAll() {
    renderNav();
    renderHero();
    renderAbout();
    renderSkills();
    renderJourney();
    renderCerts();
    renderServices();
    renderContact();
    renderFooter();
    // Projects and filter bar re-render via their own listener in projects.js
  }

  /* ── Back to top ─────────────────────────────────────────── */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Init ───────────────────────────────────────────────── */
  function init() {
    renderAll();
    initBackToTop();

    document.addEventListener('langchange', renderAll);
  }

  window.App = { init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
