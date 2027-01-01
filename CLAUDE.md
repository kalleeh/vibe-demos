# vibe-demos — instructions for Claude

This repo is a public collection of small interactive demos built live with the user. Each demo is its own subfolder of plain static HTML/CSS/JS. The root is an editorial-style "studio portfolio" landing that links to every demo.

**Live URL:** https://kalleeh.github.io/vibe-demos/ — each demo lives at `https://kalleeh.github.io/vibe-demos/<slug>/`. GitHub Pages serves `main` from the repo root. Push to `main` = deploy. There is no build step.

## Repository layout

```
vibe-demos/
├── CLAUDE.md           ← this file (lean core; loaded every session)
├── .claude/rules/      ← path-scoped playbooks (load only when editing matching files)
├── README.md           ← human-facing list of demos (mirror of works index)
├── index.html          ← editorial "studio" landing page; contains the works index
└── <slug>/             ← one folder per demo, kebab-case slug
    ├── index.html      ← demo entry point, served by Pages
    └── ...             ← any other assets the demo needs
```

### Non-demo folders (not works-index entries)

- `thumbs/` — the landing's own imagery: works-index thumbnails (`<slug>.jpg`, 1280×720), `hero-band.jpg`, `paper-texture.jpg`, `divider.webp`. Every file here is precached by root `sw.js`.
- `backends/config.json` + `sync-backends.sh` — registry of PocketBase backends (host alias, domain, port per slug) and the idempotent deploy script that converges the server from it.
- `docs/superpowers/` — dated plans (`plans/`) and design specs (`specs/`) written before larger features; history, not runtime.
- `scripts/` — the kids-bookshelf catalog build tooling (`scripts/kids-bookshelf/`). Changwon's data pipeline lives in `changwon-homes/scripts/`, not here.

## Domain playbooks (`.claude/rules/`)

Detailed guidance lives in path-scoped rule files that auto-load when you edit a matching file. Read the relevant one before working in that area:

- **`ai-demos.md`** — the shared AI backend is retired (2026-12-19); demos make no AI or LLM calls. Short note on what that means for new demos.
- **`threejs.md`** — 3D rendering fidelity stack, code-built models, Kenney CC0 assets, `paintKenney`. Reference: `molecule-journey/`.
- **`pwa.md`** — installable PWA shell (manifest, icon, per-demo + root service workers, cache invalidation). Reference: `intake-companion/sw.js`, root `sw.js`.
- **`pocketbase.md`** — optional persistence/sync backend (decision tree, migrations, security tiers, local-first fallback, `sync-backends.sh`). Reference: `tinywings/`. **Always check Context7 before backend work.**
- **`loading-ux.md`** — visible-motion loading states for any async work.

## Currently shipped demos

Verify with `ls` before recommending — this list can drift.

- `sweden-food-guide/` — Korean-language interactive travel + food guide for Sweden. Client-only core; optionally lazy-loads PocketBase (`sweden-food-guide.pb.gurum.se`) for a shared community feed, local-first fallback.
- `molecule-journey/` — Three.js scrollytelling, six chapters following one methane molecule from LNG carrier to Seoul kitchen flame. `scenes.js` = all models, generated in code after the real equipment (Moss carrier at a jetty, cut-open full-containment tank, open rack vaporizer, buried main in section, kitchen, nine-atom combustion); `index.html` = renderer, per-chapter `states` (camera, light, `side` = half of the screen the scene sits in), copy and hotspot numbers. Figures were checked against KOGAS pages on 2027-01-01 (sources in the `HOTSPOT_DATA` comment; the saved poster repeats them). No asset downloads. Bump `CACHE` in its `sw.js` on changes.
- `live-globe/` — interactive 3D Earth (Three.js), live time/weather/sunrise/sunset for Seoul ⇄ Stockholm, pre-written "right now" snapshots.
- `intake-companion/` — Korean traditional medicine (한방) intake assistant. Voice-in, structured 변증/처방/경혈 brief from canned example cases (the former live AI mode is gone).
- `korean-mbti/` — short Korean MBTI test (28/93 items); 16-type 도감 and a 궁합 (compatibility) view.
- `resonans/` — calm sketchbook game on a hand-drawn cream-paper string. Real 1D wave physics; no score, no timer.
- `clinic-admin/` — Korean 한방병원 administration workspace, PoC on demo data only. PIN-locked, encrypted-at-rest ES-module app (`js/core`, `js/security`, `js/tabs`) organised as five areas + two utilities: 홈 (todo/KPIs derived from every other area via `claims-shared` · `patients-shared` · `reporting-shared` and `core/calendar.js` deadline sources), 환자 (intake board + 입원·병상 bed board with leave log + 자보 지불보증 · 서류 발급 대장 · 비급여 설명·동의 trackers, pid-only), 청구 (claim batch 청구 묶음 → 상병 정비 → 자보/건보 대조 → 이의신청 → 입금 관리 insurer payments with the 14-day deadline and bank-file matching; `Appeals` in `claims-shared.js`), 보고·기록 (연말정산 · 비급여 + tariff history · 보존 + 파기 대장), 조직 (profile · roster/OCR/logins · accreditation · data-processing register · master upload), plus ⌘K search and the rule-based AI 어시스트 drawer (canned code suggestions, nothing leaves the browser). Security: every name/번호-bearing key is in `store.js SENSITIVE_KEYS` (or enrolled by `lifecycle.registerRows({encrypted:true})`) as an AES-GCM envelope; the processing register must show 0 미등록. Two code spaces share the `예시-NN` shape: `data/jabo.json` fee codes vs `data/bigeup.json` Tariff codes — pass Tariff codes as `bigeupItems`, never `items`. Shared single-clinic instance since 3.0.0-poc: users + PIN auth + intake board on `clinic-admin.pb.gurum.se` (migration 005 + `pb_hooks/identity.pb.js`; `staff_keys` holds each user's wrapped master key, readable only by that user; `workspace.directory` is public-read by design — disclosed in-app). Entity sync since 3.1.0-poc: every Store key except `ui.*`, `__*`, pbUrl, player-id and `ai.draft` syncs as E2E ciphertext via `sync_blob`/`sync_file` (migration 006; `js/core/sync.js`: LWW per key, encrypted outbox, conflict ring, activity union by id). Stays and payments (3.3.0-poc) are one key per record (`stays.<id>`, `payments.<id>`, via `recordStore()` in `patients-shared.js`), so two people editing different records do not overwrite each other; the older trackers are still one key per list. `body.real-clinic` (any clinic other than the sample one) hides the sample/demo steps. Dates are LOCAL (`todayISO()` in `core/dom.js`), never `toISOString().slice(0, 10)`. Deploy order: backend (`./sync-backends.sh`) BEFORE pushing the frontend. `tools/e2e.mjs` starts a fresh local PocketBase 0.40.2 via `tools/pb-local.mjs`. Maintenance contract after ANY change: `node clinic-admin/tools/check-sw-shell.mjs` (bump `sw.js` CACHE + `APP_VERSION`), `node clinic-admin/tools/i18n-extract.mjs` (0 missing / 0 dupes; KO is the source of truth, EN complete), `node clinic-admin/tools/e2e.mjs` and `--mobile` (zero page/console errors; separate ports and data, so run both at once; `E2E_KEEP=1` lists every failed check instead of stopping at the first).
- `tinywings/` ("Sketchwings") — one-tap arcade glider over pencil hills with a day/night cycle. **Canonical PocketBase demo** (shared leaderboard with one row per player + weekly tab, local-first fallback). Physics runs in fixed 120 Hz steps, and the hills change daily (`courseSeedDay()` in `index.html`; return 1 for the old fixed course). Reuses `assets/hero-mood.webp` as its works-index thumbnail (path is in root `sw.js` allow-list).
- `starwars-homage/` ("A New Hope") — 42s cinematic homage rendered to MP4 via the HyperFrames CLI. Ships `film.mp4` + `poster.jpg`; research in `composition/refs/`. (Renders to MP4 — no Three.js at runtime.)
- `changwon-homes/` ("Changwon Home Finder") — Korean-language Leaflet map of ~900 real Changwon apartment complexes from 국토교통부 실거래가, each marker scored (green=good deal → red=overpriced) and sized by 평형, with per-평형 price-vs-local-peers detail. Data is baked to a static `data.json` (build scripts in `changwon-homes/scripts/`); the page is client-only, no API key, works offline. (Has a `pb/` upload chute for the data-build pipeline only — not part of the live demo.)
- `kids-bookshelf/` ("책친구 — Kids Book Friend") — Korean crayon-picture-book recommender for ages 0–9. Deterministic offline scoring over an append-only ~390-title catalog (`catalog.js`, see `CATALOG.md`). Client-only, no backend.
- `contraption-lab/` ("Contraption Lab") — a modern *Incredible Machine*: drag parts to build Rube Goldberg contraptions, then Run the physics (Matter.js, vendored, no build step). 20 verified-solvable levels, 42 parts, community level editor + optional PocketBase accounts/leaderboards. Maintenance contract: run `contraption-lab/tools/solve-verify.mjs` after ANY level/parts change (design notes in `contraption-lab/DESIGN.md`; longer-form specs/plans in `docs/superpowers/`).
- `hangul-particles/` ("Hangul Particles") — Three.js shader piece: type a Korean or English word and tens of thousands of GPU particles scatter and reassemble into the glyphs live as you type. Glyph mask sampled from an offscreen canvas into a custom `ShaderMaterial`; tap to poke; five preset words; `prefers-reduced-motion` swaps to a crossfade. Client-only, no backend. PWA.
- `korean-words/` ("Korean Words") — Swedish-language vocabulary game for kids learning Korean. 9 categories (Sino-Korean + native numbers, vehicles, fruit & veg, animals, colors, body parts, household things); Explore mode taps a card for Korean TTS + romanization + Swedish translation, Play mode has three games (Listen & tap, Memory, True/False), each a capped 10-question session with a synthesized applause sting on completion (no audio files, no spoken praise). A 9th "Test" category mixes all categories into one 10-question quiz (counting questions using correct native-number + counter grammar, "how many more?" arithmetic, and category classification). Client-only, no backend. PWA (installs standalone so pinch/double-tap zoom is fully disabled — important for a kids' touch game).
- `emberfall/` ("Emberfall") — gothic isometric action RPG on Three.js r186 WebGPU (WebGL2 fallback), TSL shaders; town / moor / procedural three-floor dungeon with a three-phase boss, loot, skill tree, gamepad, localStorage saves under `emberfall.*`. **Exception to the no-build rule:** this folder is the checked-in `dist/` of a separate Vite + TypeScript source repo (~59 MB incl. CC0 textures/audio, relative `base: "./"`). Never hand-edit the hashed bundles; rebuild there (`npm run build`) and rsync `dist/` here.
- `apartment-walkthrough/` ("Apartment Walkthrough") — first-person walk through two Blender-modelled flats picked on the start screen (`?flat=flat1|flat2`, default flat 1; the menu has "Switch apartment", a page load, not an in-place swap), Three.js r186 (WebGL2), daylight baked in Cycles into per-group albedo atlases + light maps (`MeshBasicMaterial` map + lightMap), glass/metal swapped in at runtime by material name, 2D occupancy-grid collision, minimap, viewpoint jumps, pointer-lock mouse look on desktop and a thumb joystick + drag-to-look on touch. Apartment 1 (two rooms, balcony, ~265k triangles) has sixteen switchable props (TV with two generated channels, an original fantasy-game screen on the computer, five lamps, hob, three window sashes, shower curtain, three doors, music); apartment 2 (four rooms, balcony, ~235k triangles) has thirty-nine (three screens, fifteen lamps, hob, nine window sashes, two shower doors, eight doors, music). They are named GLB nodes with real pivots, driven by one interaction system (E/F, click while locked, or the touch action button; a "Things to switch" list and a Sound button in the menu); sound is synthesised with Web Audio; per-room reflection probes; optional desktop path-traced still mode (P, vendored `three-gpu-pathtracer` + `three-mesh-bvh`, BVH built in a blob worker). The exterior is a procedural 3D courtyard. Assets are fetched same-origin with a byte progress bar and only for the chosen flat: `assets/flats.json` (the list of flats, their start-up sizes and the shared files), `assets/shared/` (the Draco decoder), and per flat `assets/<flat>/manifest.json` + `scene.json`, Draco GLB, light-map PNGs, `env.jpg`, `preview.jpg` (the selector card, a generated render), ~17 MB (apartment 1) or ~18 MB (apartment 2) eager plus ~1 MB lazy (roughness maps and `sky.hdr`); CSP `connect-src 'self'`. PWA whose `sw.js` precaches the shell and each flat's eager files as that flat is visited, and is network-first (cache name carries a content hash, so each publish invalidates it). **Exception to the no-build rule, like emberfall:** the whole folder is generated by a Blender export (`export_web.py --public`, per flat) and a publish script (`web/tools/publish.mjs`, both flats) in a separate local project; never hand-edit it, re-export and re-publish, then run that project's `web/tests/site.py <repo> --flat <id>` for each flat before pushing. The public export replaces the framed artworks with generated pictures and ships no listing-photo pixels; the publish script refuses a photo-texture export. Each re-publish adds ~35 MB of history (two flats), so batch changes.
- `truck-cab-study/` ("Scania R-series cab"; the page itself is titled "Tractor cab study") — interactive 3D study of a Scania R-series Highline 4x2 tractor, Three.js r186 (WebGL2), geometry, materials and textures all generated in code from public dimensions: walk-around views, doors/lockers/mirrors/hatches, climb into the driver seat, a Design mode with cab options, a photo mode (O, vendored `three-gpu-pathtracer` + `three-mesh-bvh`), a cluster and centre display on a small vehicle simulation, and seven scenarios (depot yard by day and night, and a moving procedural motorway world around a stationary truck with traffic, signs, bends and rain; the indicator `,` `.` changes lane when the lane is free). WebXR: an "Enter VR" button appears only on a secure (HTTPS or localhost) origin whose browser reports immersive-vr support, seats the user at the driver's design eye point at 1:1 scale and presses cab controls with controller rays or hand pinch; it is verified with an emulator only, not yet on a headset, and VR needs HTTPS (it is hidden on `file://` and in Firefox). Real-names build (`--neutral-names off`): names are exactly as the offline app has them (page title "Tractor cab study", roof option "Highline", logos are the app's neutral placeholders, no maker name in the page), so the landing row, README and this file name the truck; the site carries an "independent study project, not affiliated with or endorsed by any vehicle manufacturer" notice on the start page, `about.html` and `404.html`. ~25 MB, 319 files (the lite asset set; start-up download ~10.4 MB, the rest streams), every request same-origin, CSP meta tag `default-src 'self'` with `connect-src 'self' data: blob:` (it needs `'unsafe-eval'` for the Basis texture transcoder's worker), no third-party host, no backend, no analytics. Keys in localStorage are under `truck3d.` (the origin is shared with the other demos). **Exception to the no-build rule, like emberfall and apartment-walkthrough:** the folder is generated by `scripts/build-site.sh --base /vibe-demos/truck-cab-study/ --neutral-names off` in a separate local project (Blender in headless mode for the geometry, JS for the app) and copied here with `rsync -a --delete --exclude .nojekyll <build>/ truck-cab-study/`; never hand-edit it, rebuild and re-copy, then run that project's offline, negative, dormant, short-scenario and WebXR-emulator suites against the served path before pushing. The build writes a `.nojekyll` that is left out here on purpose: GitHub Pages only honours it at the repo root and Jekyll drops dot-files anyway; the folder has no other `_`/`.` path, so Jekyll (legacy Pages build) serves it whole. Not a PWA: no manifest and no service worker (`manifest-src 'none'`), and the root `sw.js` already skips anything under `truck-cab-study/`. Its `404.html` is a page of the demo, not the site's 404. Reference photos are never shipped (the build refuses them); the folder holds no local paths, e-mail addresses or internal names. Re-publishing adds whichever slice files under `assets/` changed to git history, so batch changes.
- `flygverkstan/` ("Flygverkstan") — Swedish-language 3D aircraft-building game, phone first (portrait bottom sheet, landscape/desktop side panel). Loop: order → buy parts → mount → tighten bolts (hold, release in the green zone) → test flight → sell → upgrade. Three.js r160 vendored, every model and sound generated in code, client-only, localStorage `flygverkstan.v1`, PWA. `data.js` = parts/prices/orders/economy (orders are generated from a build the player can afford; an advance order prevents dead ends), `models.js` = part geometry + bolt positions, `world.js` = hangar and flight scenery, `main.js` = state, camera, touch and UI, `fly.js` = free-flight model, motion-sensor steering and instruments, `land.js` = procedural miniature Sweden (1 km = 16 units: height map, six towns with landmarks, airports, sky); both load on demand. Motion sensors need https and a tap (`requestPermission` on iOS), so tilt only works on the published page or localhost. Bump `CACHE` in its `sw.js` on changes.
- `tandlakaren/` ("Tandläkaren") — Swedish-language, half-realistic, half-silly 3D dentist simulator, phone first. Loop: waiting room → talk → examine → choose treatment → treat by hand (tandsten, puts, hål, krona, dra) → receipt with stars and money → clinic upgrades. Three.js r160 vendored, every model and sound generated in code, client-only, localStorage `tandlakaren.v1`, PWA. `data.js` = 13 patients (look, lines, nerves), treatments, prices, upgrades; `main.js` = state, camera, touch, UI; `clinic.js` = room, lamp, `VIEWS`; `head.js` = patient body and face with moods and a real mouth opening (`HAIR_STYLES`, optional photo skin via `look.face`, used by the patient "Chefen" with `assets/chefen.jpg`, published with the pictured person's consent); `mouth.js` = teeth (FDI ids), damage and treatment progress; `tools.js` = instruments, including the mirror, which renders a real planar reflection (`reflector`, one extra scene render while it is out). Mouth space: 1 unit = 1 cm, +Z out of the mouth, +Y up; `head.group.add(mouth.group)` and `mouth.setOpen(head.openness)` every frame. `?test` exposes `window.tand` for browser tests. Bump `CACHE` in its `sw.js` on changes.
- `rope-access/` ("Rope access") — two portrait films (1080×1920, captions, sound effects, no voice), each in Swedish and English: `basics-{sv,en}.mp4` (135 s) and `transfer-{sv,en}.mp4` (87 s, rope-to-rope), plus `.jpg` posters. Player page with film, language and chapter buttons (`TIMES` in `index.html` must match the films; state in `?film=&lang=`); no JS libraries, no PWA. Content follows AFS 2023:11, 15 kap. 17–18 §§ (two independent ropes, following backup, secured tools, someone else present, chin-strap helmet without front peak); equipment types with EN standards, CRESTO named as an example of a Swedish supplier. Frames are drawn by a Python script (skia) in a separate local project; re-render there and copy here (~36 MB per re-publish, so batch changes). Not reviewed by a certified instructor: keep the "not training" notice on the page and in the films.

## Future ideas

A backlog of demo pitches lives in [IDEAS.md](./IDEAS.md). When the user asks "what should we build next", read that file. Mark a pitch `🟢 shipped` when it ships.

## The maintenance contract — READ THIS BEFORE EDITING

Whenever you **add**, **remove**, or **rename** a demo, update three things in the same commit. They mirror each other; if they drift, the studio looks broken.

### 1. The demo's own folder
- Slug is **kebab-case** (`sweden-food-guide`).
- Entry point is `<slug>/index.html` so Pages serves it without a trailing filename.
- Any CSS/JS/assets live next to that file. Demos are self-contained — do not share CSS/JS across demos unless asked.

### 2. The root `index.html` works index
The works index is `<section class="works" id="works">` in `index.html` — the visible portfolio. Every shipped demo gets one `<a class="work" ...>` row.

When **adding** a demo:
- Pick the next two-digit number (`01`, `02`, …). Numbering is **chronological by ship order, never reused** — if `02` is later removed, `02` stays retired; do not renumber.
- If a `data-status="soon"` placeholder sits at the right number, replace it rather than appending after it.
- Update the `<div class="count">` text (`Index / NN entries`) to the number of **shipped** entries (exclude `soon` rows).
- Add a thumbnail: a 1280×720 JPG at `thumbs/<slug>.jpg` (PNG/WebP if the source needs it — match what's there), referenced inline via `<span class="thumb"><img src="./thumbs/<slug>.jpg" ...>`. A demo may instead reuse one of its own hero assets (e.g. tinywings); if so, add that path to the root `sw.js` cross-demo allow-list so the landing's SW can cache it.
- Add the thumb path to root `sw.js` `SHELL` and **bump root `sw.js` `CACHE`** (`vibe-root-vN` → `vN+1`) whenever you add, rename, or regenerate a thumb — thumbs are cache-first, so installed clients otherwise keep the old file.
- If fewer than 3 visible rows total, top up with `data-status="soon"` placeholders. If 3+ shipped, drop the placeholders.
- Match the existing visual grammar: `<span class="num">`, `<span class="title">` with one word italicised in `<em>`, `<span class="tags">` (3 short uppercase phrases separated by `<br>`), `<span class="thumb">`, `<span class="year">`, `<span class="arrow">→</span>`.

When **removing** a demo: delete the folder; remove its works-index row; decrement the count; delete `thumbs/<slug>.jpg` (and remove the path from root `sw.js`); if the slot was mid-sequence, insert a `data-status="soon"` placeholder at that number (do NOT renumber later entries).

When **renaming** a demo: move the folder to the new slug; update the row `href`; rename the thumbnail + update its `<img src>` and the path in root `sw.js`; update the `README.md` link.

> Legacy note: an earlier landing used a cursor-follow `data-preview` + `labels` map. That's gone — rows now use only the inline `<span class="thumb">`. Do not reintroduce `data-preview` or a `labels` map.

### 3. `README.md`
The `## Live demos` section mirrors the works index in plain markdown — one bullet per shipped demo (path, title, one-line description). Keep it in sync with any works-index change.

## Editorial / styling rules for the landing

The landing is intentionally editorial — cream paper, grain overlay, Fraunces serif display, Inter body, JetBrains Mono for metadata. Don't drift without being asked.

- New works-index rows reuse the existing classes — do not invent new ones.
- The italicised word in each `<span class="title">` is the focal word; pick one that reads well as a serif italic (usually a noun).
- Tags are 3 short uppercase phrases — keep them concise (overlong tags break the right-hand column).
- The accent (rust orange `#b04a2f`) is reserved for hover, italic emphasis, and the live indicator — not incidental UI.
- Top marquee phrases can be edited freely; keep them short and italic-friendly.

## Deployment & verification

Pages serves whatever is on `main`. After pushing:
1. Wait ~30–60s for the build.
2. `curl -s -o /dev/null -w "%{http_code}\n" https://kalleeh.github.io/vibe-demos/<slug>/` → expect `200`.
3. Optionally `curl -s https://kalleeh.github.io/vibe-demos/ | grep -c "<expected text>"` (Pages caches; the first few requests may return the previous build).

Do not enable workflows, custom domains, or branch-protection without the user asking. Pages settings live at `gh api repos/kalleeh/vibe-demos/pages` — only touch on explicit request.

## Things to NOT do

- Do not introduce a build tool, framework, or package.json. Demos are plain static files. (`sync-backends.sh` is a backend deploy script, not a frontend build step.)
- Do not share CSS between the landing and individual demos — each has its own visual identity.
- Do not commit secrets, analytics scripts, or trackers.
- Do not force-push `main` unless the user asks.
- Do not edit `index.html` styling without preserving the editorial grammar above.
