export function buildGallery({ stage, railNav, arsenal }) {
  const deck = document.createElement('div');
  deck.className = 'deck';

  const cards = [];
  const groups = [];
  const links = [];

  let index = 0;

  for (const group of arsenal) {
    const link = document.createElement('a');
    link.href = '#' + group.key;
    link.className = 'rail-link';
    link.textContent = group.category;
    railNav.append(link);
    links.push(link);

    const start = index;
    const groupIndex = groups.length;

    for (const weapon of group.weapons) {
      const card = createCard(weapon, groupIndex);
      deck.append(card.el);
      cards.push(card);
      index++;
    }

    groups.push({ start, end: index - 1 });
  }

  stage.append(deck);
  return { cards, groups, links };
}

function createCard(weapon, groupIndex) {
  const el = document.createElement('article');
  el.className = 'card';

  const img = document.createElement('img');
  img.className = 'card-img';
  img.alt = weapon.name;
  img.decoding = 'async';
  img.loading = 'lazy';
  img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
  img.src = weapon.img;

  const scrim = document.createElement('div');
  scrim.className = 'card-scrim';

  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = weapon.name;

  el.append(img, scrim, name);
  return { el, name: weapon.name, groupIndex };
}
