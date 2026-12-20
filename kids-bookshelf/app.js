/* 책친구 — app logic. Reads window.BOOKS / THEME_VOCAB / MOOD_VOCAB from catalog.js. */
"use strict";

// Hand-drawn crayon icons (SD3.5-generated, bg-removed) live in ./icons/<key>.png.
// Map each theme/mood to its icon key; missing keys fall back to a label-only chip.
const THEME_ICON = {
  "공룡":"gongryong","우주":"uju","동물":"dongmul","공주":"gongju","자동차":"jadongcha","탈것":"talgeot",
  "그림그리기":"geurim","잠자리":"jamjari","자연":"jayeon","음식":"eumsik","가족":"gajok","친구":"chingu",
  "감정":"gamjeong","일상":"ilsang","환상":"hwansang","모험":"moheom","숫자/글자":"sutja","유머":"yumeo"
};
const MOOD_ICON = { "웃긴":"yumeo","따뜻한":"mood-ttaseuthan","모험":"moheom","학습":"mood-hakseup","잔잔한":"mood-janjan" };

// Free-text → signal lexicon. Maps words a parent types in the note to theme/mood nudges.
// Deterministic, offline — this is how the note steers recs without any model.
// Matching rules (see matchKw): Korean keys are substrings but MUST be 2+ syllables —
// single syllables (화, 별, 잠, 먹, 곰) fire on unrelated words ("동화책" → 감정, "특별한" → 우주).
// Latin keys match whole words only ("scary" must not hit "car", "planet" must not hit "plane").
const NOTE_LEXICON = [
  { kw: ["공룡","티라노","브라키오","다이노","dino","dinos","dinosaur","dinosaurs"], theme:"공룡" },
  { kw: ["우주","로켓","행성","별님","별자리","별들","별을","별이","space","rocket","rockets","planet","planets","stars"], theme:"우주" },
  { kw: ["동물","강아지","고양이","토끼","곰돌이","곰 인형","북극곰","사자","animal","animals","puppy","puppies","cat","cats","dog","dogs"], theme:"동물" },
  { kw: ["공주","왕자","드레스","princess","princesses"], theme:"공주" },
  { kw: ["자동차","부릉","car","cars"], theme:"자동차" },
  { kw: ["기차","버스","비행기","탈것","train","trains","bus","buses","plane","planes"], theme:"탈것" },
  { kw: ["그리기","그림 그리","색칠","크레용","낙서","draw","drawing","paint","painting","color","colors","colour","colours"], theme:"그림그리기" },
  { kw: ["잠자","잠들","잠들기","자기 전","재우","잠자리","낮잠","bedtime","sleep","sleepy"], theme:"잠자리", mood:"잔잔한" },
  { kw: ["자연","숲","나무","꽃","바다","nature","forest"], theme:"자연" },
  { kw: ["음식","먹는","먹을","먹기","요리","빵","과자","간식","food","eat","eating"], theme:"음식" },
  { kw: ["가족","엄마","아빠","할머니","할아버지","형제","family"], theme:"가족" },
  { kw: ["친구","우정","friend","friends"], theme:"친구" },
  { kw: ["감정","마음","화나","화가 나","슬픔","슬퍼","무서","feeling","feelings","emotion","emotions"], theme:"감정" },
  { kw: ["환상","마법","요정","상상","fantasy","magic"], theme:"환상" },
  { kw: ["일상","하루","어린이집","유치원","daily","routine"], theme:"일상" },
  { kw: ["모험","탐험","여행","adventure","adventures","explore"], theme:"모험", mood:"모험" },
  { kw: ["숫자","글자","한글","알파벳","abc","number","numbers","letter","letters"], theme:"숫자/글자", mood:"학습" },
  { kw: ["웃긴","까르르","웃겨","재밌","funny","laugh"], theme:"유머", mood:"웃긴" },
  { kw: ["따뜻","포근","사랑","warm","cozy"], mood:"따뜻한" },
  { kw: ["배우","공부","교육","learn","learning","educational"], mood:"학습" },
  { kw: ["무서워","무서운","scary","afraid"], mood:"모험", dir:-1 }, // downweight scary/adventure
];

const LATIN_RE_CACHE = new Map();
function matchKw(noteLower, k){
  if (/^[a-z]/i.test(k)){
    let re = LATIN_RE_CACHE.get(k);
    if (!re){ re = new RegExp("\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"); LATIN_RE_CACHE.set(k, re); }
    return re.test(noteLower);
  }
  return noteLower.includes(k.toLowerCase());
}

// Returns {themes:{theme:weight}, moods:{mood:weight}} derived from the note text.
function lexiconSignals(note){
  const out = { themes:{}, moods:{} };
  if(!note) return out;
  const n = note.toLowerCase();
  for(const e of NOTE_LEXICON){
    if(e.kw.some(k => matchKw(n, k))){
      const w = (e.dir===-1) ? -1 : 1;
      if(e.theme) out.themes[e.theme] = (out.themes[e.theme]||0) + w;
      if(e.mood)  out.moods[e.mood]   = (out.moods[e.mood]||0) + w;
    }
  }
  return out;
}

function chip(val, iconKey, pressed, label){
  const img = iconKey ? `<img class="chip-ic" src="./icons/${iconKey}.png" alt="" aria-hidden="true">` : "";
  return `<button type="button" class="chip${iconKey?" has-ic":""}" data-val="${val}" aria-pressed="${pressed?"true":"false"}">${img}<span class="chip-tx">${label || val}</span></button>`;
}

// Age bands (static vocab, label-only); themes & moods get crayon icons.
// No gender input: books carry no gender field (tagging picture books by gender would
// bake in stereotypes), so a gender chip would be a dead input.
const AGE_BANDS = ["0-2","3-4","5-6","7-9"];
document.getElementById("ageChips").innerHTML    = AGE_BANDS.map(a => chip(a, "", false, a + "세")).join("");
document.getElementById("themeChips").innerHTML  = window.THEME_VOCAB.map(t => chip(t, THEME_ICON[t]||"", false)).join("");
document.getElementById("moodChips").innerHTML   = window.MOOD_VOCAB.map(m => chip(m, MOOD_ICON[m]||"", false)).join("");

function wireGroup(containerId, single){
  const el = document.getElementById(containerId);
  el.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if(!b) return;
    if (single) el.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c===b ? "true":"false"));
    else b.setAttribute("aria-pressed", b.getAttribute("aria-pressed")==="true" ? "false":"true");
    if (containerId === "ageChips") document.getElementById("ageHint").hidden = true;
  });
}
wireGroup("ageChips", true);
["themeChips","moodChips"].forEach(id => wireGroup(id, false));

function readProfile(){
  const sel = (id) => [...document.getElementById(id).querySelectorAll('.chip[aria-pressed="true"]')].map(c=>c.dataset.val);
  return {
    age: sel("ageChips")[0] || null,
    themes: sel("themeChips"),
    moods: sel("moodChips"),
    note: (document.getElementById("noteBox").value||"").trim()
  };
}

// "exact" | "adj" | "far" — how a book's age bands sit relative to the picked band.
function ageFit(b, age){
  if (b.ages.includes(age)) return "exact";
  const pi = AGE_BANDS.indexOf(age);
  return b.ages.some(a => Math.abs(AGE_BANDS.indexOf(a)-pi)===1) ? "adj" : "far";
}

// Deterministic fit score. Higher = better. Uses age curve, weighted theme/mood match,
// the note lexicon, and a small build-time quality prior. No model, no randomness here
// (reroll variety lives in pickVaried); a tiny id tiebreak keeps equal scores stable.
function scoreBook(b, p){
  let s = 0;
  // age: exact band must outrank ANY single theme hit (primary theme = +4), so a
  // 3-4 dinosaur book can't beat a 0-2 book for a 0-2 child. Adjacent soft, far penalized.
  if (p.age){
    const fit = ageFit(b, p.age);
    s += fit === "exact" ? 8 : fit === "adj" ? 1.5 : -4;
  }
  // themes: primary (first listed) match weighted higher than secondary matches
  const picked = new Set(p.themes||[]);
  if (b.themes && b.themes.length){
    if (picked.has(b.themes[0])) s += 4;                       // primary theme hit
    for (let i=1;i<b.themes.length;i++) if(picked.has(b.themes[i])) s += 2; // secondary hits
  }
  // mood overlap
  s += (b.mood||[]).filter(m => (p.moods||[]).includes(m)).length * 2;
  // free-text lexicon signals (boost matched themes/moods, downweight negatives)
  const sig = lexiconSignals(p.note);
  for (const t of (b.themes||[])) if (sig.themes[t]) s += sig.themes[t] * 2.5;
  for (const m of (b.mood||[])) if (sig.moods[m]) s += sig.moods[m] * 1.5;
  // build-time quality prior: small nudge so classics surface (range ~0..1.2).
  // 0.7 is the same neutral default the build pipeline assigns.
  s += (typeof b.quality === "number" ? b.quality : 0.7) * 1.2;
  // stable tiny tiebreak
  s += (b.id.charCodeAt(b.id.length-1) % 7) * 0.01;
  return s;
}

let shuffleSalt = 0;

/* ── "이미 있어요" / "숨기기": per-book shelf state, persisted as id arrays ──
   Both kinds drop the book from every future pool; the footer lets a parent restore. */
const SHELF_KEYS = { owned: "kb.owned", hidden: "kb.hidden" };
function loadIds(key){
  try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return new Set(Array.isArray(v) ? v.filter(x => typeof x === "string") : []); }
  catch(_) { return new Set(); }
}
const SHELF = { owned: loadIds(SHELF_KEYS.owned), hidden: loadIds(SHELF_KEYS.hidden) };
function saveShelf(kind){ try { localStorage.setItem(SHELF_KEYS[kind], JSON.stringify([...SHELF[kind]])); } catch(_){} }
function shelved(id){ return SHELF.owned.has(id) || SHELF.hidden.has(id); }

/* ── rendering, crayon SVG covers, Open Library swap, varied reroll ── */

// A crayon mini-book cover: framed rect, emoji, title. Always renders, never breaks.
function svgCover(b){
  const pal = (b.cover && Array.isArray(b.cover.palette)) ? b.cover.palette : [];
  const c1 = pal[0] || "#ffe9c7", c2 = pal[1] || "#ffffff";
  const emoji = (b.cover && b.cover.emoji) || "📖";
  const title = b.title.length>14 ? b.title.slice(0,13)+"…" : b.title;
  return `<svg viewBox="0 0 120 150" class="cv" role="img" aria-label="${escapeHtml(b.title)} 표지">
    <rect x="4" y="4" width="112" height="142" rx="7" fill="${escapeHtml(c1)}" stroke="var(--ink)" stroke-width="2.4" filter="url(#crayon)"/>
    <rect x="12" y="12" width="96" height="80" rx="5" fill="${escapeHtml(c2)}" opacity=".85"/>
    <text x="60" y="64" font-size="44" text-anchor="middle" dominant-baseline="central">${escapeHtml(emoji)}</text>
    <text x="60" y="116" font-size="12" text-anchor="middle" fill="var(--ink)" font-weight="700">${escapeHtml(title)}</text>
  </svg>`;
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m])); }

// Where to actually find the book: 알라딘 title search for Korean titles, Open Library
// for English (by ISBN when we have one, else a title search).
function findLink(b){
  if (b.lang === "ko") return { href: "https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=" + encodeURIComponent(b.title), label: "알라딘에서 찾기 →" };
  const href = b.isbn ? "https://openlibrary.org/isbn/" + encodeURIComponent(b.isbn)
                      : "https://openlibrary.org/search?q=" + encodeURIComponent(b.title);
  return { href, label: "Open Library에서 보기 →" };
}

const FLAG = { ko:"🇰🇷", en:"🇬🇧" };
function cardHtml(b){
  const lvl = escapeHtml(b.level);
  const meta = escapeHtml(b.author) + (b.publisher ? " · " + escapeHtml(b.publisher) : "");
  const link = findLink(b);
  return `<article class="bookcard" data-bookid="${escapeHtml(b.id)}" data-isbn="${b.lang==="en" && b.isbn ? escapeHtml(b.isbn) : ""}">
    <div class="cover">${svgCover(b)}</div>
    <div class="info">
      <div class="toprow"><span class="flag">${FLAG[b.lang]||""}</span>
        <span class="lvl">${lvl}</span></div>
      <h3 class="btitle">${escapeHtml(b.title)}</h3>
      <div class="bmeta">${meta}</div>
      <p class="why"><b>왜 이 책일까요?</b> <span class="why-tx">${escapeHtml(b.blurb)}</span></p>
      <p class="tip"><b>함께 읽기 팁</b> <span class="tip-tx">${escapeHtml(b.readAloud)}</span></p>
      <a class="findlink" href="${escapeHtml(link.href)}" target="_blank" rel="noopener">${link.label}</a>
      <div class="cardacts">
        <button type="button" class="act" data-act="owned" aria-label="『${escapeHtml(b.title)}』 이미 있어요 — 우리 책장에 넣고 추천에서 빼기">📚 이미 있어요</button>
        <button type="button" class="act" data-act="hidden" aria-label="『${escapeHtml(b.title)}』 숨기기 — 다음 추천에서 빼기">🙈 숨기기</button>
      </div>
    </div>
  </article>`;
}

// CSS.escape isn't on all engines for attribute selectors; ids are kebab so this is safe.
function cssEsc(s){ return String(s).replace(/["\\]/g, "\\$&"); }

function renderResults(books){
  const wrap = document.getElementById("results");
  // aria-live sits on the count only — announcing the whole grid on every reroll is noisy.
  wrap.innerHTML = `<div class="resbar"><span aria-live="polite"><span class="cnt">${books.length}권 추천</span></span>
    <span class="btns"><button id="copyLink" class="reroll copy" type="button">링크 복사 🔗</button>
    <button id="reroll" class="reroll" type="button">다시 추천 🎲</button></span></div>
    <div class="grid">${books.map((b,i) => `<div class="cardwrap" style="--i:${i}">${cardHtml(b)}</div>`).join("")}</div>`;
  // lazy real-cover swap (English ISBNs only). Open Library; silent fallback to SVG.
  swapCovers(wrap);
}
function updateCount(){
  const c = document.querySelector("#results .resbar .cnt");
  const n = document.querySelectorAll("#results .bookcard").length;
  if (c) c.textContent = `${n}권 추천`;
}
function swapCovers(wrap){
  wrap.querySelectorAll(".bookcard[data-isbn]").forEach(card => {
    const isbn = card.getAttribute("data-isbn"); if(!isbn) return;
    const img = new Image();
    img.onload = () => { if(img.naturalWidth>2){ const c=card.querySelector(".cover");
      if(c) c.innerHTML = `<img class="realcover" src="${img.src}" alt="" loading="lazy">`; } };
    img.src = `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-M.jpg?default=false`;
  });
}

// Pick `n` items from the top `poolSize` of a sorted list, varied by shuffleSalt — so
// "다시 추천" surfaces a genuinely different but still well-fit set, not the same 6.
function pickVaried(sortedPool, n, poolSize){
  const pool = sortedPool.slice(0, Math.max(n, poolSize));
  if (pool.length <= n) return pool.slice(0, n);
  // deterministic rotation by salt, then take n spread across the pool
  const start = (shuffleSalt * 3) % pool.length;
  const out = [];
  for (let k=0; out.length<n && k<pool.length; k++){
    out.push(pool[(start + k) % pool.length]);
  }
  return out.slice(0, n);
}
// Greedy diversity pick: from a score-sorted pool, take up to n books while avoiding
// repeating the same PRIMARY theme. Keeps strong fits but spreads across themes so
// results aren't 6 near-identical books. Themes the user EXPLICITLY picked get a cap
// of 2 instead of 1 — diversity shouldn't fight stated intent ("공룡 좋아해요" should
// surface more than one dino book). When the exact-age pool is thin (fewer distinct
// primary themes than slots — the 0-2 shelf is mostly 동물), the cap relaxes so we
// repeat a theme inside the right age band rather than leave the band for variety.
function pickDiverse(sortedPool, n, pickedThemes, age){
  const out = [], primCount = {};
  const exact = age ? sortedPool.filter(x => ageFit(x.b, age) === "exact") : sortedPool;
  const distinct = new Set(exact.map(x => x.b.themes && x.b.themes[0]).filter(Boolean)).size;
  const relaxed = distinct < n ? Math.ceil(n / Math.max(1, distinct)) : 0;
  const cap = (prim) => relaxed || ((pickedThemes && pickedThemes.has(prim)) ? 2 : 1);
  for (const x of sortedPool){
    if (out.length >= n) break;
    const prim = x.b.themes && x.b.themes[0];
    if (prim && (primCount[prim]||0) >= cap(prim)) continue;
    out.push(x); if (prim) primCount[prim] = (primCount[prim]||0) + 1;
  }
  if (out.length < n){   // few distinct themes available → backfill by score
    const have = new Set(out.map(x=>x.b.id));
    for (const x of sortedPool){ if(out.length>=n) break; if(!have.has(x.b.id)){ out.push(x); have.add(x.b.id);} }
  }
  return out.slice(0, n);
}
function recommend(p, varied){
  // owned ("이미 있어요") and hidden ("숨기기") books never enter the pool
  let scored = window.BOOKS
    .filter(b => !shelved(b.id))
    .map(b => ({ b, s: scoreBook(b,p) }))
    .filter(x => x.s > -2)
    .sort((a,b) => b.s - a.s);
  // babies: never reach two bands up. A 5-6 book is not a 0-2 book however well its theme fits.
  if (p.age === "0-2") scored = scored.filter(x => ageFit(x.b, "0-2") !== "far");
  const ko = scored.filter(x => x.b.lang==="ko");
  const en = scored.filter(x => x.b.lang==="en");
  const pickedThemes = new Set(p.themes || []);
  let koPick, enPick;
  if (varied){
    // reroll: rotate a wider pool for variety, THEN diversify by theme. The pool is
    // clamped to the exact-age books (they lead the sorted list) so rotation never
    // walks past them into adjacent bands — with a floor of 8 when the band is thin.
    const poolFor = (list) => p.age ? Math.min(16, Math.max(8, list.filter(x => ageFit(x.b, p.age) === "exact").length)) : 16;
    koPick = pickDiverse(pickVaried(ko, 8, poolFor(ko)), 3, pickedThemes, p.age);
    enPick = pickDiverse(pickVaried(en, 8, poolFor(en)), 3, pickedThemes, p.age);
  } else {
    koPick = pickDiverse(ko, 3, pickedThemes, p.age);
    enPick = pickDiverse(en, 3, pickedThemes, p.age);
  }
  let pick = [...koPick, ...enPick];
  if (pick.length < 6){
    const used = new Set(pick.map(x=>x.b.id));
    for (const x of scored){ if(pick.length>=6) break; if(!used.has(x.b.id)){ pick.push(x); used.add(x.b.id);} }
  }
  return pick.map(x => x.b);
}

function scrollResults(){ document.getElementById("results").scrollIntoView({behavior:"smooth", block:"start"}); }

/* ── shareable results: profile ⇄ URL hash (#age=3-4&t=공룡,동물&m=웃긴&s=2&n=…) ──
   Scoring is deterministic, so the same hash reproduces the same 6 books exactly. */
function writeHash(p){
  const q = new URLSearchParams();
  if (p.age) q.set("age", p.age);
  if (p.themes.length) q.set("t", p.themes.join(","));
  if (p.moods.length)  q.set("m", p.moods.join(","));
  if (shuffleSalt)     q.set("s", String(shuffleSalt));
  if (p.note)          q.set("n", p.note);
  history.replaceState(null, "", location.pathname + location.search + "#" + q.toString());
}
function applyHash(){
  const h = location.hash.replace(/^#/, "");
  if (!h) return false;
  const q = new URLSearchParams(h);
  const press = (id, vals) => document.getElementById(id).querySelectorAll(".chip").forEach(c =>
    c.setAttribute("aria-pressed", vals.includes(c.dataset.val) ? "true" : "false"));
  const age = q.get("age");
  press("ageChips",   AGE_BANDS.includes(age) ? [age] : []);
  press("themeChips", (q.get("t")||"").split(",").filter(t => window.THEME_VOCAB.includes(t)));
  press("moodChips",  (q.get("m")||"").split(",").filter(m => window.MOOD_VOCAB.includes(m)));
  document.getElementById("noteBox").value = q.get("n") || "";
  shuffleSalt = Math.max(0, parseInt(q.get("s")||"0", 10) || 0);
  return AGE_BANDS.includes(age);
}
async function copyLink(btn){
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(location.href); btn.textContent = "복사됐어요 ✓"; }
  catch(_) { btn.textContent = "복사 실패"; }
  setTimeout(() => { btn.textContent = old; }, 1600);
}

let lastRun = null;   // { p, books, varied } — what shelf actions re-derive the next-best book from

function runRecommend(varied){
  const p = readProfile();
  if (!p.age){
    const hint = document.getElementById("ageHint");
    hint.hidden = false;
    const first = document.querySelector("#ageChips .chip");
    if (first) first.focus();
    document.getElementById("ageLab").scrollIntoView({ behavior:"smooth", block:"center" });
    return;
  }
  const books = recommend(p, !!varied);
  writeHash(p);
  lastRun = { p, books, varied: !!varied };
  dismissHint();
  renderResults(books);
  scrollResults();
}

/* ── shelf actions on a card: "이미 있어요" → owned, "숨기기" → hidden ──
   The card is swapped in place for the next-best unseen book (scoring is deterministic,
   so recommend() with the book excluded yields the same set plus one newcomer). */
function shelveBook(id, kind){
  if (!SHELF[kind]) return;
  SHELF[kind].add(id); saveShelf(kind);
  const card = document.querySelector(`#results .bookcard[data-bookid="${cssEsc(id)}"]`);
  const wrap = card ? card.closest(".cardwrap") : null;
  if (lastRun){
    const shown = new Set(lastRun.books.map(b => b.id));
    const repl = recommend(lastRun.p, lastRun.varied).find(b => !shown.has(b.id)) || null;
    lastRun.books = lastRun.books.filter(b => b.id !== id);
    if (repl) lastRun.books.push(repl);
    if (wrap){
      if (repl){
        wrap.innerHTML = cardHtml(repl);
        wrap.style.animation = "none"; void wrap.offsetWidth; wrap.style.animation = ""; // replay draw-on
        wrap.style.setProperty("--i", 0);
        swapCovers(wrap);
      } else wrap.remove();
    }
  } else if (wrap) wrap.remove();
  updateCount();
  renderShelf();
}

/* ── footer: "우리 책장" (owned, collapsed) + "숨긴 책 N권 · 관리" (hidden) with restore ── */
function bookById(id){ return window.BOOKS.find(b => b.id === id); }
function renderShelf(){
  const el = document.getElementById("shelf"); if (!el) return;
  const owned  = [...SHELF.owned].map(bookById).filter(Boolean);
  const hidden = [...SHELF.hidden].map(bookById).filter(Boolean);
  const wasOpen = (id) => { const d = document.getElementById(id); return !!(d && d.open); };
  const openOwned = wasOpen("ownedBox"), openHidden = wasOpen("hiddenBox");
  if (!owned.length && !hidden.length){ el.innerHTML = ""; return; }
  const row = (b, kind) => `<li><span class="sflag">${FLAG[b.lang]||""}</span>
    <span class="sname"><span class="stitle">${escapeHtml(b.title)}</span> <span class="sauth">${escapeHtml(b.author)}</span></span>
    <button type="button" class="restore" data-kind="${kind}" data-id="${escapeHtml(b.id)}" aria-label="『${escapeHtml(b.title)}』 ${kind==="owned"?"책장에서 빼기":"다시 추천받기"}">${kind==="owned"?"빼기":"되살리기"}</button></li>`;
  el.innerHTML =
    (owned.length ? `<details class="shelfbox" id="ownedBox"${openOwned?" open":""}><summary>📚 우리 책장 · ${owned.length}권</summary>
      <p class="shelfnote">이미 있다고 표시한 책이에요. 추천에서는 빠져요.</p><ul>${owned.map(b => row(b,"owned")).join("")}</ul></details>` : "")
  + (hidden.length ? `<details class="shelfbox hiddenbox" id="hiddenBox"${openHidden?" open":""}><summary>숨긴 책 ${hidden.length}권 · 관리</summary>
      <ul>${hidden.map(b => row(b,"hidden")).join("")}</ul></details>` : "");
}
document.getElementById("shelf").addEventListener("click", e => {
  const r = e.target.closest(".restore"); if (!r) return;
  const kind = r.dataset.kind; if (!SHELF[kind]) return;
  SHELF[kind].delete(r.dataset.id); saveShelf(kind);
  renderShelf();
});
renderShelf();

/* ── one-time first-run hint on phones (≤600px) ── */
const HINT_KEY = "vibe.kids-bookshelf.hinted";
function dismissHint(){
  const el = document.getElementById("firstHint"); if (!el || el.hidden) return;
  el.hidden = true;
  try { localStorage.setItem(HINT_KEY, "1"); } catch(_){}
}
(function initHint(){
  const el = document.getElementById("firstHint"); if (!el) return;
  let seen = false; try { seen = localStorage.getItem(HINT_KEY) === "1"; } catch(_){}
  if (seen || location.hash || !window.matchMedia("(max-width:600px)").matches) return;
  el.hidden = false;
  el.querySelector(".hintclose").addEventListener("click", dismissHint);
})();

document.getElementById("findBtn").addEventListener("click", () => { shuffleSalt = 0; runRecommend(false); });
document.getElementById("results").addEventListener("click", e => {
  if (e.target.closest("#reroll")) { shuffleSalt++; runRecommend(true); return; }
  const copy = e.target.closest("#copyLink");
  if (copy) { copyLink(copy); return; }
  const act = e.target.closest(".act[data-act]");
  if (act) {
    const card = act.closest(".bookcard");
    if (card) shelveBook(card.dataset.bookid, act.dataset.act);
  }
});

// Shared link? Restore the profile and show the same 6 books.
if (applyHash()) runRecommend(shuffleSalt > 0);
