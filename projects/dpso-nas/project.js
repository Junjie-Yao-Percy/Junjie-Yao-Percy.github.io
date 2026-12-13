initTheme();
document.querySelector('.theme').hidden = false;

const paper = window.SITE_CONTENT.publications.find(p => p.id === 'aei-2025');
const bib = document.querySelector('#citation pre');
bib.textContent = toBibTeX(paper.citation);
bib.hidden = false;
const copy = document.querySelector('#copy');
copy.hidden = false;
let reset;
copy.onclick = async () => {
  const label = copy.querySelector('span');
  try {
    await navigator.clipboard.writeText(bib.textContent);
    label.textContent = 'Copied';
  } catch {
    window.getSelection().selectAllChildren(bib);
    label.textContent = 'Selected — copy manually';
  }
  clearTimeout(reset);
  reset = setTimeout(() => label.textContent = 'Copy BibTeX', 2200);
};

const video = document.querySelector('video');
const watch = document.querySelector('#watch');
const chapters = [...document.querySelectorAll('[data-start]')];
const languages = document.querySelectorAll('[data-lang]');
document.querySelector('.toolbar').hidden = false;
watch.hidden = false;
video.controls = false;
function playAt(time) {
  watch.hidden = true;
  video.controls = true;
  video.currentTime = time;
  video.play().catch(() => { /* Native controls remain available for retry. */ });
}
watch.onclick = () => playAt(0);
chapters.forEach(button => button.onclick = () => playAt(+button.dataset.start));
video.ontimeupdate = () => {
  const active = chapters.findLast(button => video.currentTime >= +button.dataset.start);
  for (const button of chapters) {
    if (button === active) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
};
languages.forEach(button => button.onclick = () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  const time = video.currentTime;
  const playing = !video.paused;
  const lang = button.dataset.lang;
  languages.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  video.src = `search-${lang}.mp4`;
  video.setAttribute('aria-label', `DPSO architecture search, silent animation with ${lang === 'zh' ? 'Chinese' : 'English'} text`);
  if (playing) playAt(time);
  else if (watch.hidden) {
    video.load();
    video.currentTime = time;
  }
});
