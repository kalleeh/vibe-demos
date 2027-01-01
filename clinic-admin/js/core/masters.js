/* clinic-admin — code masters (상병 마스터 / 행위·수가 마스터)
   A clinic may upload the real KOICD 상병마스터 and the 심평원 행위·수가 마스터
   (xlsx) so tabs 01/02/06/07 work against the real tables instead of the bundled
   발췌. Masters are PUBLIC reference tables (no personal data), so they live in a
   plain IndexedDB store. Separate DB from `attachments` (vibe-clinic-admin, v1) so
   the two never fight over schema versions. Sits at the files layer of the
   import graph: dom → store → (masters) → tabs. Never imports shell.js. */
import { todayISO } from "./dom.js";
import { t } from "./i18n.js";
import { EventBus } from "./store.js";

const DB = "vibe-clinic-admin-masters";
const STORE = "masters";
const EV = "masters:changed";

// Header aliases per master kind. `required` fields must be mapped before save.
// `label` getters resolve through the search.master.* / search.field.* keys so the mapping UI follows the language.
const F = (labelKey, aliases) => ({ get label() { return t(labelKey); }, aliases });
const FIELDS = {
  kcd: {
    get label() { return t("search.master.kcd"); },
    required: ["code", "name"],
    fields: {
      code:     F("search.field.kcdCode",  ["상병기호", "상병코드", "코드", "kcd", "kcd코드", "질병코드", "code", "진단코드"]),
      name:     F("search.field.nameKo",   ["한글명", "한글명칭", "상병명", "상병명(한글)", "질병명", "name", "명칭", "한글 명칭"]),
      name_en:  F("search.field.nameEn",   ["영문명", "영문명칭", "english", "name_en", "영문 명칭"]),
      complete: F("search.field.complete", ["완전코드구분", "완전코드", "완전코드여부", "complete", "최하위코드"])
    }
  },
  fee: {
    get label() { return t("search.master.fee"); },
    required: ["code", "name"],
    fields: {
      code:     F("search.field.feeCode",  ["수가코드", "행위코드", "코드", "code", "청구코드", "edi코드", "edi 코드", "항목코드"]),
      name:     F("search.field.nameKo",   ["한글명", "한글명칭", "행위명", "항목명", "명칭", "name", "수가명"]),
      price:    F("search.field.price",    ["단가", "금액", "수가", "가격", "price", "상대가치금액", "병원급 단가", "의원급 단가", "한방병원", "한의원"]),
      category: F("search.field.category", ["분류", "분류번호", "장", "대분류", "category", "산정명칭", "분류명"]),
      coverage: F("search.field.coverage", ["급여구분", "급여여부", "급여/비급여", "coverage", "보험구분", "급여"]),
      jabo:     F("search.field.jabo",     ["자보구분", "자보", "자동차보험", "자보적용", "jabo", "자보여부"]),
      unit:     F("search.field.unit",     ["단위", "unit"])
    }
  }
};

// ── IndexedDB ──
let dbp = null;
function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    let r;
    try { r = indexedDB.open(DB, 1); } catch (e) { return rej(e); }
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; res(r.result); };
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function idb(mode, fn) {
  const db = await open();
  const s = db.transaction(STORE, mode).objectStore(STORE);
  return new Promise((res, rej) => {
    const r = fn(s);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

// ── In-memory cache (loaded once at boot, kept in sync on put/clear) ──
const cache = { kcd: null, fee: null };
let bundled = { kcd: null, jabo: null };
let loaded = null;

function init(DATA) {
  bundled = { kcd: DATA?.kcd || null, jabo: DATA?.jabo || null };
  if (!loaded) {
    loaded = Promise.all(["kcd", "fee"].map(k => idb("readonly", s => s.get(k)).then(rec => { cache[k] = rec || null; }).catch(() => { cache[k] = null; })))
      .then(() => { EventBus.emit(EV, { kind: "all" }); });
  }
  return loaded;
}
const ready = () => loaded || Promise.resolve();

// ── Header mapping ──
const norm = (s) => String(s ?? "").toLowerCase().replace(/[\s_()\-·/]/g, "");
function suggestMapping(kind, headers) {
  const spec = FIELDS[kind];
  const out = {};
  const used = new Set();
  for (const [field, def] of Object.entries(spec.fields)) {
    const wanted = def.aliases.map(norm);
    // exact alias first, then "header contains alias"
    let hit = headers.find(h => !used.has(h) && wanted.includes(norm(h)));
    if (!hit) hit = headers.find(h => !used.has(h) && wanted.some(a => a.length >= 2 && norm(h).includes(a)));
    if (hit) { out[field] = hit; used.add(hit); }
  }
  return out;
}

// KOICD/EDI code normalisation: strip dots + spaces, upper-case. `M54.5` → `M545`.
const toEdi = (c) => String(c ?? "").toUpperCase().replace(/[.\s]/g, "");
// Display form: reinsert the dot after the 3rd character (KOICD notation). `M545` → `M54.5`.
const toDotted = (c) => { const e = toEdi(c); return e.length > 3 ? e.slice(0, 3) + "." + e.slice(3) : e; };

const truthy = (v) => /^(y|yes|1|true|o|급여|자보|예|해당)/i.test(String(v ?? "").trim());

// Turn raw sheet rows into the normalised master shape; drops rows without a code.
function normalizeRows(kind, rawRows, mapping) {
  const pick = (row, f) => mapping[f] ? row[mapping[f]] : undefined;
  const out = [];
  for (const row of rawRows) {
    const code = String(pick(row, "code") ?? "").trim();
    if (!code) continue;
    const name = String(pick(row, "name") ?? "").trim();
    if (kind === "kcd") {
      const edi = toEdi(code);
      if (!/^[A-Z]\d{2}[A-Z0-9]{0,4}$/.test(edi)) continue; // not a KCD code cell (title rows etc.)
      const comp = pick(row, "complete");
      out.push({
        code: toDotted(edi), edi, name,
        name_en: String(pick(row, "name_en") ?? "").trim(),
        complete: comp == null || comp === "" ? null : truthy(comp)
      });
    } else {
      const priceRaw = pick(row, "price");
      const price = priceRaw == null || priceRaw === "" ? null : Number(String(priceRaw).replace(/[^\d.]/g, ""));
      const cov = pick(row, "coverage");
      const jb = pick(row, "jabo");
      out.push({
        code, name,
        price: Number.isFinite(price) ? price : null,
        category: String(pick(row, "category") ?? "").trim(),
        unit: String(pick(row, "unit") ?? "").trim(),
        coverage: cov == null || cov === "" ? "" : /비급여/.test(String(cov)) ? "비급여" : /급여|y|1|true/i.test(String(cov)) ? "급여" : String(cov).trim(),
        jabo: jb == null || jb === "" ? null : truthy(jb)
      });
    }
  }
  return out;
}

async function put(kind, rows, meta = {}) {
  const rec = { id: kind, rows, count: rows.length, uploadedAt: todayISO(), fileName: meta.fileName || "", mapping: meta.mapping || {} };
  await idb("readwrite", s => s.put(rec));
  cache[kind] = rec;
  EventBus.emit(EV, { kind });
  return rec;
}
async function clear(kind) {
  await idb("readwrite", s => s.delete(kind));
  cache[kind] = null;
  EventBus.emit(EV, { kind });
}
const get = (kind) => cache[kind];
const onChange = (fn) => EventBus.on(EV, fn);
// 전체 파기: close our connection (else deleteDatabase blocks) and drop the whole masters DB.
async function destroy() {
  cache.kcd = null; cache.fee = null;
  if (dbp) { try { (await dbp).close(); } catch {} dbp = null; }
  await new Promise((res) => {
    let r;
    try { r = indexedDB.deleteDatabase(DB); } catch { return res(); }
    r.onsuccess = r.onerror = r.onblocked = () => res();
  });
  EventBus.emit(EV, { kind: "all" });
}

// ── Unified accessors — uploaded master if present, else the bundled 발췌/예시 ──
function kcd() {
  const m = cache.kcd;
  if (m) return { source: "master", rows: m.rows, count: m.count, date: m.uploadedAt, label: t("search.src.uploaded", { n: m.count.toLocaleString("ko-KR"), date: m.uploadedAt }) };
  const rows = bundled.kcd?.codes || [];
  return { source: "bundled", rows, count: rows.length, date: bundled.kcd?.basis_date || "", label: t("search.src.bundledKcd", { n: rows.length }) };
}
function fee() {
  const m = cache.fee;
  if (m) return { source: "master", rows: m.rows, count: m.count, date: m.uploadedAt, label: t("search.src.uploaded", { n: m.count.toLocaleString("ko-KR"), date: m.uploadedAt }) };
  const rows = (bundled.jabo?.items || []).map(it => ({ ...it, coverage: "", jabo: true }));
  return { source: "bundled", rows, count: rows.length, date: bundled.jabo?.basis_date || "", label: t("search.src.bundledFee", { n: rows.length }) };
}
// EDI-keyed lookup map for the current KCD source (rebuilt lazily per source change).
let kcdIdx = null, kcdIdxSrc = null;
function kcdIndex() {
  const cur = kcd();
  const key = cur.source + ":" + cur.count + ":" + cur.date;
  if (kcdIdx && kcdIdxSrc === key) return kcdIdx;
  kcdIdx = new Map();
  for (const r of cur.rows) kcdIdx.set(r.edi || toEdi(r.code), r);
  kcdIdxSrc = key;
  return kcdIdx;
}

const Masters = { FIELDS, init, ready, get, put, clear, destroy, onChange, suggestMapping, normalizeRows, kcd, fee, kcdIndex, toEdi, toDotted };
export { Masters, toEdi, toDotted };
