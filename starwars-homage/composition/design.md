# A New Hope — Design

## Mood
Cinematic, nostalgic, dark, kinetic. First half held and contemplative; second half kinetic and tight.

## Palette
- Crawl yellow: `#FFE81F`
- Prologue blue: `#4BD5EE`
- Sunset apricot: `#FFB347`
- Sunset secondary: `#FFD27A`
- Engine cyan: `#9FE9FF`
- Laser red: `#FF3030`
- Void black: `#0A0A0A`
- Star white: `#F5F5F5`

## Typography
- Crawl: `"Star Jedi", "Times New Roman", serif` — embedded via `@font-face` from `fonts/star-jedi.woff2`.
- Prologue card and HUD: `"Helvetica Neue", "Arial", sans-serif`. Body weight, slightly tracked.
- Title card: serif (system fallback acceptable), italic on the focal word.

## Corners
Flat. No rounded corners except where the cockpit canopy demands a curved path.

## Depth
Flat. No drop shadows. Glow allowed on engines, lasers, and the screen-flash. Heat haze allowed on the sunset horizon.

## What NOT to Do
- Do NOT render the Lucasfilm/Disney logo as a raster.
- Do NOT use John Williams' score. The only audio is `audio.mp3`: an original soundtrack made entirely by `sound.py` (chord pad, wind, engines, generic bolts, explosion; no melody), about −14 LUFS, 42 s. If a scene changes length or an event moves, change the times in `sound.py` too.

## Reference material
Reference stills (1977 frame grabs, logo SVG) are kept OUT of the repo — they are Lucasfilm-copyrighted. Only the text notes in `refs/**/STYLE.md` and `refs/SYNTHESIS.md` are committed; they describe what each still showed.
- Do NOT introduce Three.js — every scene must use HyperFrames-native primitives (CSS, SVG, GSAP, raw WebGL fragment shaders on a `<canvas>`).
- Do NOT call `Math.random`, `Date.now`, or use `requestAnimationFrame`-driven state.

## How film.mp4 is made
1. Render each scene on its own (a root file with only that scene, starting at 0) at 240 fps, without the `<audio>` element. The whole film at once needs about 10 GB of temporary frames.
2. HyperFrames 0.6.47 rounds every seek to 30 steps a second inside the page, whatever `--fps` says. For smooth motion set `canonicalFps:30` to 240 in the installed runtime and update its checksum in `hyperframe.manifest.json`.
3. In ffmpeg: average 3 of every 4 frames to 60 fps (motion blur), add a soft glow from the bright parts (blurred quarter-size copy, screen, 0.34) and light grain (`noise=alls=4:allf=t`), join the scenes, add the sound.
4. Export `film.mp4` (1080p60, CRF 19) and `film-720.mp4` (720p30, CRF 22, phones).
Layers that are not clips (dust, cirrus) must start and end at `autoAlpha: 0`, or they show in other scenes.
