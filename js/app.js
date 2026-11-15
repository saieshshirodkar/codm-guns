import { ARSENAL } from './data.js';
import { buildGallery } from './gallery.js';
import { createScroller } from './scroller.js';
import { createLightbox } from './lightbox.js';

const NEXT = new Set(['ArrowDown', 'ArrowRight', 'PageDown', ' ']);
const PREV = new Set(['ArrowUp', 'ArrowLeft', 'PageUp']);

const stage = document.getElementById('stage');
const rail = document.getElementById('rail');
const railNav = document.getElementById('rail-nav');
const indicator = document.getElementById('rail-indicator');

const lightbox = createLightbox();
const { cards, groups, links } = buildGallery({ stage, railNav, arsenal: ARSENAL });
const scroller = createScroller({ cards, links, indicator, stage, rail });

stage.addEventListener('click', (e) => {
  const btn = e.target.closest('.weapon-trigger');
  if (btn) lightbox.open(cards[+btn.dataset.i]);
});

railNav.addEventListener('click', (e) => {
  const link = e.target.closest('.rail-link');
  if (!link) return;
  e.preventDefault();
  scroller.goTo(groups[links.indexOf(link)].start);
});

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;

  if (lightbox.isOpen) {
    if (e.key === 'Escape') lightbox.shut();
    return;
  }

  if (NEXT.has(e.key)) {
    e.preventDefault();
    scroller.step(e.key === ' ' && e.shiftKey ? -1 : 1);
  } else if (PREV.has(e.key)) {
    e.preventDefault();
    scroller.step(-1);
  } else if (e.key === 'Home') {
    e.preventDefault();
    scroller.goTo(0);
  } else if (e.key === 'End') {
    e.preventDefault();
    scroller.goTo(cards.length - 1);
  }
});

scroller.measure();
scroller.request();
