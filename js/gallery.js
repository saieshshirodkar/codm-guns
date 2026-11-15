export function buildGallery({ stage, railNav, arsenal }) {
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

    const heading = document.createElement('h2');
    heading.className = 'group-title';
    heading.textContent = group.category;

    const list = document.createElement('div');
    list.className = 'weapon-list';

    const start = index;
    const groupIndex = groups.length;

    for (const weapon of group.weapons) {
      const card = createCard(weapon, group.category, groupIndex, index);
      list.append(card.el);
      cards.push(card);
      index++;
    }

    const section = document.createElement('section');
    section.className = 'group';
    section.id = group.key;
    section.append(heading, list);
    stage.append(section);

    groups.push({ el: section, start, end: index - 1 });
  }

  return { cards, groups, links };
}

function createCard(weapon, category, groupIndex, index) {
  const el = document.createElement('article');
  el.className = 'weapon';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'weapon-trigger';
  btn.dataset.i = String(index);
  btn.setAttribute('aria-label', weapon.name);

  const img = document.createElement('img');
  img.className = 'weapon-media';
  img.alt = weapon.name;
  img.decoding = 'async';
  img.loading = 'lazy';
  img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
  img.addEventListener('error', () => img.classList.add('is-loaded'), { once: true });
  img.src = weapon.img;

  const scrim = document.createElement('div');
  scrim.className = 'weapon-scrim';

  const bevel = document.createElement('div');
  bevel.className = 'weapon-bevel';

  const name = document.createElement('span');
  name.className = 'weapon-name';
  name.textContent = weapon.name;

  btn.append(img, scrim, bevel, name);
  el.append(btn);

  return { el, groupIndex, focus: 0, top: 0, height: 0, name: weapon.name, img: weapon.img, category };
}
