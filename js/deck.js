const STACK = 0.64;
const PITCH = 0.775;
const NEXT = new Set(['ArrowDown', 'ArrowRight', 'PageDown', ' ']);
const PREV = new Set(['ArrowUp', 'ArrowLeft', 'PageUp']);

export function createDeck({ cards, spacer, onChange }) {
  let pitch = 0;
  let active = -1;
  let raf = 0;

  function measure() {
    pitch = cards[0].el.offsetHeight * PITCH;
    spacer.style.height = Math.max(0, (cards.length - 1) * pitch) + 'px';
  }

  function render() {
    const progress = Math.max(0, Math.min(cards.length - 1, scrollY / pitch));

    let best = Infinity;
    let front = 0;

    for (let i = 0; i < cards.length; i++) {
      const slot = i - progress;
      const dist = Math.abs(slot);
      const d = dist > 1 ? 1 : dist;
      const scale = STACK + (1 - STACK) * (1 - d * d * (3 - 2 * d));

      const el = cards[i].el;
      el.style.transform =
        'translateY(' + (slot * 77.5).toFixed(3) + '%) scale(' + scale.toFixed(4) + ')';
      el.style.zIndex = String(100 - Math.round(dist * 10));
      el.style.visibility = dist > 2.4 ? 'hidden' : 'visible';

      if (dist < best) {
        best = dist;
        front = i;
      }
    }

    if (front !== active) {
      active = front;
      onChange(cards[front]);
    }
  }

  function request() {
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      render();
    });
  }

  function goTo(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    window.scrollTo({ top: i * pitch, behavior: 'smooth' });
  }

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => {
    measure();
    request();
  }, { passive: true });
  addEventListener('load', () => {
    measure();
    request();
  });

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (NEXT.has(e.key)) {
      e.preventDefault();
      goTo(Math.round(scrollY / pitch) + (e.key === ' ' && e.shiftKey ? -1 : 1));
    } else if (PREV.has(e.key)) {
      e.preventDefault();
      goTo(Math.round(scrollY / pitch) - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(cards.length - 1);
    }
  });

  measure();
  request();

  return { goTo };
}
