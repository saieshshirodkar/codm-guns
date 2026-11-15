const STIFF = 240;
const DAMP = 31;
const FOLLOW = 16;

export function createScroller({ cards, links, indicator, stage, rail }) {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let raf = 0;
  let last = 0;
  let spring = null;
  let centered = 0;
  let cursor = 0;
  let railH = 0;
  let viewCenter = 0;
  let group = -1;

  function measure() {
    const vh = innerHeight;
    railH = innerWidth <= 820 ? rail.offsetHeight : 0;
    root.style.setProperty('--rail-h', railH + 'px');
    viewCenter = railH + (vh - railH) * 0.5;

    const saved = cards.map((c) => c.el.style.transform);
    for (const c of cards) c.el.style.transform = 'none';

    const cardH = cards[0].el.getBoundingClientRect().height;
    const title = stage.querySelector('.group-title');
    const header = title
      ? title.offsetHeight + parseFloat(getComputedStyle(title).marginBottom)
      : 0;
    const stageTop = stage.getBoundingClientRect().top + scrollY;

    stage.style.paddingTop =
      Math.round(Math.max(24, viewCenter - stageTop - header - cardH * 0.5)) + 'px';

    for (const c of cards) {
      const r = c.el.getBoundingClientRect();
      c.top = r.top + scrollY;
      c.height = r.height;
    }

    cards.forEach((c, i) => {
      c.el.style.transform = saved[i];
    });

    stage.style.paddingBottom = Math.round(Math.max(48, (vh - cardH) * 0.5)) + 'px';
  }

  function goTo(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    cursor = i;
    const target = cards[i].top + cards[i].height * 0.5 - viewCenter;

    if (reduce) {
      window.scrollTo({ top: target, behavior: 'instant' });
      return;
    }

    if (!spring) spring = { vel: 0 };
    spring.target = target;
    request();
  }

  function setGroup(i) {
    if (i === group) return;
    group = i;
    links.forEach((l, n) => l.classList.toggle('active', n === i));
    indicator.style.transform = 'translate3d(0, ' + i * 36 + 'px, 0)';
  }

  function frame(now) {
    const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
    last = now;

    if (spring) {
      const pos = scrollY;
      const a = STIFF * (spring.target - pos) - DAMP * spring.vel;
      spring.vel += a * dt;
      const next = pos + spring.vel * dt;
      window.scrollTo({ top: next, behavior: 'instant' });
      if (Math.abs(spring.target - next) < 0.4 && Math.abs(spring.vel) < 12) {
        window.scrollTo({ top: spring.target, behavior: 'instant' });
        spring = null;
      }
    }

    const center = railH + (innerHeight - railH) * 0.5;
    const rects = cards.map((c) => c.el.getBoundingClientRect());

    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < rects.length; i++) {
      const d = Math.abs(rects[i].top + rects[i].height * 0.5 - center);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }

    if (best !== centered) {
      cards[centered].el.classList.remove('is-centered');
      centered = best;
    }
    cards[centered].el.classList.add('is-centered');
    if (!spring) cursor = centered;
    setGroup(cards[centered].groupIndex);

    let busy = false;

    if (!reduce) {
      const k = 1 - Math.exp(-FOLLOW * dt);

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const mid = rects[i].top + rects[i].height * 0.5;
        const d = Math.min(1, Math.abs(mid - center) / (card.height * 1.1));
        const goal = 1 - d * d * (3 - 2 * d);

        card.focus += (goal - card.focus) * k;
        if (Math.abs(goal - card.focus) > 0.001) busy = true;
        else card.focus = goal;

        card.el.style.transform = 'scale(' + (0.88 + 0.12 * card.focus).toFixed(4) + ')';
        card.el.style.opacity = (0.72 + 0.28 * card.focus).toFixed(3);
      }
    }

    if (busy || spring) raf = requestAnimationFrame(frame);
    else {
      last = 0;
      raf = 0;
    }
  }

  function request() {
    if (!raf) raf = requestAnimationFrame(frame);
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

  return {
    measure,
    request,
    goTo,
    step: (d) => goTo(cursor + d),
  };
}
