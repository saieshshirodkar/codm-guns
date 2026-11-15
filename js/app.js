import { ARSENAL } from './data.js';
import { buildGallery } from './gallery.js';

const { links } = buildGallery({
  stage: document.getElementById('stage'),
  railNav: document.getElementById('rail-nav'),
  arsenal: ARSENAL,
});

const sections = [...document.querySelectorAll('.group')];
const railLinks = [...links.values()];
let active = null;
let ticking = false;

function update() {
  const line = innerHeight * 0.3;
  let current = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= line) current = section;
    else break;
  }

  if (current === active) return;
  active = current;
  railLinks.forEach((link) => link.classList.toggle('active', link.hash === '#' + current.id));
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    update();
  });
}

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', update, { passive: true });

history.scrollRestoration = 'manual';
addEventListener('load', () => {
  if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  update();
});

update();
