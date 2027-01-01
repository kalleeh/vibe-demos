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

// How themes, topics and moods are written in the sentences on the page.
// Keys missing here read fine as they are.
const LABEL = {
  "잠자리":"잠자리","숫자/글자":"숫자·글자","감정":"마음","유머":"웃음",
  "새동생":"새 동생","배변":"배변 연습","등원":"어린이집·학교","화":"화나는 마음","중장비":"트럭·중장비",
  "눈":"눈·겨울","걱정":"걱정·겁","무서운":"무서운 이야기"
};
const MOOD_LABEL = { "웃긴":"웃긴 책","따뜻한":"따뜻한 책","모험":"신나는 모험","학습":"배우는 책","잔잔한":"잔잔한 책" };
const label = (k) => LABEL[k] || k;

/* ── the note ("한마디") → wishes ──
   Deterministic and offline. Each entry names what its words ask for:
     topic / theme  a wish: books with that tag come first
     soft           a theme that only nudges the order (words like 엄마 turn up in any note)
     mood           nudges the order
     need: true     a situation the family is in (치과, 새 동생, 잠…). "치과를 싫어해요" still asks for
                    a dentist book; only 말고/빼고-type words turn a need off.
   Korean keys are substrings, so use 2+ syllables (화 fires on 동화책); 똥 is the one exception.
   Latin keys match whole words only. */
const NOTE_LEXICON = [
  { kw: ["동생","아기가 태어","아기 태어","둘째","임신","출산","new baby","baby brother","baby sister","sibling"], topic:"새동생", soft:"가족", need:true },
  { kw: ["배변","기저귀","변기","쉬야","화장실 연습","potty"], topic:"배변", need:true },
  { kw: ["똥","응가","방귀","poop"], topic:"똥" },
  { kw: ["어린이집","유치원","입학","입소","등원","학교","선생님","학기","kindergarten","daycare","preschool","school"], topic:"등원", need:true },
  { kw: ["화를","화나","화내","화가 나","화가 많","짜증","떼를","떼쓰","떼써","성질","tantrum","tantrums","angry","anger"], topic:"화", soft:"감정", need:true },
  { kw: ["돌아가","하늘나라","이별","헤어","죽음","죽었","떠나보","died","death","grief"], topic:"이별", soft:"감정", need:true },
  { kw: ["치과","양치","이를 닦","이 닦","충치","이빨","이가 빠","앞니","dentist","teeth","toothbrush"], topic:"치과", need:true },
  { kw: ["편식","안 먹","골고루","채소","야채","토마토","당근","picky eater","vegetables"], topic:"편식", soft:"음식", need:true },
  { kw: ["중장비","포크레인","포클레인","굴착기","굴삭기","불도저","크레인","덤프","레미콘","공사","트럭","excavator","excavators","digger","diggers","truck","trucks"], topic:"중장비", soft:"자동차" },
  { kw: ["소방","불자동차","구급차","119","fire truck","fire engine","firefighter"], topic:"소방차", soft:"자동차" },
  { kw: ["기차","지하철","전철","칙칙폭폭","train","trains","subway"], topic:"기차", soft:"탈것" },
  { kw: ["곤충","벌레","개미","나비","무당벌레","거미","잠자리채","사슴벌레","bug","bugs","insect","insects","butterfly"], topic:"곤충", soft:"자연" },
  { kw: ["바다","물고기","돌고래","고래를","고래가","고래는","고래 책","상어","해변","수영","sea","ocean","beach","fish","whale","whales"], topic:"바다", soft:"자연" },
  { kw: ["눈사람","눈이 오","눈이 내","눈 오","눈 내","눈싸움","눈썰매","첫눈","함박눈","겨울","snow","snowman","winter"], topic:"눈", soft:"자연" },
  { kw: ["걱정","불안","겁이","겁쟁이","낯을","낯가","부끄","소심","자신감","용기","worried","worry","anxious","shy"], topic:"걱정", soft:"감정", need:true },
  { kw: ["목욕","씻기","씻는","샤워","머리 감","bath","bathtime"], topic:"목욕", need:true },
  { kw: ["귀신","유령","괴물","몬스터","monster","monsters","ghost","ghosts"], topic:"무서운" },
  { kw: ["크리스마스","성탄","산타","christmas","santa"], topic:"크리스마스" },
  { kw: ["강아지","멍멍","puppy","puppies","dog","dogs"], topic:"강아지", soft:"동물" },
  { kw: ["고양이","야옹","cat","cats","kitten","kittens"], topic:"고양이", soft:"동물" },
  { kw: ["토끼","rabbit","rabbits","bunny","bunnies"], topic:"토끼", soft:"동물" },
  { kw: ["곰돌이","곰 인형","북극곰","아기 곰","곰을","곰은","곰이","곰도","곰 ","bear","bears"], topic:"곰", soft:"동물" },
  { kw: ["잠을","잠이","잠투","잠자기","잠자는","잠들","안 자","못 자","잘 때","자기 전","자기 싫","재우","재울","낮잠","밤잠","악몽","꿈을 꿔","bedtime","sleep","sleeping","sleepy"], theme:"잠자리", mood:"잔잔한", need:true },
  { kw: ["공룡","티라노","브라키오","트리케라","다이노","dino","dinos","dinosaur","dinosaurs"], theme:"공룡" },
  { kw: ["우주","로켓","행성","별님","별자리","별들","별을","별이","달님","space","rocket","rockets","planet","planets","stars","moon"], theme:"우주" },
  { kw: ["동물","사자를","사자가","사자는","호랑이","여우","코끼리","animal","animals"], theme:"동물" },
  { kw: ["공주","왕자","드레스","princess","princesses"], theme:"공주" },
  { kw: ["자동차","부릉","빠방","장난감 차","차를 좋아","car","cars"], theme:"자동차" },
  { kw: ["버스","비행기","탈것","헬리콥터","자전거","bus","buses","plane","planes","vehicles"], theme:"탈것" },
  { kw: ["그리기","그림 그리","그림을 그","색칠","크레용","크레파스","낙서","미술","draw","drawing","paint","painting","crayon","crayons","color","colors","colour","colours"], theme:"그림그리기" },
  { kw: ["숫자","글자","한글","알파벳","세기를","abc","number","numbers","letter","letters","alphabet"], theme:"숫자/글자", mood:"학습" },
  { kw: ["자연","숲","나무","꽃","계절","nature","forest"], theme:"자연" },
  { kw: ["음식","요리","빵을","빵이","빵 만","과자","간식","먹는 이야기","food","cooking"], theme:"음식" },
  { kw: ["우정","친구","friend","friends","friendship"], theme:"친구" },
  { kw: ["감정","속상","슬픔","슬퍼","feelings","emotions"], theme:"감정", need:true },
  { kw: ["환상","마법","요정","마녀","fantasy","magic","fairy","fairies"], theme:"환상" },
  { kw: ["모험","탐험","adventure","adventures"], theme:"모험", mood:"모험" },
  { kw: ["가족 이야기","가족에 대","family"], theme:"가족" },
  { kw: ["엄마","아빠","할머니","할아버지","가족"], soft:"가족" },
  { kw: ["웃긴","까르르","웃겨","웃는","재밌","재미있","funny","laugh","silly"], mood:"웃긴" },
  { kw: ["따뜻","포근","사랑","warm","cozy"], mood:"따뜻한" },
  { kw: ["배우","공부","교육","학습","learn","learning","educational"], mood:"학습" },
  { kw: ["잔잔","차분","조용","calm","quiet"], mood:"잔잔한" },
];

const LATIN_RE_CACHE = new Map();
function matchKw(text, k){
  if (/^[a-z]/i.test(k)){
    let re = LATIN_RE_CACHE.get(k);
    if (!re){ re = new RegExp("\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"); LATIN_RE_CACHE.set(k, re); }
    return re.test(text);
  }
  return text.includes(k);
}

// Words that close a stretch of a Korean note, with what they say about the words before them.
const KO_TURN = /말고|빼고|빼 ?주|빼면|제외|그만|질렸|질려|지겨|관심이? ?없|안 ?좋아|좋아하지 ?않|싫|별로|무서워|무섭|겁내|좋아|빠졌|빠져|푹|관심|사랑|지만|는데/g;
const KO_OFF  = /^(말고|빼|제외|그만|질|지겨|관심이? ?없)/;            // "leave it out", whatever it is
const KO_LESS = /^(안 ?좋아|좋아하지|싫|별로|무서워|무섭|겁내)/;      // dislikes or fears it
const SCARED  = /^(무서워|무섭|겁내)/;

// Cut the note into stretches: [{text, turn}] with turn = "off" | "less" | "" and scared = true/false.
function stretches(note){
  const out = [];
  for (const clause of note.toLowerCase().split(/[.!?;\n~]+|(?<=[요다고서네데음함])\s*,|\bbut\b/)){
    if (!clause.trim()) continue;
    if (!/[가-힣]/.test(clause)){
      for (const t of clause.split(",")){
        const off = /\b(no|without|except|tired of|bored of|bored with)\b/.test(t);
        const scared = /\b(scared|afraid)\b/.test(t);
        const less = scared || /\b(not|hates?|dislikes?|don'?t like|doesn'?t like|don'?t want)\b/.test(t);
        out.push({ text:t, turn: off ? "off" : less ? "less" : "", scared });
      }
      continue;
    }
    let from = 0, m; KO_TURN.lastIndex = 0;
    while ((m = KO_TURN.exec(clause))){
      const w = m[0];
      out.push({ text: clause.slice(from, m.index + (KO_OFF.test(w) || KO_LESS.test(w) ? 0 : w.length + 1)),
                 turn: KO_OFF.test(w) ? "off" : KO_LESS.test(w) ? "less" : "", scared: SCARED.test(w) });
      from = m.index + w.length;
    }
    out.push({ text: clause.slice(from), turn:"", scared:false });
  }
  return out;
}

// What a note asks for and what it asks to leave out.
function readNote(note){
  const w = { topics:new Set(), themes:new Set(), soft:new Set(), moods:new Set(), avoid:new Set() };
  if (!note) return w;
  const n = note.toLowerCase();
  // "무서운 책은 싫어요" / "안 무서운 책" is about the book, not about a fear
  const mildOnly = /안 ?무서운|무섭지 ?않|무서운[^.!?\n]{0,10}(싫|말고|빼|안 ?좋아)|not (too )?scary|no scary/.test(n);
  if (mildOnly) w.avoid.add("무서운");
  else if (/무서운 ?(책|이야기|동화|거|걸|것)|\bscary\b/.test(n)) w.topics.add("무서운");
  for (const s of stretches(n)){
    let hit = false;
    for (const e of NOTE_LEXICON){
      if (!e.kw.some(k => matchKw(s.text, k))) continue;
      hit = true;
      if (s.turn === "off" || (s.turn === "less" && !e.need)){
        if (e.topic || e.theme) w.avoid.add(e.topic || e.theme);
        continue;
      }
      if (e.topic) w.topics.add(e.topic);
      if (e.theme) w.themes.add(e.theme);
      if (e.soft)  w.soft.add(e.soft);
      if (e.mood)  w.moods.add(e.mood);
    }
    if (s.scared && !hit && !mildOnly) w.topics.add("걱정");   // "깜깜한 걸 무서워해요"
  }
  for (const k of w.avoid){ w.topics.delete(k); w.themes.delete(k); }
  return w;
}

// The whole request: chips plus note.
function wishesOf(p){
  const w = readNote(p.note);
  const fromNote = [...w.topics, ...w.themes];
  w.noteUnread = !!p.note && !fromNote.length && !w.soft.size && !w.moods.size && !w.avoid.size;
  w.fromNote = fromNote;
  for (const t of (p.themes||[])){ w.themes.add(t); w.avoid.delete(t); }
  w.pickedMoods = new Set(p.moods||[]);
  w.any = w.themes.size + w.topics.size > 0;
  return w;
}
// The wishes a book answers, in its own tag order (topics first: they are the more exact ones).
function hits(b, w){
  return [...(b.topics||[]).filter(t => w.topics.has(t)), ...(b.themes||[]).filter(t => w.themes.has(t))];
}
function avoided(b, w){ return [...(b.topics||[]), ...(b.themes||[])].some(t => w.avoid.has(t)); }

function chip(val, iconKey, pressed, text){
  const img = iconKey ? `<img class="chip-ic" src="./icons/${iconKey}.png" alt="" aria-hidden="true">` : "";
  return `<button type="button" class="chip${iconKey?" has-ic":""}" data-val="${val}" aria-pressed="${pressed?"true":"false"}">${img}<span class="chip-tx">${text || val}</span></button>`;
}

// Age bands (static vocab, label-only); themes & moods get crayon icons.
// No gender input: books carry no gender field (tagging picture books by gender would
// bake in stereotypes), so a gender chip would be a dead input.
const AGE_BANDS = ["0-2","3-4","5-6","7-9"];
const AGE_KEY = "kb.age";
const savedAge = (() => { try { return localStorage.getItem(AGE_KEY); } catch(_) { return null; } })();
document.getElementById("ageChips").innerHTML    = AGE_BANDS.map(a => chip(a, "", a === savedAge, a + "세")).join("");
document.getElementById("themeChips").innerHTML  = window.THEME_VOCAB.map(t => chip(t, THEME_ICON[t]||"", false)).join("");
document.getElementById("moodChips").innerHTML   = window.MOOD_VOCAB.map(m => chip(m, MOOD_ICON[m]||"", false)).join("");

function wireGroup(containerId, single){
  const el = document.getElementById(containerId);
  el.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if(!b) return;
    if (single) el.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c===b ? "true":"false"));
    else b.setAttribute("aria-pressed", b.getAttribute("aria-pressed")==="true" ? "false":"true");
    if (containerId === "ageChips"){
      document.getElementById("ageHint").hidden = true;
      try { localStorage.setItem(AGE_KEY, b.dataset.val); } catch(_){}
    }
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

// How well a book answers the wishes. Age is not in here: pickLang() settles age first.
// No model and no randomness; a tiny id tiebreak keeps equal scores stable.
function scoreBook(b, w){
  let s = 0;
  for (const t of (b.topics||[])) if (w.topics.has(t)) s += 6;
  (b.themes||[]).forEach((t,i) => {
    if (w.themes.has(t)) s += i === 0 ? 4 : 2;      // the first theme is what the book is mostly about
    else if (w.soft.has(t)) s += 1;
  });
  for (const m of (b.mood||[])) s += w.pickedMoods.has(m) ? 2 : w.moods.has(m) ? 1.5 : 0;
  // build-time quality prior: small nudge so classics surface (range ~0..1.2).
  // 0.7 is the same neutral default the build pipeline assigns.
  s += (typeof b.quality === "number" ? b.quality : 0.7) * 1.2;
  return s + (b.id.charCodeAt(b.id.length-1) % 7) * 0.01;
}

/* ── the family's own lists: saved ids in localStorage ──
   want = "읽고 싶어요" (still recommended), owned = "이미 있어요", hidden = "숨기기" (both leave every pool). */
const SHELF_KEYS = { want: "kb.want", owned: "kb.owned", hidden: "kb.hidden" };
function loadIds(key){
  try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return new Set(Array.isArray(v) ? v.filter(x => typeof x === "string") : []); }
  catch(_) { return new Set(); }
}
const SHELF = { want: loadIds(SHELF_KEYS.want), owned: loadIds(SHELF_KEYS.owned), hidden: loadIds(SHELF_KEYS.hidden) };
function saveShelf(kind){ try { localStorage.setItem(SHELF_KEYS[kind], JSON.stringify([...SHELF[kind]])); } catch(_){} }
function shelved(id){ return SHELF.owned.has(id) || SHELF.hidden.has(id); }

/* ── picking ── */
const PER_LANG = 3;   // 3 Korean + 3 English

// Take n books of one language. Order of trust: right age before near age, wishes before the
// rest, unseen before seen. Inside one group take the best score, holding back a little when
// the same wish (or, with no wish, the same main theme) is already on the page.
function pickLang(p, w, lang, n, seen, shown){
  const pool = window.BOOKS.filter(b => b.lang === lang && !b.off && !shelved(b.id) && !avoided(b, w) && !shown.has(b.id));
  const out = [], count = {};
  const keysOf = (b) => { const h = hits(b, w); return h.length ? h : [b.themes[0]]; };
  const take = (group) => {
    const rest = group.map(b => ({ b, s: scoreBook(b, w) }));
    while (out.length < n && rest.length){
      let best = 0, bestS = -Infinity;
      rest.forEach((x,i) => {
        const held = Math.min(...keysOf(x.b).map(k => count[k]||0)) * (w.any ? 2.5 : 4);
        if (x.s - held > bestS){ bestS = x.s - held; best = i; }
      });
      const [x] = rest.splice(best, 1);
      out.push(x.b); keysOf(x.b).forEach(k => { count[k] = (count[k]||0) + 1; });
    }
  };
  const fit = (f) => pool.filter(b => ageFit(b, p.age) === f);
  const wish = (b) => !w.any || hits(b, w).length > 0;
  for (const group of [fit("exact"), fit("adj")])
    for (const fresh of [true, false]){
      const g = group.filter(b => seen.has(b.id) !== fresh);
      take(g.filter(wish)); take(g.filter(b => !wish(b)));
    }
  return out;
}
function recommend(p, seen){
  const w = wishesOf(p), none = new Set();
  return ["ko","en"].flatMap(l => pickLang(p, w, l, PER_LANG, seen || none, none));
}

/* ── rendering ── */
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m])); }

// Dark or white lettering, whichever reads better on the cover colour (always 4.5:1 or more).
function inkOn(hex){
  const h = /^#[0-9a-f]{3}$/i.test(hex) ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  const lum = [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255).map(c => c <= .03928 ? c/12.92 : ((c+.055)/1.055)**2.4);
  const L = .2126*lum[0] + .7152*lum[1] + .0722*lum[2];
  return (L + .05) / .05 > 1.05 / (L + .05) ? "#000000" : "#ffffff";
}
// Break a title into at most 3 lines of about `max` Hangul widths; Latin letters count as a bit over half.
function wrapTitle(title, max){
  const wide = (s) => [...s].reduce((n,c) => n + (c.charCodeAt(0) > 0x2e7f ? 1 : c === " " ? .3 : .58), 0);
  const lines = [""];
  for (const word of title.split(" ")){
    const cur = lines[lines.length-1], next = cur ? cur + " " + word : word;
    if (!cur || wide(next) <= max) lines[lines.length-1] = next; else lines.push(word);
  }
  if (lines.length > 3){ lines.length = 3; lines[2] += "…"; }
  return lines.map(l => { let s = l; while (wide(s) > max + .6) s = s.replace(/.…?$/u, "…"); return s; });
}
// A crayon mini-book cover: framed rect, emoji, title. Always renders, never breaks.
function svgCover(b){
  const pal = (b.cover && Array.isArray(b.cover.palette)) ? b.cover.palette : [];
  const c1 = pal[0] || "#ffe9c7", c2 = pal[1] || "#ffffff";
  const emoji = (b.cover && b.cover.emoji) || "📖";
  const lines = wrapTitle(b.title, 7.4);
  const y0 = 118 - (lines.length-1) * 8;
  return `<svg viewBox="0 0 120 150" class="cv" role="img" aria-label="${escapeHtml(b.title)} 표지 그림">
    <rect x="4" y="4" width="112" height="142" rx="7" fill="${escapeHtml(c1)}" stroke="var(--ink)" stroke-width="2.4" filter="url(#crayon)"/>
    <rect x="12" y="12" width="96" height="78" rx="5" fill="${escapeHtml(c2)}" opacity=".85"/>
    <text x="60" y="52" font-size="44" text-anchor="middle" dominant-baseline="central">${escapeHtml(emoji)}</text>
    <text font-size="14" text-anchor="middle" dominant-baseline="central" fill="${inkOn(c1)}" font-weight="700">${
      lines.map((l,i) => `<tspan x="60" y="${y0 + i*16}">${escapeHtml(l)}</tspan>`).join("")}</text>
  </svg>`;
}

// Where to find the book: 알라딘 (new and used, Korean and English) and KOLIS-NET, the search
// over Korean public libraries. Both take title + author; the surname alone finds more editions,
// and the library search gives nothing when an apostrophe is left in.
function findLinks(b){
  const who = b.author.split(/ [·&] /)[0], last = who.split(" ").pop();
  const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").replace(/['’]/g, "");
  return {
    shop: "https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=All&SearchWord=" + encodeURIComponent(b.title + " " + last),
    library: "https://www.nl.go.kr/kolisnet/search/searchResultAllList.do?title=" + encodeURIComponent(plain(b.title)) + "&author=" + encodeURIComponent(plain(last))
  };
}

// "3-4세 · 공룡 · 웃긴 책": only what this book is tagged with.
function reason(b, p, w){
  const age = b.ages.includes(p.age) ? p.age : b.ages.join(", ");
  const h = hits(b, w).slice(0, 2);
  const m = (b.mood||[]).find(x => w.pickedMoods.has(x)) || (b.mood||[]).find(x => w.moods.has(x));
  const parts = [age + "세", ...(h.length ? h : [b.themes[0]]).map(label)];
  if (m) parts.push(MOOD_LABEL[m]);
  return [...new Set(parts)].join(" · ");
}

const FLAG = { ko:"🇰🇷", en:"🇬🇧" }, LANG = { ko:"한국어 책", en:"영어 책" };
function linksHtml(b){
  const l = findLinks(b);
  return `<a class="findlink" href="${escapeHtml(l.shop)}" target="_blank" rel="noopener" aria-label="『${escapeHtml(b.title)}』 알라딘에서 찾기, 새 창">알라딘에서 찾기</a>
    <a class="findlink" href="${escapeHtml(l.library)}" target="_blank" rel="noopener" aria-label="『${escapeHtml(b.title)}』 도서관에서 찾기, 새 창">도서관에서 찾기</a>`;
}
function cardHtml(b, p, w){
  const t = escapeHtml(b.title), want = SHELF.want.has(b.id);
  return `<article class="bookcard" data-bookid="${escapeHtml(b.id)}" data-isbn="${b.lang==="en" && b.isbn ? escapeHtml(b.isbn) : ""}">
    <div class="cover">${svgCover(b)}</div>
    <div class="info">
      <div class="toprow"><span class="flag" role="img" aria-label="${LANG[b.lang]||""}">${FLAG[b.lang]||""}</span>
        <span class="lvl">${escapeHtml(b.level)}</span></div>
      <h3 class="btitle">${t}</h3>
      <div class="bmeta">${escapeHtml(b.author)}${b.publisher ? " · " + escapeHtml(b.publisher) : ""}</div>
      <p class="fit">${escapeHtml(reason(b, p, w))}</p>
    </div>
    <div class="more">
      <p class="why"><b>어떤 책이에요?</b> ${escapeHtml(b.blurb)}</p>
      <div class="links">${linksHtml(b)}
        <details class="tip"><summary>읽기 팁</summary><p>${escapeHtml(b.readAloud)}</p></details></div>
      <div class="cardacts">
        <button type="button" class="act" data-act="want" aria-pressed="${want}" aria-label="『${t}』 읽고 싶어요">${want?"💛":"♡"} 읽고 싶어요</button>
        <button type="button" class="act" data-act="owned" aria-label="『${t}』 이미 있어요, 추천에서 빼기">📚 있어요</button>
        <button type="button" class="act" data-act="hidden" aria-label="『${t}』 숨기기, 추천에서 빼기">🙈 숨기기</button>
      </div>
    </div>
  </article>`;
}

// ids may hold Hangul but never quotes or backslashes, so this is safe in a selector.
function cssEsc(s){ return String(s).replace(/["\\]/g, "\\$&"); }

const joinLabels = (keys) => keys.length > 3 ? "고르신 주제" : keys.map(label).join("·");
const NOTE_EXAMPLES = ["곧 동생이 태어나요", "치과에 가야 해요", "공룡은 빼 주세요"];

// One or two plain lines above the books: what the note meant, and when the wishes run out.
function notesHtml(books, p, w){
  const out = [];
  const met = (b) => hits(b, w).length > 0;
  if (w.noteUnread) out.push(`<p class="resnote">한마디에서 책 주제를 찾지 못했어요. 이렇게 적어 보세요.</p>
    <p class="examples">${NOTE_EXAMPLES.map(x => `<button type="button" class="example">${x}</button>`).join("")}</p>`);
  const used = w.fromNote.filter(k => books.some(b => hits(b, w).includes(k)));
  const read = [];
  if (used.length) read.push(`한마디를 보고 ${joinLabels(used)} 책을 먼저 골랐어요.`);
  if (w.avoid.size) read.push(`${joinLabels([...w.avoid])} 책은 뺐어요.`);
  if (read.length) out.push(`<p class="resnote">${escapeHtml(read.join(" "))}</p>`);
  if (w.any){
    const short = ["ko","en"].filter(l => books.some(b => b.lang === l && !met(b)));
    const what = escapeHtml(joinLabels([...w.topics, ...w.themes]));
    const none = ["ko","en"].every(l => !window.BOOKS.some(b => b.lang === l && !b.off && b.ages.includes(p.age) && met(b)));
    if (none) out.push(`<p class="resnote">이 나이에 맞는 ${what} 책은 아직 없어요. 다른 책을 골라 봤어요.</p>`);
    else if (short.length) out.push(`<p class="resnote">이 나이의 ${short.length === 1 ? (short[0]==="ko" ? "한국어 " : "영어 ") : ""}${what} 책은 여기까지예요. 비슷한 책도 보여 드릴게요.</p>`);
  }
  return out.join("");
}

function renderResults(books, p, w){
  const wrap = document.getElementById("results");
  wrap.innerHTML = `<div class="resbar"><h2 class="cnt" tabindex="-1">${books.length}권 추천</h2>
    <span class="btns"><button id="shareBtn" class="reroll copy" type="button">보내기 🔗</button>
    <button id="reroll" class="reroll" type="button">다른 책 🎲</button></span></div>
    <div id="resNotes">${notesHtml(books, p, w)}</div>
    <div class="grid">${books.map((b,i) => `<div class="cardwrap" style="--i:${i}">${cardHtml(b, p, w)}</div>`).join("")}</div>`;
  // lazy real-cover swap (English ISBNs only). Open Library; silent fallback to SVG.
  swapCovers(wrap);
}
function swapCovers(wrap){
  wrap.querySelectorAll(".bookcard[data-isbn]").forEach(card => {
    const isbn = card.getAttribute("data-isbn"); if(!isbn) return;
    const img = new Image();
    img.onload = () => { if(img.naturalWidth>2){ const c=card.querySelector(".cover");
      if(c) c.innerHTML = `<img class="realcover" src="${img.src}" alt="">`; } };
    img.src = `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-M.jpg?default=false`;
  });
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function scrollResults(){ document.getElementById("results").scrollIntoView({behavior: calm() ? "auto" : "smooth", block:"start"}); }

// A short message at the bottom, with one button when something can be taken back.
let toastTimer = 0;
function toast(text, action, onAction){
  const el = document.getElementById("toast");
  clearTimeout(toastTimer);
  el.innerHTML = `<span>${escapeHtml(text)}</span>${action ? `<button type="button">${action}</button>` : ""}`;
  el.hidden = false;
  const close = () => { el.hidden = true; };
  if (action) el.querySelector("button").addEventListener("click", () => { close(); onAction(); });
  const arm = (ms) => { toastTimer = setTimeout(() => el.contains(document.activeElement) ? arm(3000) : close(), ms); };
  arm(action ? 9000 : 3000);
}

/* ── shareable results ⇄ URL hash: #age=3-4&t=공룡&m=웃긴&b=<six short codes> ──
   `b` names the six books themselves, so the person who opens the link sees the same ones even
   after the catalog or the scoring changes. The note stays out of the address (it can hold
   family matters); it is kept in history.state so a reload still has it.
   Older links carry `s` (how often 다시 추천 was pressed) and `n` (the note) and still open. */
function code(id){ let h = 2166136261; for (const c of new TextEncoder().encode(id)) h = Math.imul(h ^ c, 16777619) >>> 0; return h.toString(36); }
function shareHash(run){
  const q = new URLSearchParams();
  q.set("age", run.p.age);
  if (run.p.themes.length) q.set("t", run.p.themes.join(","));
  if (run.p.moods.length)  q.set("m", run.p.moods.join(","));
  q.set("b", run.books.map(b => code(b.id)).join("."));
  return "#" + q.toString();
}
function writeHash(){
  history.replaceState({ note: run.p.note, seen: [...run.seen] }, "", location.pathname + location.search + shareHash(run));
}
function openHash(){
  const q = new URLSearchParams(location.hash.replace(/^#/, ""));
  const age = q.get("age");
  if (!AGE_BANDS.includes(age)) return;
  const press = (id, vals) => document.getElementById(id).querySelectorAll(".chip").forEach(c =>
    c.setAttribute("aria-pressed", vals.includes(c.dataset.val) ? "true" : "false"));
  press("ageChips", [age]);
  press("themeChips", (q.get("t")||"").split(","));
  press("moodChips",  (q.get("m")||"").split(","));
  const st = history.state || {};
  document.getElementById("noteBox").value = st.note || q.get("n") || "";
  const p = readProfile(), want = (q.get("b")||"").split(".").filter(Boolean);
  let books = want.length ? want.map(c => window.BOOKS.find(b => code(b.id) === c)).filter(Boolean) : [];
  const seen = new Set(Array.isArray(st.seen) ? st.seen : []);
  if (!books.length){
    books = recommend(p, seen);
    for (let i = Math.min(50, parseInt(q.get("s"),10) || 0); i > 0; i--){ books.forEach(b => seen.add(b.id)); books = recommend(p, seen); }
  }
  show(p, books, seen);
}

let run = null;   // what is on the page: { p, w, books, seen } — seen = every book shown since 책 찾아주세요
function show(p, books, seen){
  books.forEach(b => seen.add(b.id));
  run = { p, w: wishesOf(p), books, seen };
  writeHash();
  renderResults(books, p, run.w);
}
function find(again){
  const p = again ? run.p : readProfile();
  if (!p.age){
    document.getElementById("ageHint").hidden = false;
    document.querySelector("#ageChips .chip").focus({ preventScroll:true });
    document.getElementById("ageLab").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block:"center" });
    return;
  }
  const seen = again ? run.seen : new Set();
  show(p, recommend(p, seen), seen);
  document.querySelector(again ? "#reroll" : "#results .cnt").focus({ preventScroll:true });
  scrollResults();
}

async function send(text, hash){
  const url = location.origin + location.pathname + location.search + (hash || "");
  if (navigator.share){
    try { await navigator.share({ title: document.title, text, url }); return; }
    catch(e){ if (e && e.name === "AbortError") return; }   // closed by the user; anything else: copy instead
  }
  const all = text + "\n" + url;
  let ok = false;
  try { await navigator.clipboard.writeText(all); ok = true; }
  catch(_){
    const ta = document.createElement("textarea"), back = document.activeElement;
    ta.value = all; ta.style.cssText = "position:fixed;top:0;opacity:0"; document.body.append(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch(_){}
    ta.remove(); if (back) back.focus({ preventScroll:true });
  }
  toast(ok ? "복사했어요. 메신저에 붙여 넣어 보내세요." : "복사하지 못했어요. 주소창의 링크를 복사해 주세요.");
}
const listText = (books) => books.map(b => `· ${b.title} (${b.author})`).join("\n");

/* ── card buttons ── */
function cardOf(id){ return document.querySelector(`#results .bookcard[data-bookid="${cssEsc(id)}"]`); }
function toggleWant(id){
  const on = !SHELF.want.has(id);
  SHELF.want[on ? "add" : "delete"](id); saveShelf("want");
  const card = cardOf(id), btn = card && card.querySelector('[data-act="want"]');
  if (btn){ btn.setAttribute("aria-pressed", on); btn.textContent = (on ? "💛" : "♡") + " 읽고 싶어요"; }
  renderShelf();
  if (on) toast("읽고 싶은 책에 담았어요.", "목록 보기", () => {
    const box = document.getElementById("wantBox"); if (!box) return;
    box.open = true; box.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block:"start" });
    box.querySelector("summary").focus({ preventScroll:true });
  });
}
// Put `b` (or nothing) where `id` was, and keep the keyboard on that card.
function swapCard(id, b){
  const wrap = cardOf(id).closest(".cardwrap"), at = run.books.findIndex(x => x.id === id);
  if (b){
    run.books[at] = b; run.seen.add(b.id);
    wrap.style.setProperty("--i", 0);
    wrap.innerHTML = cardHtml(b, run.p, run.w);
    wrap.style.animation = "none"; void wrap.offsetWidth; wrap.style.animation = "";   // replay draw-on
    swapCovers(wrap);
    wrap.querySelector(".act").focus({ preventScroll:true });
  } else {
    run.books.splice(at, 1); wrap.remove();
    document.querySelector("#results .cnt").focus({ preventScroll:true });
  }
  document.querySelector("#results .cnt").textContent = `${run.books.length}권 추천`;
  document.getElementById("resNotes").innerHTML = notesHtml(run.books, run.p, run.w);
  writeHash(); renderShelf();
}
// "있어요" / "숨기기": the next best book of the same language takes the place, and it can be undone.
function shelveBook(id, kind){
  const b = bookById(id), wanted = SHELF.want.has(id);
  SHELF[kind].add(id); saveShelf(kind);
  if (wanted){ SHELF.want.delete(id); saveShelf("want"); }
  const next = pickLang(run.p, run.w, b.lang, 1, run.seen, new Set(run.books.map(x => x.id)))[0];
  swapCard(id, next);
  toast(kind === "owned" ? "우리 책장에 넣었어요." : "숨겼어요.", "되돌리기", () => {
    SHELF[kind].delete(id); saveShelf(kind);
    if (wanted){ SHELF.want.add(id); saveShelf("want"); }
    if (next && cardOf(next.id)) swapCard(next.id, b); else renderShelf();
  });
}

/* ── footer: 읽고 싶은 책 (want) · 우리 책장 (owned) · 숨긴 책 (hidden) ── */
function bookById(id){ return window.BOOKS.find(b => b.id === id); }
function renderShelf(){
  const el = document.getElementById("shelf");
  const open = (id) => { const d = document.getElementById(id); return d && d.open ? " open" : ""; };
  const list = (kind) => [...SHELF[kind]].map(bookById).filter(Boolean);
  const back = { want:["빼기","목록에서 빼기"], owned:["빼기","책장에서 빼기"], hidden:["되살리기","다시 추천받기"] };
  const row = (b, kind) => `<li><span class="sflag" role="img" aria-label="${LANG[b.lang]||""}">${FLAG[b.lang]||""}</span>
    <span class="sname"><span class="stitle">${escapeHtml(b.title)}</span> <span class="sauth">${escapeHtml(b.author)}</span>
    ${kind === "want" ? `<span class="links">${linksHtml(b)}</span>` : ""}</span>
    <button type="button" class="restore" data-kind="${kind}" data-id="${escapeHtml(b.id)}" aria-label="『${escapeHtml(b.title)}』 ${back[kind][1]}">${back[kind][0]}</button></li>`;
  const box = (kind, id, cls, title, note, extra) => { const l = list(kind);
    return l.length ? `<details class="shelfbox ${cls}" id="${id}"${open(id)}><summary>${title(l.length)}</summary>
      ${note ? `<p class="shelfnote">${note}</p>` : ""}<ul>${l.map(b => row(b, kind)).join("")}</ul>${extra||""}</details>` : ""; };
  el.innerHTML =
    box("want", "wantBox", "", n => `💛 읽고 싶은 책 · ${n}권`, "", `<button type="button" id="sendWant" class="reroll copy">목록 보내기</button>`)
  + box("owned", "ownedBox", "", n => `📚 우리 책장 · ${n}권`, "이미 있다고 표시한 책이에요. 추천에서는 빠져요.")
  + box("hidden", "hiddenBox", "hiddenbox", n => `숨긴 책 ${n}권 · 관리`, "");
}
document.getElementById("shelf").addEventListener("click", e => {
  if (e.target.closest("#sendWant")){ send("읽고 싶은 책\n" + listText([...SHELF.want].map(bookById).filter(Boolean))); return; }
  const r = e.target.closest(".restore"); if (!r) return;
  const { kind, id } = r.dataset, box = r.closest("details").id;
  const at = [...r.closest("ul").children].indexOf(r.closest("li"));
  SHELF[kind].delete(id); saveShelf(kind);
  renderShelf();
  const btn = kind === "want" && cardOf(id) && cardOf(id).querySelector('[data-act="want"]');
  if (btn){ btn.setAttribute("aria-pressed", "false"); btn.textContent = "♡ 읽고 싶어요"; }
  const left = document.querySelectorAll(`#${box} .restore`);
  const next = left[Math.min(at, left.length-1)] || document.querySelector("#shelf summary") || document.getElementById("findBtn");
  next.focus({ preventScroll:true });
});
renderShelf();

document.getElementById("findBtn").addEventListener("click", () => find(false));
document.getElementById("results").addEventListener("click", e => {
  if (e.target.closest("#reroll")){ find(true); return; }
  if (e.target.closest("#shareBtn")){ send(`${run.p.age}세 아이 책 추천\n` + listText(run.books), shareHash(run)); return; }
  const ex = e.target.closest(".example");
  if (ex){ document.getElementById("noteBox").value = ex.textContent; find(false); return; }
  const act = e.target.closest(".act[data-act]"); if (!act) return;
  const id = act.closest(".bookcard").dataset.bookid;
  if (act.dataset.act === "want") toggleWant(id); else shelveBook(id, act.dataset.act);
});

// A shared link, or one pasted into an open tab: show its books.
window.addEventListener("hashchange", openHash);
openHash();
