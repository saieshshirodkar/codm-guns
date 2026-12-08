import { createSignal, For, onCleanup, onMount } from "solid-js";
import { arsenal, type Weapon } from "./data";

const firstWeapon = arsenal[0]?.weapons[0];

export default function App() {
  const [active, setActive] = createSignal(arsenal[0]?.key ?? "");

  onMount(() => {
    history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });

    const sections = arsenal.map((group) => document.getElementById(group.key));
    const nav = document.getElementById("rail-nav");
    let ticking = false;
    let raf = 0;
    let previous = "";
    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.3;
      let current = arsenal[0]?.key ?? "";

      for (let i = 0; i < arsenal.length; i++) {
        const section = sections[i];
        if (!section) break;
        if (section.getBoundingClientRect().top <= line) current = arsenal[i].key;
        else break;
      }

      setActive(current);
      if (current !== previous) {
        previous = current;
        const link = nav?.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(current)}"]`);
        if (
          link &&
          nav &&
          nav.scrollWidth > nav.clientWidth &&
          matchMedia("(max-width: 1300px)").matches
        ) {
          const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
          link.scrollIntoView({
            block: "nearest",
            inline: "center",
            behavior: reduced ? "auto" : "smooth",
          });
        }
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      raf = requestAnimationFrame(update);
    };

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    update();

    onCleanup(() => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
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
  let img: HTMLImageElement | undefined;

  onMount(() => {
    if (props.priority || !img) return;
    const el = img;
    const load = () => {
      el.src = props.weapon.img;
    };
    if (!("IntersectionObserver" in window)) {
      load();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          load();
          observer.disconnect();
        }
      },
      { rootMargin: "2000px 0px" },
    );
    observer.observe(el);
    onCleanup(() => observer.disconnect());
  });

  return (
    <figure class="shot">
      <img
        ref={(el) => {
          img = el;
        }}
        alt=""
        decoding="async"
        loading={props.priority ? "eager" : undefined}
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
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        src={props.priority ? props.weapon.img : undefined}
      />
      <figcaption title={props.weapon.name} translate="no">
        {props.weapon.name}
      </figcaption>
    </figure>
  );
}
