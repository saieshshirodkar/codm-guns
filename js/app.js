import { ARSENAL } from './data.js';
import { buildGallery } from './gallery.js';
import { createDeck } from './deck.js';

const railNav = document.getElementById('rail-nav');
const indicator = document.getElementById('rail-indicator');
const live = document.getElementById('live');

const { cards, groups, links } = buildGallery({
  stage: document.getElementById('stage'),
  railNav,
  arsenal: ARSENAL,
});

const deck = createDeck({
  cards,
  spacer: document.getElementById('spacer'),
  onChange(card) {
    live.textContent = card.name;
    links.forEach((link, i) => link.classList.toggle('active', i === card.groupIndex));
    indicator.style.transform = 'translate3d(0, ' + card.groupIndex * 36 + 'px, 0)';
  },
});

railNav.addEventListener('click', (e) => {
  const link = e.target.closest('.rail-link');
  if (!link) return;
  e.preventDefault();
  deck.goTo(groups[links.indexOf(link)].start);
});
