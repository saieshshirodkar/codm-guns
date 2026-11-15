export function createLightbox() {
  const root = document.documentElement;
  const el = document.getElementById('lightbox');
  const card = document.getElementById('lightbox-card');
  const close = document.getElementById('lightbox-close');

  function open(entry) {
    card.replaceChildren();

    const img = document.createElement('img');
    img.className = 'weapon-media is-loaded';
    img.alt = entry.name;
    img.decoding = 'async';
    img.src = entry.img;

    const scrim = document.createElement('div');
    scrim.className = 'weapon-scrim';

    const name = document.createElement('span');
    name.className = 'weapon-name';
    name.textContent = entry.name;

    card.append(img, scrim, name);
    el.classList.add('open');
    root.classList.add('locked');
    close.focus();
  }

  function shut() {
    el.classList.remove('open');
    root.classList.remove('locked');
  }

  el.addEventListener('click', (e) => {
    if (e.target === el) shut();
  });

  close.addEventListener('click', shut);

  return { open, shut, get isOpen() { return el.classList.contains('open'); } };
}
