export function buildGallery({ stage, arsenal }) {
  for (const group of arsenal) {
    const section = document.createElement('section');
    section.className = 'group';
    section.id = group.key;

    const title = document.createElement('h2');
    title.className = 'group-title';
    title.textContent = group.category;

    const shots = document.createElement('div');
    shots.className = 'shots';

    for (const weapon of group.weapons) {
      shots.append(createShot(weapon));
    }

    section.append(title, shots);
    stage.append(section);
  }
}

function createShot(weapon) {
  const figure = document.createElement('figure');
  figure.className = 'shot';

  const img = document.createElement('img');
  img.alt = weapon.name;
  img.decoding = 'async';
  img.loading = 'lazy';
  img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
  img.src = weapon.img;

  const caption = document.createElement('figcaption');
  caption.textContent = weapon.name;

  figure.append(img, caption);
  return figure;
}
