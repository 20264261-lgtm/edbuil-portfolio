'use strict';
const data = PORTFOLIO;
const $ = selector => document.querySelector(selector);

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function safeURL(value) {
  if (!value || typeof value !== 'string') return '';
  try { const u = new URL(value, location.href); return ['http:','https:','file:'].includes(u.protocol) ? esc(value) : ''; } catch { return ''; }
}
const paragraphs = items => (items || []).map(p => `<p>${esc(p)}</p>`).join('');
const list = items => `<ol>${(items || []).map(item => `<li>${esc(item)}</li>`).join('')}</ol>`;
const tags = items => `<div class="tags">${(items || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;

const iconPaths = {
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 10.5h5"/>',
  media:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  digital:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4M7 9l3 3-3 3m6 0h4"/>',
  ai:'<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4"/><circle cx="12" cy="12" r="3"/>',
  social:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 6"/>',
  wallet:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M21 10h-6a2 2 0 0 0 0 4h6M16 12h.01"/>',
  leaf:'<path d="M20 3c-9 0-16 3-16 11a7 7 0 0 0 7 7c8 0 11-7 9-18ZM3 21 15 9"/>',
  art:'<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4c-1-1 0-3 2-3h2c4 0 3-7-2-10a10 10 0 0 0-5-1Z"/><path d="M7 10h.01M11 7h.01M16 8h.01M6 15h.01"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.search}</svg>`;
const projectIcons = {weave:'leaf',claygo:'media',research:'art',ai:'ai',lesson:'digital',map:'social',situations:'search'};
// 1. Main page
function renderHome() {
  $('#intro-text').innerHTML = paragraphs(data.introduction);
  $('#work-grid').innerHTML = data.works.map((w,i) => `
    <a class="card work-card" href="detail.html?type=work&amp;id=${encodeURIComponent(w.id)}">
      <div class="card-cover">${safeURL(w.image) ? `<img src="${safeURL(w.image)}" alt="${esc(w.title)}" loading="lazy">` : icon(projectIcons[w.art])}<span class="card-number">${String(i+1).padStart(2,'0')}</span></div>
      <div class="card-body"><span class="card-type">${esc(w.type)}</span><h3>${esc(w.title)}</h3><p>${esc(w.description)}</p><span class="card-action">View work <span class="card-arrow" aria-hidden="true">→</span></span></div>
    </a>`).join('');
  $('#literacy-grid').innerHTML = data.literacies.map(l => `
    <a class="card literacy-card" href="detail.html?type=literacy&amp;id=${encodeURIComponent(l.id)}">
      <span class="literacy-icon">${icon(l.icon)}</span><div class="card-body"><h3>${esc(l.name)}</h3><p>${esc(l.definition)}</p><span class="card-action">View activity <span class="card-arrow" aria-hidden="true">→</span></span></div>
    </a>`).join('');
  $('#reflection-quote').textContent = data.reflection.quote;
}
// 2. Detail pages
function attachments(files) {
  return (files || []).filter(f => safeURL(f.src)).map(f => {
    const src = safeURL(f.src), caption = esc(f.caption || 'Attached work');
    let media;
    if (f.type === 'image') media = `<img src="${src}" alt="${caption}" loading="lazy">`;
    else if (f.type === 'pdf') media = `<iframe src="${src}" title="${caption}" loading="lazy"></iframe><p><a href="${src}">Open PDF directly</a></p>`;
    // Display locally stored videos
    else if (f.type === 'video')
        media = `<video controls preload="metadata" src="${src}"></video>`;

    else if (f.type === 'embed')
        media = `<iframe
            class="video-embed"
            src="${src}"
            title="${caption}"
            allow="autoplay; fullscreen"
            allowfullscreen
            loading="lazy">
        </iframe>`;

    else
        media = `<a href="${src}">${caption}</a>`;
    return `<figure class="attachment">${media}<figcaption>${caption}</figcaption></figure>`;
  }).join('');
}
function links(items) {
  const valid = (items || []).filter(l => safeURL(l.url));
  return valid.length ? `<ul class="attachment-links">${valid.map(l => `<li><a href="${safeURL(l.url)}">${esc(l.label)}</a></li>`).join('')}</ul>` : '';
}

function rubric(l) {
  const rows = l.rubric || [];
  const total = rows.reduce((sum, row) => sum + Number(row.points), 0);
  return `<div class="table-wrap"><table class="rubric-table"><thead><tr><th scope="col">Criterion</th><th scope="col">Full-credit description</th><th scope="col">Points</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r.criterion)}</th><td>${esc(r.description)}</td><td>${esc(r.points)}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="2" scope="row">Total</th><td>${esc(total)}</td></tr></tfoot></table></div>`;
}
function detailPage(title, label, subtitle, body) {
  document.title = `${title} | Beyond Reading & Writing`;
  $('#detail-content').innerHTML = `<section class="detail-hero"><div class="wrap"><p class="eyebrow">${esc(label)}</p><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div></section><article class="detail-wrap">${body}</article>`;
}
function renderDetail() {
  const params = new URLSearchParams(location.search);
  const type = params.get('type'), id = params.get('id');
  if (type === 'work') {
    const w = data.works.find(item => item.id === id);
    if (w) { detailPage(w.title,w.type,w.description,`${tags(w.tags)}${safeURL(w.image)?`<img class="detail-photo" src="${safeURL(w.image)}" alt="${esc(w.title)}">`:''}<section class="detail-section prose"><h2>About the work</h2><p>${esc(w.details)}</p>${paragraphs(w.body)}</section>${attachments(w.files)}${links(w.links)}`);return; }
  }
  if (type === 'literacy') {
    const l = data.literacies.find(item => item.id === id);
    if (l) {
      detailPage(l.name, 'Literacy activity', l.definition, `
        <section class="detail-section activity-intro">
          <p class="eyebrow">Student performance task</p>
          <h2>${esc(l.activity)}</h2>
          <p>${esc(l.overview)}</p>
          <div class="activity-meta">
            <p><strong>Grouping</strong>${esc(l.grouping)}</p>
            <p><strong>Objective</strong>${esc(l.objective)}</p>
            <p><strong>Materials</strong>${esc(l.materials)}</p>
          </div>
        </section>
        <section class="detail-section"><h2>Instructions</h2>${list(l.instructions)}</section>
        <section class="detail-section"><h2>Expected output</h2><p class="output-note">${esc(l.output)}</p></section>
        <section class="detail-section"><h2>Grading criteria</h2><p>Points represent the maximum score for each criterion. Award partial credit according to how well the output meets the description.</p>${rubric(l)}</section>
        ${attachments(l.files)}
      `);
      return;
    }
  }
  if (type === 'reflection') { detailPage(data.reflection.title,'Reflection paper','',`<div class="prose">${paragraphs(data.reflection.paragraphs)}</div>`);return; }
  detailPage('Work not found','Portfolio','', '<p>This item may have been renamed or removed. <a href="index.html">Return to the main page.</a></p>');
}
// 3. Initialize the selected page
document.querySelectorAll('[data-profile]').forEach(el => { el.textContent = data.profile[el.dataset.profile] || ''; });
if (document.body.dataset.page === 'home') renderHome();
else renderDetail();

// 4. Progressive enhancement
function initializeMotion() {
  if (!window.matchMedia) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const home = document.body.dataset.page === 'home';
  const nearTop = !location.hash && window.scrollY < 40;
  const profiles = [...document.querySelectorAll('.profile-grid > div')];
  if (nearTop) {
    document.body.classList.add('motion-entry');
    profiles.forEach((el, i) => {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add('motion-profile');
        el.style.setProperty('--entry-delay', `${240 + i * 60}ms`);
      }
    });
  }
  if (!('IntersectionObserver' in window)) return;

  const pending = new Set();
  let observer;
  function reveal(el, animate = true) {
    if (!pending.has(el)) return;
    pending.delete(el);
    observer.unobserve(el);
    el.classList.remove('motion-pending');
    if (animate && !reducedMotion.matches) el.classList.add('motion-revealed');
  }
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, { rootMargin: '0px 0px 36px 0px', threshold: 0 });

  function watch(el, delay = 0) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 36 || el.classList.contains('motion-profile')) return;
    el.style.setProperty('--reveal-delay', `${delay}ms`);
    pending.add(el);
    el.classList.add('motion-pending');
    observer.observe(el);
  }
  function watchGroup(selector, step = 60, maxDelay = 180) {
    document.querySelectorAll(selector).forEach((el, i) => watch(el, Math.min(i * step, maxDelay)));
  }
  function watchGrid(selector) {
    const grid = document.querySelector(selector);
    if (!grid) return;
    let rowTop = -Infinity, column = 0;
    [...grid.children].forEach(el => {
      const top = el.getBoundingClientRect().top;
      if (Math.abs(top - rowTop) > 4) { rowTop = top; column = 0; }
      watch(el, Math.min(column++ * 65, 195));
    });
  }

  if (home) {
    watchGroup('.profile-grid > div');
    watchGroup('.section-heading', 0);
    watchGroup('#intro-text > p', 70);
    watchGrid('#work-grid');
    watchGrid('#literacy-grid');
    watchGroup('.reflection-layout > div', 90);
  } else {
    watchGroup('.detail-wrap > .tags, .detail-wrap > .detail-photo, .detail-wrap > .detail-section, .detail-wrap > .attachment, .detail-wrap > .attachment-links', 0);
    watchGroup('.detail-wrap > .prose > p', 55, 110);
  }

  document.addEventListener('focusin', event => {
    const el = event.target.closest('.motion-pending, .motion-revealed');
    if (!el) return;
    reveal(el, false);
    el.classList.remove('motion-revealed');
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    document.body.classList.remove('motion-entry');
    pending.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) reveal(el, false);
    });
  });
  function stopMotion(event) {
    if (!event.matches) return;
    document.body.classList.remove('motion-entry');
    pending.forEach(el => reveal(el, false));
    observer.disconnect();
    document.querySelectorAll('.motion-revealed').forEach(el => el.classList.remove('motion-revealed'));
  }
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', stopMotion);
  else if (reducedMotion.addListener) reducedMotion.addListener(stopMotion);
}
initializeMotion();
