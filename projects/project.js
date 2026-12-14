initTheme();
document.querySelector('.theme').hidden = false;

const paper = window.SITE_CONTENT.publications.find(p => p.id === document.body.dataset.paper);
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

const videos = document.querySelectorAll('.player video');
for (const clip of videos) {
  const watch = clip.parentElement.querySelector('.watch');
  watch.hidden = false;
  clip.controls = false;
  watch.onclick = () => {
    clip.controls = true;
    watch.hidden = true;
    clip.play().catch(() => { /* Native controls allow retry. */ });
  };
  clip.onplay = () => {
    watch.hidden = true;
    clip.controls = true;
    for (const other of videos) if (other !== clip) other.pause();
  };
}

const video = document.querySelector('.demo video');
const chapters = [...document.querySelectorAll('[data-start]')];
const languages = document.querySelectorAll('[data-lang]');
document.querySelector('.toolbar').hidden = false;
function playAt(time) {
  video.currentTime = time;
  video.play().catch(() => { /* Native controls remain available for retry. */ });
}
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
  video.setAttribute('aria-label', `${document.querySelector("h1").textContent} architecture search, silent animation with ${lang === 'zh' ? 'Chinese' : 'English'} text`);
  if (playing) playAt(time);
  else if (video.controls) {
    video.load();
    video.currentTime = time;
  }
});
