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

const railNav = document.getElementById('rail-nav');

function update() {
  if (!sections.length) return;
  const line = innerHeight * 0.3;
  let current = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= line) current = section;
    else break;
  }

  if (current === active) return;
  active = current;
  let activeLink = null;
  railLinks.forEach((link) => {
    const isActive = link.hash === '#' + current.id;
    link.classList.toggle('active', isActive);
    if (isActive) {
      activeLink = link;
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  if (
    activeLink &&
    railNav.scrollWidth > railNav.clientWidth &&
    matchMedia('(max-width: 1300px)').matches
  ) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeLink.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: reduced ? 'auto' : 'smooth',
    });
  }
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
addEventListener('resize', onScroll, { passive: true });

history.scrollRestoration = 'manual';
addEventListener('load', () => {
  if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  update();
});

update();
