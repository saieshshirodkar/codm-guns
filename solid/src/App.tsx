import { createSignal, For, onCleanup, onMount } from "solid-js";
import { arsenal, type Weapon } from "./data";

const firstWeapon = arsenal[0]?.weapons[0];

export default function App() {
  const [active, setActive] = createSignal(arsenal[0]?.key ?? "");

  onMount(() => {
    history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });

    let ticking = false;
    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.3;
      let current = arsenal[0]?.key ?? "";

      for (const group of arsenal) {
        const section = document.getElementById(group.key);
        if (!section) break;
        if (section.getBoundingClientRect().top <= line) current = group.key;
        else break;
      }

      setActive(current);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", update, { passive: true });
    update();

    onCleanup(() => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", update);
    });
  });

  return (
    <>
      <a class="skip" href="#stage">
        Skip to content
      </a>

      <div class="layout">
        <aside class="rail">
          <h1 class="site-title" translate="no">
            Saiesh's Arsenal
          </h1>
          <nav id="rail-nav" class="rail-nav" aria-label="Categories">
            <For each={arsenal}>
              {(group) => (
                <a
                  href={`#${group.key}`}
                  class="rail-link"
                  classList={{ active: active() === group.key }}
                  aria-current={active() === group.key ? "location" : undefined}
                >
                  {group.category}
                </a>
              )}
            </For>
          </nav>
        </aside>

        <main id="stage" class="stage" tabindex="-1">
          <For each={arsenal}>
            {(group) => (
              <section class="group" id={group.key}>
                <h2 class="group-title">{group.category}</h2>
                <div class="shots">
                  <For each={group.weapons}>
                    {(weapon) => <Shot weapon={weapon} priority={weapon === firstWeapon} />}
                  </For>
                </div>
              </section>
            )}
          </For>
        </main>
      </div>
    </>
  );
}

function Shot(props: { weapon: Weapon; priority: boolean }) {
  const [loaded, setLoaded] = createSignal(false);
  const [failed, setFailed] = createSignal(false);

  return (
    <figure class="shot">
      <img
        alt={props.weapon.name}
        decoding="async"
        loading={props.priority ? "eager" : "lazy"}
        fetchpriority={props.priority ? "high" : "auto"}
        width={props.weapon.w}
        height={props.weapon.h}
        style={
          props.weapon.w && props.weapon.h
            ? { "aspect-ratio": `${props.weapon.w} / ${props.weapon.h}` }
            : undefined
        }
        classList={{ "is-loaded": loaded(), "is-failed": failed() }}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        src={props.weapon.img}
      />
      <figcaption title={props.weapon.name} translate="no">
        {props.weapon.name}
      </figcaption>
    </figure>
  );
}
