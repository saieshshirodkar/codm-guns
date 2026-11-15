const STIFF = 240;
const DAMP = 31;
const STACK = 0.64;
const PITCH = 77.5;
const NEXT = new Set(['ArrowDown', 'ArrowRight', 'PageDown', ' ']);
const PREV = new Set(['ArrowUp', 'ArrowLeft', 'PageUp']);

export function createDeck({ cards, onChange }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let index = 0;
  let progress = 0;
  let vel = 0;
  let raf = 0;
  let last = 0;
  let settled = true;
  let active = -1;

  function goTo(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    if (i === index) return;
    index = i;
    settled = false;
    request();
  }

  function frame(now) {
    const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
    last = now;

    if (progress !== index) {
      const a = STIFF * (index - progress) - DAMP * vel;
      vel += a * dt;
      progress += vel * dt;
      if (Math.abs(index - progress) < 0.001 && Math.abs(vel) < 0.01) {
        progress = index;
        vel = 0;
        settled = true;
      }
    }

    let best = Infinity;
    let front = 0;

    for (let i = 0; i < cards.length; i++) {
      const slot = i - progress;
      const dist = Math.abs(slot);
      const d = dist > 1 ? 1 : dist;
      const scale = STACK + (1 - STACK) * (1 - d * d * (3 - 2 * d));

      const card = cards[i].el;
      card.style.transform = 'translateY(' + (slot * PITCH).toFixed(3) + '%) scale(' + scale.toFixed(4) + ')';
      card.style.zIndex = String(100 - Math.round(dist * 10));
      card.style.visibility = dist > 2.4 ? 'hidden' : 'visible';

      if (dist < best) {
        best = dist;
        front = i;
      }
    }

    if (front !== active) {
      active = front;
      onChange(cards[front]);
    }

    if (settled) {
      last = 0;
      raf = 0;
    } else {
      raf = requestAnimationFrame(frame);
    }
  }

  function request() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  let acc = 0;

  addEventListener('wheel', (e) => {
    e.preventDefault();
    if (!settled) {
      acc = 0;
      return;
    }
    acc += e.deltaY;
    if (Math.abs(acc) > 60) {
      goTo(index + (acc > 0 ? 1 : -1));
      acc = 0;
    }
  }, { passive: false });

  let touchY = 0;

  addEventListener('touchstart', (e) => {
    touchY = e.touches[0].clientY;
  }, { passive: true });

  addEventListener('touchend', (e) => {
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dy) > 48) goTo(index + (dy < 0 ? 1 : -1));
  }, { passive: true });

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (NEXT.has(e.key)) {
      e.preventDefault();
      goTo(index + (e.key === ' ' && e.shiftKey ? -1 : 1));
    } else if (PREV.has(e.key)) {
      e.preventDefault();
      goTo(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(cards.length - 1);
    }
  });

  if (reduce) {
    progress = index;
  }

  request();

  return { goTo };
}
