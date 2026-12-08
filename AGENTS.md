# Saiesh's Arsenal

A static showcase of 57 Call of Duty: Mobile loadouts — the user's own
unlocked gold camo gunsmith screenshots, grouped by weapon class.

The root site has no framework, no build step and no dependencies. Open it with
any static server. The `solid/` port below uses Vite and bun.

## Run it

```bash
python3 -m http.server 8000
# http://127.0.0.1:8000/
```

ES modules need a server. `file://` will not work.

## Solid port (live)

`solid/` is a Vite + TypeScript + SolidJS build of the same page. It is the
version deployed at https://saiesh-arsenal.vercel.app. The static site above
stays as the source of truth for assets and generated data.

```bash
cd solid
bun install
bun run dev
bun run build          # typecheck + Vite build into solid/dist
bun run lint           # oxlint, type-aware
bun run format:check   # oxfmt
```

`solid/public/assets` and `solid/public/fonts` are copies of the repo folders;
Vercel does not upload symlink targets, so the deploy needs real files. The
generator refreshes them along with `solid/src/data.ts` (typed `js/data.js`
minus the unused `file` field), `solid/src/styles.css` (derived from
`css/style.css` with the font paths rewritten), and the hero-image preload in
both `index.html` files. `solid/vercel.json` pins the build to bun and `dist/`.

## Layout

```
index.html            markup only, 28 lines
css/style.css         all styles, 372 lines
js/
  app.js              bootstrap, rail scroll-spy, 47 lines
  gallery.js          builds the sections and figures, 67 lines
  data.js             GENERATED, do not hand-edit
tools/generate-data.py  rebuilds data.js from assets/ and syncs solid/
fonts/                self-hosted Hitmarker woff2 + NOTICE.txt
assets/               the images, one folder per weapon class
reference/            the original design file this was built from
```

`js/data.js` is emitted by the generator. Edit `tools/generate-data.py`
instead, then re-run it.

## Adding weapons

1. Drop the JPGs into the matching folder in `assets/`. Naming convention is
   `NN_CLASS_Name.JPG` — `01_AR_M16.JPG`, `02_SR_Locus.JPG`. The number is the
   display order, the prefix is the class, the rest is the weapon.
2. Run `python3 tools/generate-data.py`. It rescans `assets/`, reads the pixel
   dimensions out of the image headers, and rewrites `js/data.js`.
3. If the weapon name in the filename reads badly, add its stem to `NAMES` in
   the generator. Unmapped names get derived from the filename automatically
   and are printed back so you can curate them.
4. That one generator run also writes `solid/src/data.ts`, derives
   `solid/src/styles.css`, copies `assets/` and `fonts/` into
   `solid/public/`, and retargets both hero preloads at the new first image.
   Commit everything it touched.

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

`css/style.css` is three tiers, in this order. Components only ever read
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
  `fetchpriority="high"`, the rest are lazy.
- Images get an `error` handler so a 404 renders a visible surface instead
  of an invisible hole.
- `user-select: none` globally, text selection is off by design.
- No horizontal scroll at 375px. The rail collapses to a sticky top bar
  below 1300px.
- `prefers-reduced-motion` is honoured. `overscroll-behavior: none` on `html`
  is scoped to `@media (pointer: fine)` so pull-to-refresh still works on
  touch.

## Gotchas

- **`js/data.js` is generated.** Editing it by hand gets overwritten on the
  next generator run.
- **Refresh returns to the top.** `history.scrollRestoration = 'manual'` plus
  a reset on load, unless the URL has a hash — deep links to a category
  survive a reload.
- **The rail is a scroll-spy.** `js/app.js` picks the last section whose top
  passes 30% down the viewport and marks that link active. It reads
  `getBoundingClientRect` on scroll, rAF-batched, so keep it that way.
- **The rail label and the folder name differ.** `assets/Assault rifles/`
  displays as "Assault Rifle", matching the in-game class names. The mapping
  is `CATEGORY_LABELS` in the generator.
- **`assets/` paths are URL-encoded** with `%20` for the space in
  "Assault rifles". The generator handles this.
- **Browser caching bites.** Chrome caches ES modules aggressively. After
  changing `js/data.js` or `js/gallery.js`, hard-reload, or the old module
  keeps serving and the change appears not to have applied.

## Git

Linear history, one commit per meaningful change. Commit generated
`js/data.js` together with the asset change that caused it.

```
git add -A && git commit -m "..."
```

## Conventions for this file

Keep it accurate rather than aspirational. If the code stops matching this
document, fix the document in the same commit as the code.
