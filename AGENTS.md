# Saiesh's Arsenal

A static showcase of 57 Call of Duty: Mobile loadouts — the user's own
unlocked gold camo gunsmith screenshots, grouped by weapon class.

One implementation only: a Vite + TypeScript + SolidJS app in `solid/`,
deployed at https://saiesh-arsenal.vercel.app. The hand-written vanilla copy
that used to live at the root alongside it drifted from the Solid version in
behaviour, so it was deleted. Do not resurrect a second implementation.
`assets/` and `fonts/` at the root stay as the canonical copies; the generator
syncs them into `solid/public/` because Vercel does not upload symlink
targets, so the deploy needs real files there. Vercel deploys are CLI-driven
from `solid/` (linked project `saiesh-arsenal`); `solid/vercel.json` pins the
build to bun and `dist/` for dashboard builds.

## Run it

```bash
cd solid
bun install
bun run dev
bun run build          # typecheck + Vite build into solid/dist
bun run lint           # oxlint, type-aware
bun run format:check   # oxfmt
bun run preview        # serve the production build locally
vercel deploy --prod   # production deploy, run from solid/
```

## Layout

```
assets/               the images, one folder per weapon class (canonical)
fonts/                self-hosted Hitmarker woff2 + NOTICE.txt (canonical)
solid/
  index.html          markup, font and hero preloads
  src/
    main.tsx          renders App into #root
    App.tsx           layout, rail scroll-spy, image observer
    styles.css        all styles
    data.ts           GENERATED, do not hand-edit
  public/
    assets/           GENERATED copy of ../assets, synced by the generator
    fonts/            GENERATED copy of ../fonts, synced by the generator
tools/generate-data.py  rebuilds solid/src/data.ts from assets/ and syncs
                        the solid/public copies
tools/test_generate_data.py  unit tests for the generator's parsers
reference/            the original design file this was built from
```

`solid/src/data.ts` is emitted by the generator. Edit
`tools/generate-data.py` instead, then re-run it.

## Adding weapons

1. Drop the JPGs into the matching folder in `assets/`. Naming convention is
   `NN_CLASS_Name.JPG` — `01_AR_M16.JPG`, `02_SR_Locus.JPG`. The number is the
   display order, the prefix is the class, the rest is the weapon.
2. Run `python3 tools/generate-data.py`. It rescans `assets/`, reads the pixel
   dimensions out of the image headers, rewrites `solid/src/data.ts`, copies
   `assets/` and `fonts/` into `solid/public/`, and retargets the hero-image
   preload in `solid/index.html` at the new first image.
3. If the weapon name in the filename reads badly, add its stem to `NAMES` in
   the generator. Unmapped names get derived from the filename automatically
   and are printed back so you can curate them.
4. Commit everything the generator touched, together with the new images.

Empty folders for the classes not yet added: `assets/SMG/`, `assets/Shotgun/`,
`assets/Marksman/`. The generator skips empty folders, so nothing breaks.

## Assets are the user's own

These are the user's personal CODM gunsmith screenshots. Do not rename,
re-crop, re-encode or remove them. The CODM logo and player badge are baked
into the top corners of every frame and stay that way.

The displayed weapon names come from the filenames and are the user's. If a
name looks wrong, ask before changing it.

## Type

**Hitmarker**, the Call of Duty brand typeface (designed by NaN for Koto,
2023). Self-hosted from the official Activision release, see `fonts/NOTICE.txt`.

- `HitmarkerText-VF.woff2` — variable, weights 400–700, used for body text
- `HitmarkerCondensed-Bold.woff2` — static bold, used for headings, the site
  title, the rail and the weapon names

Two families: Text for UI, Condensed for display. Do not mix them within a
role. Keep the site title, group headings and weapon names all in Condensed.

Hitmarker is not on Google Fonts, and CDN builds of these faces are often
stripped of their OpenType features, so the woff2 files are served from
`fonts/` directly. Keep them that way rather than reaching for a CDN.

## Colour tokens

`solid/src/styles.css` is three tiers, in this order. Components only ever read
semantic or component tokens, never primitives.

1. **Primitives** — raw values, `--p-canvas`, `--p-ink-100`, `--p-gold`
2. **Semantic** — purpose names, `--color-text-primary`, `--color-surface-1`,
   `--color-border-default`, `--color-accent`
3. **Component** — `--card-bg`, `--card-scrim`, `--rail-bg`, `--rail-border`

Never hardcode a hex value in a component rule. If you need a new colour, add
it as a primitive, give it a semantic alias, then use the semantic alias.

Dark mode only, on purpose. `color-scheme: dark` is set on `:root` so the
scrollbar renders dark. Do not add a light theme — every image is a dark
screenshot, a light theme would float dark cards on cream.

Contrast targets, verified against the canvas `#111310`:

| role | value | ratio |
|---|---|---|
| text primary | `#e9ebe5` | 15.5:1 |
| text secondary | `#83897e` | 5.2:1 |
| accent | `#e2b740` | 9.9:1 |
| border default | `rgba(255,255,255,.35)` | 3.2:1 |

Primary text sits deliberately in the 12–16:1 band. Pure white and pure
black are both avoided: off-white text reduces halation, near-black avoids
OLED smear.

Elevation is tonal, not shadow. `color-mix(in srgb, white 5%/7%, canvas)`
builds the surface scale; shadows do not read on a dark background.

## Conventions

- No explanatory comments in the code. Names carry the intent. The CSS tier
  banners (`Tier 1: primitives` and friends) are the exception.
- No `transition: all`. List the properties.
- Only `opacity` and `transform` get animated.
- Every `<img>` gets `width`, `height` and an inline `aspect-ratio` from the
  generator's data, plus `alt`. The first image is eager with
  `fetchpriority="high"`; the rest get their `src` from an
  `IntersectionObserver` with a 2000px root margin, so scrolling never
  outruns the downloads.
- Images get an `error` handler so a 404 renders a visible surface instead
  of an invisible hole.
- `user-select: none` globally, text selection is off by design.
- No horizontal scroll at 375px. The rail collapses to a sticky top bar
  below 1300px.
- `prefers-reduced-motion` is honoured. `overscroll-behavior: none` on `html`
  is scoped to `@media (pointer: fine)` so pull-to-refresh still works on
  touch.

## Gotchas

- **`solid/src/data.ts` is generated.** Editing it by hand gets overwritten on
  the next generator run. The copies under `solid/public/` are generated too;
  edit the root `assets/` and `fonts/`, never the copies.
- **Refresh returns to the top.** `history.scrollRestoration = 'manual'` plus
  a reset on mount, unless the URL has a hash — deep links to a category
  survive a reload.
- **The rail is a scroll-spy.** `solid/src/App.tsx` picks the last section
  whose top passes 30% down the viewport and marks that link active. It reads
  `getBoundingClientRect` on scroll, rAF-batched, so keep it that way.
- **The rail label and the folder name differ.** `assets/Assault rifles/`
  displays as "Assault Rifle", matching the in-game class names. The mapping
  is `CATEGORY_LABELS` in the generator.
- **`assets/` paths are URL-encoded** with `%20` for the space in
  "Assault rifles". The generator handles this.
- **Deploys are CLI-driven.** `solid/` is linked to the `saiesh-arsenal`
  Vercel project, but the git repo is not connected, so push alone deploys
  nothing. Run `vercel deploy --prod` from `solid/` after pushing.

## Git

Linear history, one commit per meaningful change. Commit generated
`solid/src/data.ts` and the `solid/public/` copies together with the asset
change that caused them. The repo uses SHA-256 object format; the GitHub repo
`saieshshirodkar/codm-guns` is SHA-256 too, so pushes must come from a
SHA-256 clone.

```
git add -A && git commit -m "..."
```

## Conventions for this file

Keep it accurate rather than aspirational. If the code stops matching this
document, fix the document in the same commit as the code.
