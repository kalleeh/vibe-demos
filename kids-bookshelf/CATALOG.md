# 책친구 catalog — append guide

`catalog.js` is the **single data spine** for the kids-bookshelf demo. Scoring, card
and rendering all read `window.BOOKS` at runtime. To add a book you
only touch this one array — nothing downstream needs editing.

The list is **append-only**. Never reuse or renumber an `id`. A book you remove leaves
its `id` retired forever (so saved/shared state never points at the wrong title).
To stop recommending a book you can't confirm, set `off: true` and leave the row in place:
old links and saved lists still show it, new picks never do.

## Schema

Every field is required except `titleRoman`, `isbn`, `topics` and `off`.

| field        | type                  | notes |
|--------------|-----------------------|-------|
| `id`         | string                | stable kebab slug, globally unique, NEVER reused. The original hand-typed Korean entries use a `kr-` prefix (e.g. `kr-gureumppang`) and are kept as-is; **new Korean ids use `ko-`** (the build emits `ko-<slug>-<hash>`), English use `en-` (e.g. `en-gruffalo`). Both prefixes exist in the file — do not rename the old ones |
| `lang`       | `"ko"` \| `"en"`      | drives the 🇰🇷/🇬🇧 flag and cover behavior |
| `title`      | string                | canonical title in its own script (한글 for `ko`, English for `en`) |
| `titleRoman` | string? (optional)    | romanization / original English title — EN-reader reference only |
| `author`     | string                | in its own script |
| `publisher`  | string                | |
| `ages`       | string[]              | subset of `["0-2","3-4","5-6","7-9"]` |
| `level`      | enum                  | `보드북` \| `그림책` \| `책읽기` \| `초기챕터북` |
| `themes`     | string[]              | from `THEME_VOCAB` (see below). **The first one is what the book is mostly about**: it scores double and is the word shown on the card |
| `mood`       | string[]              | from `MOOD_VOCAB` |
| `topics`     | string[]? (optional)  | what the note ("한마디") can ask for beyond a theme: `새동생 배변 똥 등원 화 이별 치과 편식 중장비 소방차 기차 곤충 바다 눈 걱정 목욕 무서운 크리스마스 강아지 고양이 토끼 곰`. Only when the book is really about it |
| `blurb`      | string                | "어떤 책이에요?": one or two sentences on what happens in the book. Always 한국어 in 해요체 (`-요`), even for EN books. No claims you have not checked |
| `readAloud`  | string                | "읽기 팁", one line, folded on the card. 한국어, 해요체 |
| `cover`      | `{emoji, palette[]}`  | SVG placeholder cover; `palette` is 2 hex colors |
| `isbn`       | string? (optional)    | ISBN-13. EN titles use it to swap in an Open Library cover; KO titles carry it only as the record of the checked edition. Omit if unsure |
| `off`        | `true`? (optional)    | never recommended, still resolvable by `id` |
| `source`     | `"curated"` \| `"ai"` | launch data is `curated`; promoted AI suggestions are `ai` |
| `quality`    | number 0–1            | build-time prior — award winners / canonical classics score higher. Used as a small ranking nudge so strong titles surface first on ties. Present on **all generated entries** (the build pipeline assigns it; hand-appended books may omit it and fall back to the neutral default **0.7** — the same value in both `build-catalog.mjs` and `app.js`). |

### Controlled vocabularies

**Source of truth is `scripts/kids-bookshelf/build-catalog.mjs`** (`THEME_VOCAB`, `MOOD_VOCAB`,
`AGES`, `LEVELS`); `emit` writes the theme/mood arrays into `catalog.js` and refuses to run if
`catalog.js` has drifted from them. The picker chips read `window.THEME_VOCAB` / `MOOD_VOCAB`
at runtime, so they follow automatically. The lists below are a copy for reference:

```
THEME_VOCAB: 공룡 우주 동물 공주 자동차 탈것 그림그리기 잠자리 자연 음식 가족 친구 감정 일상 환상 모험 숫자/글자 유머
MOOD_VOCAB:  웃긴 따뜻한 모험 학습 잔잔한
```

> Note: `환상` and `모험` exist in **both** lists where it makes sense — but `환상` is a
> theme only (it is **not** a valid `mood`). `모험` is valid as both a theme and a mood.
> When in doubt, check membership against the two arrays above; the validator below
> rejects any off-vocab string.

## How to add a book (worked example)

Append one object to the `BOOKS` array. A complete Korean example:

```js
{
  id: "ko-ddalgi-mujigae",              // unique kebab slug; new ids use ko- / en- (legacy kr- ids stay)
  lang: "ko",
  title: "딸기 무지개",                  // 한글 canonical title
  author: "홍길동",                      // 한글
  publisher: "보림",
  ages: ["3-4","5-6"],                   // subset of the four bands
  level: "그림책",                       // one of the four levels
  themes: ["음식","자연","감정"],         // all from THEME_VOCAB
  mood: ["따뜻한","잔잔한"],              // all from MOOD_VOCAB
  blurb: "딸기밭에 뜬 무지개를 따라가는 아이의 하루를 담아 계절의 설렘을 느끼게 해요.",
  readAloud: "무지개 색을 손가락으로 짚으며 색 이름을 함께 말해 보세요.",
  cover: { emoji: "🍓", palette: ["#e8595e","#7fb069"] },  // emoji + 2 hex colors
  // isbn: "978...",                     // optional — only for verified editions
  source: "curated"
}
```

English books are identical in shape, with `lang: "en"`, an English `title`/`author`,
`blurb`/`readAloud` still written **in Korean** (the audience is a Korean parent), and an
`isbn` where a real edition can be verified: open both `https://openlibrary.org/isbn/<isbn>`
and the cover itself, because many wrong ISBNs are real ISBNs of some other book (the card swaps the SVG for an Open Library
cover at `https://covers.openlibrary.org/b/isbn/<isbn>-M.jpg`). If you are not confident
an ISBN is real, **omit it** — a missing ISBN just keeps the SVG placeholder cover, which
is fine. Never fabricate an ISBN.

Check every new or changed book against a bookseller, publisher or library page (Aladin for
Korean titles) and add the page to `scripts/kids-bookshelf/sources/checked.json`.

**After any change** raise the version in three places together: `catalog.js?v=N` and
`app.js?v=N` in `index.html`, and the same two paths plus `CACHE` in `sw.js`.

## Build pipeline (how the catalog is generated)

The bulk of the catalog is now generated, not hand-typed. The pipeline lives at
`scripts/kids-bookshelf/build-catalog.mjs` and runs **build-time only** (the deployed
demo never calls a model). The enriched title list lives in
`scripts/kids-bookshelf/enriched.json`; the enrich step that produced it called an AI
proxy that is retired and was removed, so only the emit step remains:

- **Emit** (`node build-catalog.mjs emit`) sanitizes tags (drops anything off-vocab), merges
  new enriched rows into the existing books (append-only; a row whose `id` or title is already
  there is skipped, so the version in `catalog.js` wins) and regenerates `catalog.js`. Then it
  runs the check below. The `real`/`confidence` flags **never drop a title automatically**:
  emit prints them and a human moves a confirmed fake into
  `scripts/kids-bookshelf/sources/blocklist.json` (`"blocked": ["<lang>|<title>"]`).
- **Check** (`node build-catalog.mjs check`) looks up every English ISBN at Open Library and
  fails if one is unknown or belongs to a book with another title. Takes a few minutes.

To grow the catalog, add fully-formed rows to `enriched.json` and re-run emit.
Hand-appending a single book directly to `catalog.js` (the worked example above)
still works and is fine for one-offs.

## Recommendation is deterministic & offline

Recommendations are computed entirely in the browser with **no runtime LLM**. Chips and note
become wishes; each language then fills its three places in this order: right age before near
age, books that match a wish before the rest, unseen before seen, then by score. When no unseen
match is left, the page says so and shows similar books.

The result is mirrored into the URL hash: `#age=3-4&t=공룡&m=웃긴&b=<six codes>`. Each code is
a short hash of a book `id`, so a link shows exactly the same six books even after the catalog
grows. The note is never put in the link. Old links (`s=` and `n=`) still open.

### `NOTE_LEXICON` (in `app.js`)

```js
{ kw: ["치과","충치","dentist"], topic:"치과", need:true }   // books with that topic come first
{ kw: ["공룡","dino"], theme:"공룡" }                        // same, for a theme
{ kw: ["엄마","아빠"], soft:"가족" }                          // only nudges the order
{ kw: ["웃긴","funny"], mood:"웃긴" }                         // only nudges the order
```

`need:true` marks a situation the family is in: "치과를 싫어해요" still asks for a dentist book,
while "공룡은 싫어해요" leaves dinosaurs out. Words like 말고/빼고/그만 (and `no`, `without`)
turn any wish off. Negation works per stretch of the sentence (`stretches()`), so
"공룡 말고 자동차" drops one and asks for the other.

Matching rules for `kw`:

- **Korean keys** are case-insensitive substrings and must be **2+ syllables**. Single
  syllables are banned — `화` fires on 동**화**책, `별` on 특**별**한, `잠` on 잠깐 — so
  write the inflected forms you actually mean (`화나`, `별자리`, `잠들`). `똥` is the one exception.
- **Latin keys** match **whole words only** (`\b…\b`, case-insensitive) — `car` no longer
  matches s**car**y and `plane` no longer matches **plane**t. Add plurals explicitly (`cars`).

## Validate after editing

There is no test framework — this snippet **is** the test. From the repo root:

```bash
node -e '
  global.window = {};
  require("./kids-bookshelf/catalog.js");
  const B = window.BOOKS, T = new Set(window.THEME_VOCAB), M = new Set(window.MOOD_VOCAB);
  const bands = new Set(["0-2","3-4","5-6","7-9"]);
  const levels = new Set(["보드북","그림책","책읽기","초기챕터북"]);
  const topics = new Set("새동생 배변 똥 등원 화 이별 치과 편식 중장비 소방차 기차 곤충 바다 눈 걱정 목욕 무서운 크리스마스 강아지 고양이 토끼 곰".split(" "));
  const ids = new Set(); let errs = [];
  for (const b of B) {
    if (ids.has(b.id)) errs.push("dup id "+b.id); ids.add(b.id);
    for (const f of ["id","lang","title","author","publisher","ages","level","themes","mood","blurb","readAloud","cover","source"])
      if (b[f]==null) errs.push(b.id+" missing "+f);
    if (!["ko","en"].includes(b.lang)) errs.push(b.id+" bad lang");
    if (!levels.has(b.level)) errs.push(b.id+" bad level "+b.level);
    (b.ages||[]).forEach(a=>{ if(!bands.has(a)) errs.push(b.id+" bad age "+a); });
    (b.themes||[]).forEach(t=>{ if(!T.has(t)) errs.push(b.id+" off-vocab theme "+t); });
    (b.mood||[]).forEach(m=>{ if(!M.has(m)) errs.push(b.id+" off-vocab mood "+m); });
    (b.topics||[]).forEach(t=>{ if(!topics.has(t)) errs.push(b.id+" bad topic "+t); });
    if (/[습입합줍됩집냅납]니다|[\u3040-\u30ff\u4e00-\u9fff]/.test(b.blurb+" "+b.readAloud)) errs.push(b.id+" not 해요체, or has Japanese/Chinese characters");
    if (!b.cover || !b.cover.emoji || !Array.isArray(b.cover.palette)) errs.push(b.id+" bad cover");
  }
  const on = B.filter(b=>!b.off), ko = on.filter(b=>b.lang==="ko").length, en = on.filter(b=>b.lang==="en").length;
  console.log("total:",B.length,"recommended:",on.length,"ko:",ko,"en:",en);
  if (errs.length) { console.error("ERRORS:\n"+errs.join("\n")); process.exit(1); }
  console.log("catalog OK");
'
```

Expect `catalog OK`. Fix any reported id/field/vocabulary error and re-run until clean.
(The 한글 in the snippet is fine — Node handles UTF-8.)
