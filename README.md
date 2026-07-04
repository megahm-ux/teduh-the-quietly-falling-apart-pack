# Teduh — The Quietly Falling Apart Pack

*Gentle things for hard weeks.*

An offline, cinematic desktop companion to the Teduh printed journal pack.
Vite + Three.js + GSAP/ScrollTrigger + Lenis in the renderer, wrapped by
Electron for a double-click, zero-internet desktop app. All 27 scenes (title,
opening note, gentle note, before-you-write/voice note, how-to-use, 20 journal
prompts, film companion list, closing) are wired end-to-end with real copy.

## Running it

```bash
npm install       # installs everything locally, no CDNs
npm run dev       # Vite dev server only, in a regular browser tab
npm run electron:dev   # Vite + Electron together, as a desktop window
```

```bash
npm run build              # production web build -> dist/
npm run electron:build:mac # Electron .dmg -> release/
npm run electron:build:win # Electron .exe (nsis) -> release/
```

The app is fully self-contained at runtime: no fetches, no CDN scripts, a
strict CSP in `index.html`, and (in `electron/main.js`) a network request
blocker as a belt-and-braces guarantee it never touches the internet, even
by accident. Local storage (journal entries, drawings, voice replies) lives
in IndexedDB via Dexie — nothing leaves the machine.

> **Note on this build environment:** this repo was built in a sandboxed
> session whose outbound network policy allows `registry.npmjs.org` but
> blocks other hosts (including the GitHub release assets that Electron's
> `postinstall` downloads its prebuilt binary from). `npm install` here
> was run with `ELECTRON_SKIP_BINARY_DOWNLOAD=1`, so everything except the
> Electron binary itself is installed and was verified with real builds.
> Run a plain `npm install` (no env var) on a machine with normal internet
> access once before your first `npm run electron:dev` / `electron:build`
> — that lets Electron's postinstall fetch its binary, after which
> everything above works unmodified. The renderer (all scenes, 3D, autosave,
> drawing, PDF export) was verified end-to-end via `vite build` +
> `vite preview` + a headless Chromium pass with zero console errors.

## What's placeholder and needs swapping later

- **3D moment objects** — every "moment" (sunrise, teacup, candlelight,
  moon, etc.) in `src/three/objects/momentFactory.js` and
  `src/three/objects/shapeHelpers.js` is built from primitive Three.js
  geometry, not final art. Each builder has a `// TODO: swap for final
  GLTF export` comment. Swap in `GLTFLoader` calls per moment once
  Blender/Spline exports exist — the `createMoment(slug, accentColor) =>
  THREE.Group` contract can stay the same.
- **Voice note audio** — `public/audio/voice-note-placeholder.wav` is a
  synthesized placeholder tone (not the real recording — this build had
  no way to fetch the actual SoundCloud file). Replace it with the real
  bundled file and update `VOICE_NOTE_SRC` in `src/audio/AudioPlayer.js`.
- **Logo mark** — the leaf-crown logo in `src/scenes/SceneDOM.js`
  (`logoMarkup()`) is a simple hand-built line-art placeholder, not the
  real Teduh mark. Swap for the real logo SVG there.
- **Brand hex codes** — `src/styles/tokens.css` uses tasteful placeholder
  hex values matching the brief (cream `#F5F1E8`, sage `#7C8A72`, etc.).
  Swap in your brand file's exact values there; everything else in the app
  reads from these CSS custom properties.
- **Fonts are already real, not placeholder** — Fraunces (display serif),
  Inter (tracked label sans), and Source Serif 4 (body) are bundled locally
  via `@fontsource/*` npm packages (see `src/styles/fonts.css`), which is
  how the brief's "Canela/Fraunces/Playfair" character requirement is met
  with zero network requests and no licensing questions.
- **App icon** — no custom `.icns`/`.ico` is set yet in the `build` config
  of `package.json`; electron-builder will use its default until one is
  added.

## Architecture

- `src/scenes/sceneData.js` — single source of truth for all 27 scenes'
  copy, mood (fog/light/accent colors), and which 3D "moment" to show.
- `src/scenes/SceneDOM.js` — builds each scene's DOM from that data.
- `src/three/SceneManager.js` — one persistent WebGL room: camera, fog,
  bloom (`UnrealBloomPass`), lighting, idle motion, mouse parallax, and
  cross-fading between "moments" as scenes change.
- `src/scroll/ScrollController.js` — Lenis (slow, inertial) + GSAP
  ScrollTrigger; pins each scene briefly, reveals its content, and tells
  the SceneManager which moment/mood to show.
- `src/response/ResponseSystem.js` — the write/draw/voice panel used on
  each of the 20 prompt scenes, autosaving to `src/db/db.js` (Dexie/
  IndexedDB) on every change with a quiet "saved quietly" indicator.
- `src/nav/DotNav.js` — the moon-phase scene index.
- `src/export/exportPdf.js` — "Export my pages," compiling saved
  text/drawings into one PDF via jsPDF.
- `src/audio/AudioPlayer.js` — the custom play/pause player for the
  "Before You Write" voice note, with an AnalyserNode-driven pulse.

Everything respects `prefers-reduced-motion`: pinning is skipped, fades
shorten, and idle 3D motion (drift, parallax, grain) turns off.
