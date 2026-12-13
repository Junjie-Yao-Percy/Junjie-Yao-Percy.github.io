const SITE = window.SITE_CONTENT;

if (!SITE) {
  throw new Error('SITE_CONTENT is missing. Load content.js before app.js.');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function contributionLevel(count) {
  if (count <= 0) return 0;
  if (count <= 3) return 1;
  if (count <= 9) return 2;
  if (count <= 19) return 3;
  return 4;
}

// Use local dates for the contribution graph (matches GitHub's own behavior).
// This way "today" in the graph matches the viewer's local "today", not UTC.
function localDate(value) {
  return new Date(`${value}T00:00:00`);
}
function localIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function contributionWindow() {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // GitHub's graph is arranged in Sunday-starting week columns. Starting on
  // the Sunday 52 weeks ago keeps the grid aligned and avoids fixed dates.
  const start = new Date(end);
  start.setDate(start.getDate() - start.getDay() - (52 * 7));
  return { start, end };
}

function contributionTitle(date, count) {
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateLabel = `${weekdays[date.getDay()]} ${months[date.getMonth()]} ${date.getDate()} ${date.getFullYear()}`;
  if (count === 0) return `No contributions on ${dateLabel}`;
  return `${count} contribution${count === 1 ? '' : 's'} on ${dateLabel}`;
}

function renderContributionGraph() {
  const { start, end } = contributionWindow();
  const oneDay = 86400000;
  const days = [];

  for (let cursor = new Date(start); cursor <= end; cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1)) {
    const key = localIsoDate(cursor);
    const count = 0;
    const level = contributionLevel(count);
    days.push(`<span class="gh-day l${level}" title="${escapeHtml(contributionTitle(cursor, count))}" data-c="${count}" data-d="${key}"></span>`);
  }

  const monthLabels = [];
  let monthCursor = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  while (monthCursor <= end) {
    const startColumn = Math.floor(Math.round((monthCursor - start) / oneDay) / 7) + 1;
    monthLabels.push(`<span class="gh-month" style="grid-column: ${startColumn}">${monthNames[monthCursor.getMonth()]}</span>`);
    monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
  }

  return `
    <div class="gh-card">
      <div class="gh-graph-area" tabindex="0" role="region" aria-label="GitHub contributions over the last year">
        <div class="gh-months">${monthLabels.join('')}</div>
        <div class="gh-dow-labels">
          <span style="grid-row: 2">Mon</span>
          <span style="grid-row: 4">Wed</span>
          <span style="grid-row: 6">Fri</span>
        </div>
        <div class="gh-grid">${days.join('')}</div>
      </div>
      <div class="gh-foot">
        <div class="gh-legend">
          <span>Less</span>
          <span class="gh-legend-cell l0" title="No contributions"></span>
          <span class="gh-legend-cell l1" title="Low"></span>
          <span class="gh-legend-cell l2" title="Medium"></span>
          <span class="gh-legend-cell l3" title="High"></span>
          <span class="gh-legend-cell l4" title="Very high"></span>
          <span>More</span>
        </div>
        <span class="gh-stamp" title="GitHub contributions are refreshed automatically">syncing automatically…</span>
      </div>
    </div>`;
}

function icon(name) {
  return `<svg class="icon icon-${name}" aria-hidden="true"><use href="assets/icons.svg?v=lab1#${name}"/></svg>`;
}

function external(url, content) {
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${content}</a>`;
}

function renderHeader() {
  return `<header class="top"><div class="wrap bar">
    <a class="signature" href="#about"><img width="40" height="40" src="assets/mark.svg?v=lab1" alt=""/>${escapeHtml(SITE.hero.nameEn)}</a>
    <nav id="nav" aria-label="Main">${SITE.navigation.map(item =>
      `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}${item.href === '#contact' ? icon('arrow-up-right') : ''}</a>`).join('')}</nav>
    <button class="theme" aria-label="Dark mode">${icon('moon')}${icon('sun')}</button>
    <button class="menu" aria-controls="nav" aria-expanded="false" aria-label="Menu">${icon('menu')}${icon('x')}</button>
  </div></header>`;
}

function profiles() {
  const { scholarUrl, githubUrl } = SITE.contact;
  return `${external(scholarUrl, icon('scholar') + 'Google Scholar')}
    ${external(githubUrl, icon('github') + 'GitHub')}`;
}

function renderAbout() {
  const h = SITE.hero;
  return `<section id="about" class="hero">
    <div class="backdrop" aria-hidden="true">
      <div class="field"><img src="assets/fields/0.webp" width="2000" height="1560" alt="" fetchpriority="high"/><canvas></canvas></div>
    </div>
    <div class="wrap stage">
      <div class="bio">
        <p class="status">${escapeHtml(h.status)}</p>
        <h1>${escapeHtml(h.nameEn)} <span lang="zh-CN">${escapeHtml(h.nameZh)}</span></h1>
        <p class="degree">${escapeHtml(h.degree)} at <abbr title="${escapeHtml(h.schoolName)}">${escapeHtml(h.school)}</abbr></p>
        <p class="summary">${escapeHtml(h.summary)}</p>
        <div class="profiles"><a class="button" href="#publications">View publications ${icon('arrow-down')}</a>${profiles()}</div>
      </div>
      <div class="art-controls" role="group" aria-label="Particle sculpture">
        <button class="run" aria-label="Pause animation">${icon('pause')}${icon('play')}</button>
        <div class="modes">${[1,2,3].map(i => `<button data-mode="${i-1}" aria-label="Composition ${i}" aria-pressed="${i === 1}"></button>`).join('')}</div>
        <span aria-live="polite" class="number">01 / 03</span>
      </div>
    </div>
  </section>`;
}

function renderPaperMedia(p) {
  const figure = p.framework || { src: p.coverUrl, caption: p.coverAlt };
  if (p.videoUrl && p.projectUrl) {
    return `<div class="paper-media preview">
      <a href="${escapeHtml(p.projectUrl)}" aria-label="View project and full video: ${escapeHtml(p.title)}">
        <video muted loop playsinline preload="none" aria-hidden="true"
          poster="${escapeHtml(p.posterUrl || figure.src)}" src="${escapeHtml(p.videoUrl)}"></video>
      </a>
      <button aria-label="Play preview" hidden>${icon('play')}${icon('pause')}</button>
    </div>`;
  }
  if (p.videoUrl) {
    return `<video class="paper-media" controls playsinline muted preload="none" aria-label="Demo: ${escapeHtml(p.title)}"
      poster="${escapeHtml(p.posterUrl || figure.src)}" src="${escapeHtml(p.videoUrl)}"></video>`;
  }
  return `<button class="paper-media" aria-haspopup="dialog" aria-label="Enlarge: ${escapeHtml(figure.caption)}">
    <img loading="lazy" src="${escapeHtml(figure.src)}" alt="${escapeHtml(figure.caption)}"/>
    <span>${icon('expand')}</span>
  </button>`;
}

function renderPaper(p) {
  const id = escapeHtml(p.id);
  const c = p.citation;
  const pdfLink = p.projectUrl
    ? `<a href="${escapeHtml(p.pdfUrl)}" download aria-label="Download PDF" title="Download PDF">${icon('arrow-down')}PDF</a>`
    : external(p.pdfUrl, icon('file-text') + 'PDF');
  const venue = c.type === 'article' ? c.venue : p.venue.split(' · ')[0].replace(/ \d{4}$/, '');
  return `<article class="paper" data-pub="${id}" data-kind="${escapeHtml(c.type)}">
    ${renderPaperMedia(p)}
    <div class="paper-body">
      <h3>${p.projectUrl ? `<a href="${escapeHtml(p.projectUrl)}">${escapeHtml(p.title)}</a>` : external(p.readUrl, escapeHtml(p.title))}</h3>
      <p class="authors">${p.authorsHtml.split(', ').map(name => `<span>${name}</span>`).join(', ')}</p>
      <p class="venue">${escapeHtml(venue)} ${c.year}${p.coverBadge?.label === 'Open Access' ? ' <span>Open Access</span>' : ''}</p>
      <div class="actions">
        ${p.projectUrl ? `<a href="${escapeHtml(p.projectUrl)}">${icon('play')}Project</a>` : ''}
        ${external(p.readUrl, icon('arrow-up-right') + 'Paper')}
        ${p.pdfUrl ? pdfLink : ''}
        <button data-cite="${id}">${icon('quote')}Cite</button>
        <button aria-controls="summary-${id}" aria-expanded="false">Summary ${icon('chevron-down')}</button>
      </div>
      <div class="abstract" id="summary-${id}" hidden>
        ${p.figure ? `<figure>${external(p.figure.src, `<img loading="lazy" alt="${escapeHtml(p.figure.caption)}" src="${escapeHtml(p.figure.src)}"/>`)}<figcaption>${escapeHtml(p.figure.caption)} ${icon('expand')}</figcaption></figure>` : ''}
        <p>${escapeHtml(p.summary)}</p>
        <small>${escapeHtml(p.venue)} · ${escapeHtml(p.tag?.label)}${p.coverBadge?.label === 'Open Access' ? ' · Open Access' : ''}</small>
      </div>
    </div>
  </article>`;
}

function renderPublications() {
  return `<section id="publications">
    <h2>Publications<sup aria-live="polite">${SITE.publications.length}</sup></h2>
    <div class="library">
      <div class="tools">
        <div class="filters" role="group" aria-label="Filter publications">
          <button data-filter="all" aria-pressed="true">All</button>
          <button data-filter="article" aria-pressed="false">Journals</button>
          <button data-filter="inproceedings" aria-pressed="false">Conferences</button>
        </div>
        <div class="view" role="group" aria-label="Publication layout">
          <button data-layout="list" aria-label="List view" aria-pressed="true">${icon('list')}</button>
          <button data-layout="grid" aria-label="Grid view" aria-pressed="false">${icon('layout-grid')}</button>
        </div>
      </div>
      <div class="papers">${SITE.publications.map(renderPaper).join('')}</div>
      ${SITE.worksInProgress.length ? `<aside class="draft"><h3>Work in progress</h3>
        ${SITE.worksInProgress.map(p => `<p>${escapeHtml(p.title)}</p><small>${p.authorsHtml} · ${escapeHtml(p.status)} · ${escapeHtml(p.venue)}</small>`).join('')}</aside>` : ''}
    </div>
  </section>`;
}

function renderExperience() {
  return `<section id="experience"><h2>Experience</h2>
    ${SITE.experience.map(e => `<article class="job">
      <span>${escapeHtml(e.period)}</span>
      <div><h3>${escapeHtml(e.organization)}</h3><p>${escapeHtml(e.role)}</p>
      <ul>${e.bulletsHtml.map(b => `<li>${b}</li>`).join('')}</ul></div>
    </article>`).join('')}
    <div class="activity">
      <h3>${external(SITE.contact.githubUrl, icon('github') + 'GitHub activity' + icon('arrow-up-right'))}</h3>
      ${renderContributionGraph()}
    </div>
  </section>`;
}

function renderAwards() {
  const h = SITE.highlight;
  return `<section id="awards"><h2>Awards &amp; patents</h2>
    <div class="columns">
      <div><h3>${icon('award')}Honors</h3>
        ${SITE.awards.map(a => `<p>${a.textHtml}<small>${escapeHtml(a.detail)}</small></p>`).join('')}
      </div>
      <div><h3>${icon('lightbulb')}Patent applications</h3>
        ${SITE.patents.map(p => { const [zh, en] = p.split(' (');
          return `<p><span lang="zh-CN">${escapeHtml(zh)}</span>${en ? `<small>${escapeHtml(en.slice(0, -1))}</small>` : ''}</p>`;
        }).join('')}
      </div>
    </div>
  </section>
  <section id="highlights">
    <div><h2>Highlights</h2><h3>${escapeHtml(h.title)}</h3><p>${escapeHtml(h.description)}</p>
      <div class="actions">${h.links.map(l => external(l.url, escapeHtml(l.label) + icon('arrow-up-right'))).join('')}</div>
    </div>
    <video aria-label="${escapeHtml(h.title)}" controls playsinline preload="none" poster="${escapeHtml(h.posterUrl)}" src="${escapeHtml(h.videoUrl)}"></video>
  </section>`;
}

function renderContact() {
  const c = SITE.contact;
  return `<section id="contact"><h2>${escapeHtml(c.headline)}</h2><p>${escapeHtml(c.subline)}</p>
    <div class="profiles"><div class="email"><a href="mailto:${escapeHtml(c.email)}">${icon('mail')}${escapeHtml(c.email)}</a>
    <button data-copy="${escapeHtml(c.email)}" aria-label="Copy email">${icon('copy')}</button></div>${profiles()}</div>
  </section>
  <footer><span>${escapeHtml(SITE.footer.legal)}</span><span>${icon('map-pin')}${escapeHtml(c.location)}</span><a href="#about">Back to top ${icon('arrow-up')}</a></footer>`;
}

function renderDialog() {
  return `<dialog id="cite-modal" aria-labelledby="cite-title">
    <div class="heading"><h2 id="cite-title">Cite this paper</h2><button aria-label="Close">${icon('x')}</button></div>
    <p id="cite-meta"></p>
    <div class="filters" role="group" aria-label="Citation format">
      <button data-format="bibtex">BibTeX</button><button data-format="apa">APA</button><button data-format="mla">MLA</button>
    </div>
    <pre id="cite-content" tabindex="0"></pre>
    <div class="dialog-foot"><small>Check author names and order against the ${external('#', 'published paper')} before citing.</small>
    <button class="button" id="cite-copy">${icon('copy')}Copy</button></div>
  </dialog>`;
}

document.getElementById('site-root').innerHTML = `${renderHeader()}
  <main>${renderAbout()}<div class="wrap">${renderPublications()}${renderExperience()}${renderAwards()}${renderContact()}</div></main>
  ${renderDialog()}
  <dialog id="figure-modal" aria-labelledby="figure-title">
    <div class="heading"><h2 id="figure-title"></h2><button aria-label="Close">${icon('x')}</button></div>
    <div class="figure-scroll"><button aria-label="Zoom figure" aria-pressed="false"><img alt=""/></button></div>
    <div class="figure-foot"><small>Click or tap the image to zoom</small>
      <a target="_blank" rel="noopener">Full size ${icon('arrow-up-right')}</a></div>
  </dialog>
  <div role="status" class="toast"></div>`;

/* ============================================================
   GitHub contributions — generated by GitHub Actions, read as static data
   - The page never exposes a token or calls the rate-limited events API.
   - The workflow queries GitHub's contribution calendar every six hours.
   - A lightweight page-side poll picks up a newly deployed JSON file.
   ============================================================ */
const GH_DATA_URL = 'data/github-contributions.json';
const GH_DATA_POLL_MS = 15 * 60 * 1000;

function applyGitHubContributions(contributions) {
  let updated = 0;
  for (const [date, count] of Object.entries(contributions)) {
    const cell = document.querySelector(`.gh-day[data-d="${date}"]`);
    if (!cell) continue;
    const level = contributionLevel(count);
    cell.className = `gh-day l${level}`;
    cell.setAttribute('title', contributionTitle(localDate(date), count));
    cell.setAttribute('data-c', String(count));
    updated++;
  }
  return updated;
}

function setGhStamp(text, isLive) {
  const stamp = document.querySelector('.gh-stamp');
  if (!stamp) return;
  stamp.textContent = text;
  if (isLive) stamp.classList.add('live');
  else stamp.classList.remove('live');
}

async function refreshGitHubContributions() {
  try {
    // The query string prevents a browser or CDN cache from pinning an old
    // generated file while a visitor keeps the page open.
    const response = await fetch(`${GH_DATA_URL}?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const calendar = payload?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!Array.isArray(calendar?.weeks)) throw new Error('Invalid contribution calendar');
    if (calendar.weeks.length === 0) {
      setGhStamp('waiting for the first automatic sync');
      return;
    }

    const contributions = {};
    for (const week of calendar.weeks) {
      for (const day of week.contributionDays || []) {
        contributions[day.date] = Number(day.contributionCount || 0);
      }
    }
    applyGitHubContributions(contributions);
    setGhStamp('updated automatically · GitHub Actions', true);
  } catch (error) {
    console.warn('GitHub contribution data fetch failed:', error);
    setGhStamp('automatic sync temporarily unavailable');
  }
}

refreshGitHubContributions();
setInterval(() => {
  if (document.visibilityState === 'visible') refreshGitHubContributions();
}, GH_DATA_POLL_MS);

/* ============================================================
   Cite modal — Google Scholar-style citation generator
   ============================================================ */
const CITES = Object.fromEntries(
  SITE.publications.map(publication => [publication.id, publication.citation])
);

function toAPA(c) {
  const volStr = c.vol ? `, ${c.vol}` : '';
  if (c.type === 'article') {
    return `${c.authors} (${c.year}). ${c.title}. ${c.venue}${volStr}, ${c.pages}. https://doi.org/${c.doi}`;
  }
  return `${c.authors} (${c.year}). ${c.title}. In ${c.venue} (pp. ${c.pages}). ${c.publisher}. https://doi.org/${c.doi}`;
}
function toMLA(c) {
  const doiTail = c.doi ? ` https://doi.org/${c.doi}.` : '';
  if (c.type === 'article') {
    return `${c.authors} "${c.title}." ${c.venue}, vol. ${c.vol}, ${c.year}, art. ${c.pages}.${doiTail}`;
  }
  return `${c.authors} "${c.title}." ${c.venue}, ${c.year}, pp. ${c.pages}.${doiTail}`;
}

initTheme();

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => { if (!e.target.closest('.top')) toggleMenu(false); });

const links = [...nav.querySelectorAll('a')];
const sections = links.map(a => document.querySelector(a.hash));
let current;
function updateSection() {
  document.querySelector('.top').classList.toggle('scrolled', window.scrollY > 20);
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const activeLink = links.findIndex(link => link.hash === location.hash);
  const targetVisible = activeLink >= 0 && sections[activeLink].getBoundingClientRect().top >= 0;
  const index = atEnd ? (targetVisible ? activeLink : links.length - 1)
    : sections.findLastIndex(s => s.getBoundingClientRect().top <= 120);
  const next = links[Math.max(0, index)];
  if (next !== current) {
    current?.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'location');
    current = next;
  }
}
window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('resize', updateSection);
window.addEventListener('hashchange', updateSection);
updateSection();

const layouts = document.querySelectorAll('[data-layout]');
layouts.forEach(btn => btn.onclick = () => {
  document.querySelector('.papers').classList.toggle('grid', btn.dataset.layout === 'grid');
  layouts.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
});
const filters = document.querySelectorAll('[data-filter]');
const papers = [...document.querySelectorAll('.paper')];
filters.forEach(btn => btn.onclick = () => {
  const kind = btn.dataset.filter;
  filters.forEach(b => b.setAttribute('aria-pressed', String(btn === b)));
  papers.forEach(p => p.hidden = kind !== 'all' && kind !== p.dataset.kind);
  document.querySelector('.draft')?.toggleAttribute('hidden', kind !== 'all');
  document.querySelector('#publications sup').textContent = papers.filter(p => !p.hidden).length;
});
document.querySelectorAll('.paper [aria-controls]').forEach(btn => btn.onclick = () => {
  const panel = document.getElementById(btn.getAttribute('aria-controls'));
  panel.hidden = !panel.hidden;
  btn.setAttribute('aria-expanded', String(!panel.hidden));
});

// Keep previews silent and off the network until the paper is in view.
document.querySelectorAll('.preview').forEach(preview => {
  const video = preview.querySelector('video');
  const button = preview.querySelector('button');
  let enabled = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
  let visible = false;
  function sync() {
    if (enabled && visible && !document.hidden) video.play().catch(() => {});
    else video.pause();
  }
  function updateButton() {
    button.classList.toggle('playing', !video.paused);
    button.setAttribute('aria-label', video.paused ? 'Play preview' : 'Pause preview');
  }
  video.onplay = video.onpause = updateButton;
  video.onerror = () => { button.hidden = true; };
  button.hidden = false;
  button.onclick = () => {
    enabled = video.paused;
    sync();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(preview);
  document.addEventListener('visibilitychange', sync);
});

const viewer = document.getElementById('figure-modal');
const zoom = viewer.querySelector('.figure-scroll button');
const viewport = viewer.querySelector('.figure-scroll');
document.querySelectorAll('button.paper-media').forEach(button => button.onclick = () => {
  const image = button.querySelector('img');
  viewer.querySelector('h2').textContent = image.alt;
  viewer.querySelector('img').src = image.src;
  viewer.querySelector('a').href = image.src;
  zoom.setAttribute('aria-pressed', 'false');
  viewer.showModal();
  viewport.scrollTo(0, 0);
});
zoom.onclick = e => {
  const rect = zoom.getBoundingClientRect();
  const x = e.detail ? (e.clientX - rect.left) / rect.width : 0.5;
  const y = e.detail ? (e.clientY - rect.top) / rect.height : 0.5;
  zoom.setAttribute('aria-pressed', String(zoom.getAttribute('aria-pressed') !== 'true'));
  viewport.scrollTo(x * zoom.clientWidth - viewport.clientWidth / 2, y * zoom.clientHeight - viewport.clientHeight / 2);
};

const modal = document.getElementById('cite-modal');
const citeContent = document.getElementById('cite-content');
const formats = modal.querySelectorAll('[data-format]');
const renderFormat = { bibtex: toBibTeX, apa: toAPA, mla: toMLA };
let citation;
function selectFormat(format) {
  formats.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.format === format)));
  citeContent.textContent = renderFormat[format](citation);
  citeContent.scrollTop = 0;
}
formats.forEach(b => b.onclick = () => selectFormat(b.dataset.format));
document.querySelectorAll('[data-cite]').forEach(btn => btn.onclick = () => {
  citation = CITES[btn.dataset.cite];
  document.getElementById('cite-meta').textContent = citation.title;
  modal.querySelector('a').href = `https://doi.org/${citation.doi}`;
  selectFormat('bibtex');
  modal.showModal();
});
for (const dialog of [modal, viewer]) {
  dialog.querySelector('[aria-label="Close"]').onclick = () => dialog.close();
  dialog.onclick = e => {
    const rect = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close();
  };
}

const toast = document.querySelector('.toast');
let timer;
async function copyText(text) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:fixed;opacity:0';
    (modal.open ? modal : document.body).append(field);
    field.select();
    try { copied = document.execCommand('copy'); } catch {}
    field.remove();
  }
  (modal.open ? modal : document.body).append(toast);
  toast.textContent = copied ? 'Copied to clipboard' : 'Copy failed. Please select the text manually.';
  clearTimeout(timer);
  timer = setTimeout(() => toast.textContent = '', 1800);
}
document.getElementById('cite-copy').onclick = () => copyText(citeContent.textContent);
const emailCopy = document.querySelector('[data-copy]');
emailCopy.onclick = () => copyText(emailCopy.dataset.copy);
