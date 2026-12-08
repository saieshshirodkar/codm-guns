export function buildGallery({ stage, railNav, arsenal }) {
  const links = new Map();
  let first = true;
  const observer =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const img = entry.target;
              img.src = img.dataset.src;
              delete img.dataset.src;
              observer.unobserve(img);
            }
          },
          { rootMargin: '2000px 0px' }
        )
      : null;

  for (const group of arsenal) {
    const link = document.createElement('a');
    link.href = '#' + group.key;
    link.className = 'rail-link';
    link.textContent = group.category;
    railNav.append(link);
    links.set(group.key, link);

    const section = document.createElement('section');
    section.className = 'group';
    section.id = group.key;

    const title = document.createElement('h2');
    title.className = 'group-title';
    title.textContent = group.category;

    const shots = document.createElement('div');
    shots.className = 'shots';

    for (const weapon of group.weapons) {
      const [figure, img] = createShot(weapon, first);
      shots.append(figure);
      if (img.dataset.src) {
        if (observer) {
          observer.observe(img);
        } else {
          img.src = img.dataset.src;
          delete img.dataset.src;
        }
      }
      first = false;
    }

    section.append(title, shots);
    stage.append(section);
  }

  return { links };
}

function createShot(weapon, first) {
  const figure = document.createElement('figure');
  figure.className = 'shot';

  const img = document.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  if (weapon.w && weapon.h) {
    img.width = weapon.w;
    img.height = weapon.h;
    img.style.aspectRatio = weapon.w + ' / ' + weapon.h;
  }
  img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
  img.addEventListener(
    'error',
    () => {
      img.classList.add('is-loaded', 'is-failed');
    },
    { once: true }
  );
  if (first) {
    img.loading = 'eager';
    img.fetchPriority = 'high';
    img.src = weapon.img;
  } else {
    img.dataset.src = weapon.img;
  }

  const caption = document.createElement('figcaption');
  caption.textContent = weapon.name;
  caption.title = weapon.name;
  caption.setAttribute('translate', 'no');

  figure.append(img, caption);
  return [figure, img];
}
