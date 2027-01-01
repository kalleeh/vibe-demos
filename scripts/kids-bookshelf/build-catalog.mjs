// scripts/kids-bookshelf/build-catalog.mjs — OFFLINE build tool. Not shipped to the browser.
// Merges the enriched title list (enriched.json) into catalog.js: `node build-catalog.mjs emit`.
// The enrichment step that created enriched.json called a shared AI proxy that is retired; it was removed.
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);

const THEME_VOCAB = ["공룡","우주","동물","공주","자동차","탈것","그림그리기","잠자리","자연","음식","가족","친구","감정","일상","환상","모험","숫자/글자","유머"];
const MOOD_VOCAB  = ["웃긴","따뜻한","모험","학습","잔잔한"];
const AGES = ["0-2","3-4","5-6","7-9"];
const LEVELS = ["보드북","그림책","책읽기","초기챕터북"];
// Neutral quality prior for entries the model didn't score. app.js scoreBook() uses the
// same 0.7 for hand-appended books that omit `quality` — keep the two in sync.
const DEFAULT_QUALITY = 0.7;

// --- verification: every English ISBN against Open Library ---
// An ISBN that exists but belongs to another book puts the wrong cover on the card, so the
// title has to match too. Anything unresolved or mismatched FAILS the build.
const words = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g,"").replace(/&/g," and ")
  .split(/[^a-z0-9]+/).filter(w=>w && !["a","an","the"].includes(w));
async function getJson(url){
  for(let i=0;;i++){
    const r = await fetch(url).catch(()=>null);
    if(r && (r.ok || r.status===404)) return r.ok ? r.json() : null;
    if(i===3) throw new Error(`Open Library unreachable: ${url}`);
    await new Promise(k=>setTimeout(k, 1500*(i+1)));
  }
}
async function verifyEN(books){
  const queue = books.filter(b=>b.lang==="en" && b.isbn && !b.off), total = queue.length, bad = [];
  await Promise.all(Array.from({length:6}, async()=>{
    for(let b; (b = queue.shift());){
      const e = await getJson(`https://openlibrary.org/isbn/${b.isbn}.json`);
      if(!e){ bad.push(`${b.title} (${b.isbn}): not found`); continue; }
      const found = words(`${e.title} ${e.subtitle||""}`).join(""), want = words(b.title);
      if(want.filter(w=>found.includes(w)).length < want.length/2) bad.push(`${b.title} (${b.isbn}): is "${e.title}"`);
    }
  }));
  console.log(`Open Library check: ${total-bad.length}/${total} ISBNs match their title`);
  if(bad.length){ console.error("FAILED, fix these rows:\n  "+bad.join("\n  ")); process.exit(1); }
}

// Human-approved exclusions. The model's `real`/`confidence` flags are advisory only —
// the build never drops a title on its own. Keys are "<lang>|<title>", matching the dedupe key.
function loadBlocklist(){
  const p = path.join(HERE,"sources/blocklist.json");
  if(!fs.existsSync(p)) return new Set();
  const j = JSON.parse(fs.readFileSync(p,"utf8"));
  return new Set(Array.isArray(j.blocked) ? j.blocked : []);
}

function sanitizeTags(e){
  const T = new Set(THEME_VOCAB), M = new Set(MOOD_VOCAB);
  let themes = (Array.isArray(e.themes)?e.themes:[]).filter(t=>T.has(t));
  let mood   = (Array.isArray(e.mood)?e.mood:[]).filter(m=>M.has(m));
  if(!themes.length) themes = ["일상"];
  if(!mood.length)   mood = ["따뜻한"];
  // also ensure ages/level valid; fallback to a safe middle if not
  const AG = new Set(AGES), LV = new Set(LEVELS);
  let ages = (Array.isArray(e.ages)?e.ages:[]).filter(a=>AG.has(a));
  if(!ages.length) ages = ["3-4","5-6"];
  const level = LV.has(e.level) ? e.level : "그림책";
  return { themes, mood, ages, level };
}

function loadExistingCatalog(){
  // load current catalog.js to preserve its 88 already-human-verified books
  const cur = fs.readFileSync(path.join(HERE,"../../kids-bookshelf/catalog.js"),"utf8");
  const g = {};
  // the file does `window.X = ...`; run it with a fake window
  new Function("window", cur)(g);
  // vocab drift guard: this script is the source of truth for THEME/MOOD vocab and
  // re-emits it; if someone hand-edited catalog.js's vocab, stop before silently overwriting.
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  if (g.THEME_VOCAB && !same(g.THEME_VOCAB, THEME_VOCAB)) throw new Error("THEME_VOCAB in catalog.js differs from build-catalog.mjs — reconcile before emitting");
  if (g.MOOD_VOCAB  && !same(g.MOOD_VOCAB,  MOOD_VOCAB))  throw new Error("MOOD_VOCAB in catalog.js differs from build-catalog.mjs — reconcile before emitting");
  return (g.BOOKS||[]).map(b=>({ ...b, quality: (typeof b.quality==="number"?b.quality:DEFAULT_QUALITY) }));
}

function emitCatalog(){
  const enriched = JSON.parse(fs.readFileSync(path.join(HERE,"enriched.json"),"utf8"));
  const existing = loadExistingCatalog();
  const blocked = loadBlocklist();

  // Never auto-drop on the model's `real`/`confidence` — the flag is unreliable (it has
  // marked real titles false). Print the flagged list for a human to review; only titles
  // listed in sources/blocklist.json are actually excluded.
  const flagged = enriched.filter(e => e.real===false || (typeof e.confidence==="number" && e.confidence < 0.5));
  if (flagged.length){
    console.log(`${flagged.length} enriched entries flagged by the model (real=false or confidence<0.5) — review; add to sources/blocklist.json to exclude:`);
    for (const e of flagged) console.log(`  ${blocked.has(e.lang+"|"+e.title) ? "[blocked] " : ""}${e.lang}|${e.title} — ${e.author} (real=${e.real}, confidence=${e.confidence})`);
  }
  const kept = enriched.filter(e => !blocked.has(e.lang+"|"+e.title));
  const dropped = enriched.length - kept.length;

  const seen = new Set(existing.map(b=>b.lang+"|"+b.title));
  const ids = new Set(existing.map(b=>b.id)); // a retitled book keeps its id: never add it again
  const merged = [...existing];
  for(const e of kept){
    const k = e.lang+"|"+e.title;
    if(seen.has(k) || ids.has(e.id)) continue; seen.add(k); ids.add(e.id);
    const clean = sanitizeTags(e);
    merged.push({
      id: e.id, lang: e.lang, title: e.title, author: e.author, publisher: e.publisher || "",
      ...(e.isbn?{isbn:e.isbn}:{}),
      ages: clean.ages, level: clean.level, themes: clean.themes, mood: clean.mood,
      blurb: String(e.blurb||"").trim(), readAloud: String(e.readAloud||"").trim(),
      cover: { emoji: (e.cover&&e.cover.emoji)||"📖", palette: (e.cover&&Array.isArray(e.cover.palette)&&e.cover.palette.length?e.cover.palette:["#ffe9c7","#fff"]) },
      quality: Math.max(0, Math.min(1, typeof e.quality==="number"?e.quality:DEFAULT_QUALITY)),
      source: "curated"
    });
  }
  const final = merged;

  const header = `/* 책친구 catalog — append-only book data. See CATALOG.md for the schema.
 * Generated/expanded by scripts/kids-bookshelf/build-catalog.mjs (node build-catalog.mjs emit).
 * Every field except titleRoman/isbn/topics/off is required. quality (0-1) = build-time prior. */\n`;
  const body = `window.THEME_VOCAB = ${JSON.stringify(THEME_VOCAB)};\n`
    + `window.MOOD_VOCAB  = ${JSON.stringify(MOOD_VOCAB)};\n`
    + `window.BOOKS = ${JSON.stringify(final, null, 1)};\n`;
  fs.writeFileSync(path.join(HERE,"../../kids-bookshelf/catalog.js"), header + body);
  const ko=final.filter(b=>b.lang==="ko").length, en=final.filter(b=>b.lang==="en").length;
  console.log(`emitted catalog.js: ${final.length} books (ko ${ko}, en ${en}); excluded ${dropped} via sources/blocklist.json`);
}

// entry-point switch
const cmd = process.argv[2];
if (cmd === "check") await verifyEN(loadExistingCatalog());
else if (cmd === "emit") { emitCatalog(); await verifyEN(loadExistingCatalog()); }
else {
  console.error("usage: node build-catalog.mjs emit | check");
  process.exit(1);
}
