function makeCiteKey(c) {
  const first = c.authors.split(',')[0].split(' ').pop().toLowerCase().replace(/[^a-z]/g, '');
  return first + c.year + (c.title.split(' ')[0] || 'paper').toLowerCase();
}
function toBibTeX(c) {
  const key = makeCiteKey(c).replace(/[^a-z0-9]/g, '');
  // The site stores APA-style authors; BibTeX needs one name per `and`.
  const authors = c.authors.replace(/, (?:& )?(?=[\p{L}-]+, )/gu, ' and ');
  if (c.type === 'article') {
    return [
      `@article{${key},`,
      `  title    = {{${c.title}}},`,
      `  author   = {${authors}},`,
      `  journal  = {${c.venue}},`,
      `  volume   = {${c.vol}},`,
      `  pages    = {${c.pages.replaceAll('–', '--')}},`,
      `  year     = {${c.year}},`,
      `  publisher= {${c.publisher}},`,
      `  doi      = {${c.doi || ''}}`,
      `}`
    ].join('\n');
  }
  return [
    `@inproceedings{${key},`,
    `  title    = {{${c.title}}},`,
    `  author   = {${authors}},`,
    `  booktitle= {${c.venue}},`,
    `  pages    = {${c.pages.replaceAll('–', '--')}},`,
    `  year     = {${c.year}},`,
    `  publisher= {${c.publisher}},`,
    `  doi      = {${c.doi || ''}}`,
    `}`
  ].join('\n');
}

function initTheme() {
  const theme = document.querySelector('.theme');
  function applyTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name=theme-color]').content = dark ? '#05070e' : '#ffffff';
  }
  applyTheme(document.documentElement.dataset.theme === 'dark');
  theme.onclick = () => {
    applyTheme(document.documentElement.dataset.theme !== 'dark');
    try { localStorage.setItem('lab-theme', document.documentElement.dataset.theme); } catch {}
  };
}
