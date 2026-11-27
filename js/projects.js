/**
 * projects.js — Project grid rendering, filter bar, and modal
 * Depends on: data.js (projects, T, SK_IC), theme.js (getLang)
 */
(function () {
  'use strict';

  let activeFilter = 'all';
  let currentModalIdx = -1;

  /* ── Category mapping ───────────────────────────────────── */
  const FILTER_MAP = {
    all: () => true,
    fe: p => p.cat === 'fe',
    be: p => p.cat === 'be',
    tool: p => p.cat === 'tool',
  };

  /* ── Render project grid ─────────────────────────────────── */
  function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid || !window.projects) return;

    const lang = window.Theme ? window.Theme.getLang() : (localStorage.getItem('pf_lang') || 'vi');
    const t = T[lang];
    const filtered = projects.filter(FILTER_MAP[activeFilter] || FILTER_MAP.all);

    grid.innerHTML = filtered.map((p, i) => {
      const realIdx = projects.indexOf(p);
      const tags = (p.tags || []).map(tag =>
        `<span class="tag">${tag}</span>`
      ).join('');
      const role = p.role ? `<span class="role-badge">${p.role[lang] || p.role.en || ''}</span>` : '';
      const time = p.time ? `<span class="card-time">${p.time[lang] || p.time.en || ''}</span>` : '';
      const title = p.t ? (p.t[lang] || p.t.en || '') : '';
      const desc = p.d ? (p.d[lang] || p.d.en || '') : '';
      const img = p.img ? `<div class="card-img"><img src="${p.img}" alt="${title}" loading="lazy"></div>` : '';

      return `<article class="project-card scroll-reveal" style="background:${p.c || 'var(--surf)'}" data-idx="${realIdx}">
        ${img}
        <div class="card-body">
          <div class="card-meta-row">${time}${role}</div>
          <h3 class="card-title">${title}</h3>
          <p class="card-desc">${desc}</p>
          <div class="card-tags">${tags}</div>
          <button class="btn btn-ghost card-cta" data-project="${realIdx}" aria-label="View ${title}">
            ${t.more || 'View details →'}
          </button>
        </div>
      </article>`;
    }).join('');

    // Bind card CTA buttons
    grid.querySelectorAll('.card-cta').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-project'));
        openModal(idx);
      });
    });

    // Re-observe new elements for scroll reveal
    if (window.Animations) window.Animations.initScrollReveal();
  }

  /* ── Render filter bar ───────────────────────────────────── */
  function renderFilterBar() {
    const bar = document.getElementById('projects-filter');
    if (!bar) return;

    const lang = window.Theme ? window.Theme.getLang() : (localStorage.getItem('pf_lang') || 'vi');
    const t = T[lang];
    const filters = [
      { key: 'all', label: t.f_all || 'All' },
      { key: 'fe', label: t.f_fe || 'Front-End' },
      { key: 'be', label: t.f_be || 'Back-End & DB' },
      { key: 'tool', label: t.f_tool || 'Tools & Design' },
    ];

    bar.innerHTML = filters.map(f =>
      `<button class="tab-btn${activeFilter === f.key ? ' active' : ''}" data-filter="${f.key}">${f.label}</button>`
    ).join('');

    bar.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-filter');
        bar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderProjects();
      });
    });
  }

  /* ── Modal ───────────────────────────────────────────────── */
  function openModal(idx) {
    const p = projects[idx];
    if (!p) return;
    currentModalIdx = idx;

    const lang = window.Theme ? window.Theme.getLang() : (localStorage.getItem('pf_lang') || 'vi');
    const t = T[lang];
    const title = p.t ? (p.t[lang] || p.t.en || '') : '';
    const desc = p.d ? (p.d[lang] || p.d.en || '') : '';

    // Meta rows
    const metaHTML = (p.meta || []).map(m => {
      const k = m.k ? (m.k[lang] || m.k.en || '') : '';
      const v = m.v ? (m.v[lang] || m.v.en || '') : '';
      return `<div class="modal-meta-row"><span class="modal-meta-key">${k}</span><span class="modal-meta-val">${v}</span></div>`;
    }).join('');

    // Overview paragraphs
    const ov = p.ov ? (p.ov[lang] || p.ov.en || '') : desc;

    // Features
    const features = p.features ? (p.features[lang] || p.features.en || []) : [];
    const featuresHTML = features.length
      ? `<ul class="modal-features">${features.map(f => `<li>${f}</li>`).join('')}</ul>`
      : '';

    // Results
    const results = p.results ? (p.results[lang] || p.results.en || '') : '';
    const resultsHTML = results ? `<div class="modal-results"><p>${results}</p></div>` : '';

    // Gallery
    const gallery = p.gallery || [];
    const galleryHTML = gallery.length
      ? `<section class="modal-gallery-wrap">
          <h4 class="modal-section-title">${t.pgal || 'Design gallery'}</h4>
          <div class="modal-gallery">
            ${gallery.map(g => {
              const cap = g.cap ? (g.cap[lang] || g.cap.en || '') : '';
              return `<figure class="gallery-item">
                <img src="${g.img}" alt="${cap}" loading="lazy">
                ${cap ? `<figcaption>${cap}</figcaption>` : ''}
              </figure>`;
            }).join('')}
          </div>
        </section>`
      : '';

    // Links
    const demoLink = p.demo
      ? `<a href="${p.demo}" target="_blank" rel="noopener" class="btn btn-accent">${t.pdemo || 'Live demo'} ↗</a>`
      : '';
    const repoLink = p.repo
      ? `<a href="${p.repo}" target="_blank" rel="noopener" class="btn btn-ghost">${t.prepo || 'GitHub source'} ↗</a>`
      : '';

    // Prev/Next
    const hasPrev = idx > 0;
    const hasNext = idx < projects.length - 1;

    const modal = document.getElementById('project-modal');
    const modalContent = document.getElementById('modal-content');
    if (!modal || !modalContent) return;

    modalContent.innerHTML = `
      <div class="modal-header">
        <div>
          <span class="modal-pk">${t.pk || 'PROJECT'} ${String(idx + 1).padStart(2, '0')}</span>
          <h2 class="modal-title">${title}</h2>
          <div class="modal-time">${p.time ? (p.time[lang] || p.time.en || '') : ''}</div>
        </div>
        <button class="modal-close" id="modal-close" aria-label="Close modal">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div class="modal-meta-grid">${metaHTML}</div>

      <section class="modal-section">
        <h4 class="modal-section-title">${t.pov || 'Project overview'}</h4>
        <p>${ov}</p>
      </section>

      ${featuresHTML ? `<section class="modal-section">
        <h4 class="modal-section-title">${t.pft || 'Key features'}</h4>
        ${featuresHTML}
      </section>` : ''}

      ${resultsHTML ? `<section class="modal-section">
        <h4 class="modal-section-title">${t.prs || 'Results & learnings'}</h4>
        ${resultsHTML}
      </section>` : ''}

      ${galleryHTML}

      <div class="modal-links">${demoLink}${repoLink}</div>

      <div class="modal-nav">
        ${hasPrev
          ? `<button class="btn btn-ghost modal-prev" data-idx="${idx - 1}">${t.pprev || '← Previous'}</button>`
          : '<span></span>'}
        ${hasNext
          ? `<button class="btn btn-ghost modal-next" data-idx="${idx + 1}">${t.pnext || 'Next project →'}</button>`
          : '<span></span>'}
      </div>
    `;

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Bind close
    document.getElementById('modal-close').addEventListener('click', closeModal);

    // Bind prev/next
    modalContent.querySelectorAll('.modal-prev, .modal-next').forEach(btn => {
      btn.addEventListener('click', () => {
        openModal(parseInt(btn.getAttribute('data-idx')));
      });
    });
  }

  function closeModal() {
    const modal = document.getElementById('project-modal');
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    currentModalIdx = -1;
  }

  /* ── Init ───────────────────────────────────────────────── */
  function init() {
    renderFilterBar();
    renderProjects();

    // Modal overlay click to close
    const modal = document.getElementById('project-modal');
    if (modal) {
      modal.addEventListener('click', e => {
        if (e.target === modal) closeModal();
      });
    }

    // Escape key to close modal
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && currentModalIdx >= 0) closeModal();
    });

    // Re-render on language change
    document.addEventListener('langchange', () => {
      renderFilterBar();
      renderProjects();
      if (currentModalIdx >= 0) openModal(currentModalIdx);
    });
  }

  window.Projects = { init, openModal, closeModal };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
