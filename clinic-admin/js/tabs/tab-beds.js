/* clinic-admin — 환자 › 입원·병상 (#tab-beds): rooms and beds, stays, and the 외출·외박 log.

   LAW (texts read 2027-01-01 on casenote.kr / law.go.kr — shown as "확인 필요" in the UI):
   · 자동차손해배상 보장법 §13: a hospital that bills car insurers must record every 외출·외박 of a 교통사고 inpatient; the
     patient needs the hospital's permission; the insurer may ask to read the record.
   · 시행령 §12: the record holds name · birth date · address, the reason, the permitted period, the actual departure and
     return, and signatures (patient or guardian · the 의료인 who permitted · the 의료인 who confirmed the return); kept 3 years.
     The app stores no patient name, so the printed sheet leaves those fields blank — the signed paper is the legal record.
   · 자동차보험진료수가에 관한 기준 §5①3: a 상급병실 or a 2–3인실 used because no general room was free is covered for up to 7 days.

   Records: stays.<id> (encrypted, one key per stay — see recordStore)
     { id, pid, payer: 자보|건보|일반, admitAt, planOut, outAt, outType, doctor, moves: [{ from, roomId, bed }], roomReason, outings:
       [{ id, kind: 외출|외박, reason, from, to, left, back, okBy, backBy }], note }      date-times are local "yyyy-mm-ddThh:mm"
   beds.rooms (plain — no patient data): [{ id, name, cls: "1"|"2-3"|"4-5"|"6", beds }]
   ctx handled: { id } · { stayId } (open the stay) · { pid } (filter) · { pid, create: true } (new admission). */
import { Toast, Haptic, todayISO, localStamp } from "../core/ui.js";
import { t, onLangChange } from "../core/i18n.js";
import { Store, EventBus } from "../core/store.js";
import { downloadXLSX, headerRow, orgHeader } from "../core/files.js";
import { registerDeadlineSource } from "../core/calendar.js";
import { activateTab } from "../core/nav.js";
import { Org, Patients, Staff } from "../core/entities.js";
import { Session } from "../security/session.js";
import { registerRows } from "../security/lifecycle.js";
import { $, $$, esc, KEYS, Stays, str, audit, renderTable, chipRow, onPanelCtx, pidOptions, staffOptions, staffRef, staffJob, aliasOf, dash, dLabel, addDays, daysBetween, openPrint, guaranteeState, GUARANTEE_ACTIVE } from "./patients-shared.js";

const TAG = "beds", ROOMS = "beds.rooms";
const CLASSES = ["1", "2-3", "4-5", "6"];
const PAYERS = ["자보", "건보", "일반"];
const OUT_TYPES = ["퇴원", "전원", "자의퇴원"];
const ROOM_REASONS = ["", "치료상 필요", "일반병실 없음", "환자 요구"];
const SMALL = new Set(["1", "2-3"]);      // rooms the 7-day rule covers
const SMALL_DAYS = 7;

registerRows([
  { id: "stays", match: (k) => k.startsWith("stays."), label: "입원·외출외박 기록", detail: "환자번호(가명)·보험유형·병실·입퇴원일·담당 직원 id·외출외박 사유와 시각 — 환자 이름·생년월일·주소 없음",
    purpose: "병상 배정 · 퇴원 계획 · 자보 입원환자 외출·외박 기록", basis: "자동차손해배상 보장법 §13 · 시행령 §12 (외출·외박 기록 3년) · 개인정보보호법 §15①2", encrypted: true, retention: "퇴원 후 3년", days: 1096,
    purge: (v, cutoff) => (v?.outAt && Date.parse(v.outAt + "T00:00:00") < cutoff ? null : v) },
  { id: "beds.rooms", key: ROOMS, match: (k) => k === ROOMS, label: "병실 목록", detail: "병실 이름·종류·병상 수 (개인정보 아님)",
    purpose: "병상 현황 계산", basis: "—", encrypted: false, retention: "수정 시까지", days: null }
]);

/* ── derivations (read by 홈) ── */
export const rooms = () => { const v = Store.get(ROOMS, []); return Array.isArray(v) ? v : []; };
const roomOf = (id) => rooms().find(r => r.id === id) || null;
const segAt = (s, d) => (s.moves || []).filter(m => m.from <= d).slice(-1)[0] || (s.moves || [])[0] || null;
const isIn = (s, d = todayISO()) => s.admitAt <= d && (!s.outAt || s.outAt > d);
const isPlanned = (s) => s.admitAt > todayISO() && !s.outAt;
const nowLocal = () => localStamp().replace(" ", "T");
const isOut = (o) => !!o.left && !o.back;
const isLate = (o) => isOut(o) && o.to && o.to < nowLocal();
const stayDays = (s) => s.outAt ? Math.max(1, daysBetween(s.admitAt, s.outAt)) : daysBetween(s.admitAt, todayISO()) + 1;
// Consecutive days spent in a 1–3-bed room up to today.
function smallRoomDays(s) {
  let start = null;
  for (const m of s.moves || []) { if (m.from > todayISO()) break; start = SMALL.has(roomOf(m.roomId)?.cls) ? (start || m.from) : null; }
  return start ? daysBetween(start, todayISO()) + 1 : 0;
}
function guaranteeOf(pid) {
  const rows = (Store.get(KEYS.guarantee, []) || []).filter(g => g?.pid === pid);
  const active = rows.filter(g => GUARANTEE_ACTIVE.has(g.status) && guaranteeState(g) !== "expired");
  return active.find(g => g.scope?.inp) || active[0] || null;
}
/* Everything that needs a person's attention on one stay → [{ key, sev: "err"|"warn", text, go? }]. */
export function stayFlags(s) {
  const out = [], today = todayISO();
  if (!isIn(s)) return out;
  for (const o of s.outings || []) if (isLate(o)) out.push({ key: "late", sev: "err", text: t("beds.flag.late", { kind: t("beds.kind." + o.kind), to: o.to.replace("T", " ") }) });
  if (s.planOut && s.planOut < today) out.push({ key: "overstay", sev: "err", text: t("beds.flag.overstay", { d: s.planOut }) });
  else if (s.planOut === today) out.push({ key: "outToday", sev: "warn", text: t("beds.flag.outToday") });
  if (s.payer === "자보") {
    const g = guaranteeOf(s.pid), go = { tab: "tab-guarantee", ctx: g ? { guaranteeId: g.id } : { pid: s.pid } };
    if (!g) out.push({ key: "noGuar", sev: "err", text: t("beds.flag.noGuar"), go });
    else if (!g.scope?.inp) out.push({ key: "noInp", sev: "err", text: t("beds.flag.noInp"), go });
    else if (g.to && g.to < (s.planOut && s.planOut > today ? s.planOut : today)) out.push({ key: "guarEnds", sev: "warn", text: t("beds.flag.guarEnds", { d: g.to }), go });
    const n = smallRoomDays(s);
    if (s.roomReason === "환자 요구" && n) out.push({ key: "roomWish", sev: "warn", text: t("beds.flag.roomWish") });
    else if (n > SMALL_DAYS && s.roomReason !== "치료상 필요") out.push({ key: "small7", sev: "warn", text: t("beds.flag.small7", { n }) });
  }
  return out;
}
/* bedStats() → { total, used, rate, admits, outs, out, late, alos, alosN, alerts } for today · this month. */
export function bedStats() {
  const today = todayISO(), month = today.slice(0, 7), list = Stays.list();
  const total = rooms().reduce((a, r) => a + r.beds, 0), inn = list.filter(s => isIn(s));
  const done = list.filter(s => s.outAt && s.outAt <= today && s.outAt.slice(0, 7) === month);
  const open = inn.flatMap(s => s.outings || []).filter(isOut);
  return { total, used: inn.length, rate: total ? Math.round(inn.length / total * 100) : 0,
    admits: list.filter(s => s.admitAt === today).length, outs: list.filter(s => s.outAt === today || (!s.outAt && s.planOut === today && isIn(s))).length,
    out: open.length, late: open.filter(isLate).length, alosN: done.length, alos: done.length ? Math.round(done.reduce((a, s) => a + stayDays(s), 0) / done.length * 10) / 10 : null,
    alerts: inn.filter(s => stayFlags(s).some(f => f.sev === "err")).length };
}
// 홈 · calendar: planned discharges (≤ 2 days ahead or passed) and late returns.
export function stayDeadlines() {
  if (!Session.isUnlocked()) return [];
  const out = [], today = todayISO();
  for (const s of Stays.list()) {
    if (!isIn(s)) continue;
    const who = aliasOf(s.pid), ctx = { stayId: s.id };
    if (s.planOut && daysBetween(today, s.planOut) <= 2) out.push({ key: `stay-${s.id}`, label: t("beds.dl.out", { who, room: roomText(s) }), due: s.planOut, ctx });
    for (const o of s.outings || []) if (isLate(o)) out.push({ key: `outing-${o.id}`, label: t("beds.dl.late", { who, to: o.to.replace("T", " ") }), due: o.to.slice(0, 10), ctx });
  }
  return out;
}
registerDeadlineSource(stayDeadlines, { link: "tab-beds", kind: "beds" });

const roomText = (s, d = todayISO()) => { const m = segAt(s, d < s.admitAt ? s.admitAt : d), r = m && roomOf(m.roomId); return r ? t("beds.roomBed", { room: r.name, bed: m.bed }) : "—"; };
const clsLabel = (c) => t("beds.cls." + c);
const payLabel = (p) => t("beds.payer." + p);

/* Another stay holding the same bed during [from, to): a booked admission may follow a planned discharge, never overlap it. */
function clash(s) {
  const end = (x) => x.outAt || (x.planOut && x.planOut > todayISO() ? x.planOut : isPlanned(x) && x.planOut ? x.planOut : "9999-12-31");
  const segs = (x) => (x.moves || []).map((m, i, a) => ({ ...m, end: a[i + 1]?.from || end(x) }));
  for (const o of Stays.list()) {
    if (o.id === s.id) continue;
    for (const a of segs(s)) for (const b of segs(o)) if (a.roomId === b.roomId && a.bed === b.bed && a.from < b.end && b.from < a.end) return o;
  }
  return null;
}

const blank = (pid = "", roomId = "", bed = "") => {
  const d = Session.user()?.staffId, tags = Patients.get(pid)?.tags || [];
  return { id: "", pid, payer: tags.includes("자보") ? "자보" : "건보", admitAt: todayISO(), planOut: "", outAt: "", outType: "", doctor: staffJob(d) === "한의사" ? d : "",
    moves: [{ from: todayISO(), roomId, bed: +bed || 0 }], roomReason: "", outings: [], note: "" };
};

export function init() {
  const host = $('#tab-beds [data-slot="tab-beds"]');
  if (!host) return;
  let filter = { pid: "", view: "in" }, draft = null, roomsOpen = false, highlightId = null;
  const q = (sel) => host.querySelector(sel);
  const fail = (key, vars) => { Toast.show({ tag: TAG, html: esc(t(key, vars)) }); Haptic.warn(); return false; };
  const guard = (fn) => { try { return fn(); } catch (e) { Toast.show({ tag: TAG, html: esc(e.message || String(e)) }); Haptic.warn(); return null; } };

  function mount() {
    host.innerHTML = `
      <p class="panel-blurb">${t("beds.blurb")}</p>
      <div class="ops-stats" data-stats></div>
      <div class="actions ops-actions">
        <button type="button" class="btn" data-new>${esc(t("beds.newBtn"))}</button>
        <button type="button" class="btn secondary" data-rooms>${esc(t("beds.roomsBtn"))}</button>
        <span class="spacer"></span>
        <button type="button" class="btn secondary sm" data-x="stays">${esc(t("beds.xStays"))}</button>
        <button type="button" class="btn secondary sm" data-x="outings">${esc(t("beds.xOutings"))}</button>
      </div>
      <div class="p3-editor" data-roomset hidden></div>
      <div class="p3-editor" data-editor hidden></div>
      <div data-away></div>
      <div class="bed-board" data-board></div>
      <div class="p3-filter">
        <select class="p3-pid" data-f-pid aria-label="${esc(t("patients.filterPatient"))}"></select>
        <div class="search-filters p3-chips" data-chips>${chipRow(["in", "alert", "planned", "done"], filter.view, v => t("beds.view." + v))}</div>
      </div>
      <div class="result p3-result" data-list></div>
      <p class="caveat">${t("beds.caveat")}</p>`;
    q("[data-new]").addEventListener("click", () => openEditor(blank(filter.pid)));
    q("[data-rooms]").addEventListener("click", () => { roomsOpen = !roomsOpen; renderRooms(); });
    q("[data-f-pid]").addEventListener("change", (e) => { filter.pid = e.target.value; renderList(); });
    q("[data-chips]").addEventListener("click", (e) => { const b = e.target.closest("[data-chip]"); if (b) setView(b.dataset.chip); });
    q("[data-board]").addEventListener("click", (e) => {
      const b = e.target.closest("[data-bed]"); if (e.target.closest("[data-demo]")) { seed(); return; }
      if (e.target.closest("[data-setup]")) { roomsOpen = true; renderRooms(); return; }
      if (!b) return;
      if (b.dataset.stay) openEditor(Stays.get(b.dataset.stay)); else openEditor(blank(filter.pid, b.dataset.room, b.dataset.bed));
    });
    q("[data-away]").addEventListener("click", (e) => { const b = e.target.closest("[data-back]"); if (b) confirmBack(b.dataset.stay, b.dataset.back); });
    q("[data-list]").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]"), id = b?.closest("tr")?.dataset.id, s = id && Stays.get(id); if (!s) return;
      if (b.dataset.act === "edit") openEditor(s);
      else if (b.dataset.act === "print") printOutings(s);
      else if (b.dataset.act === "flag") activateTab(b.dataset.tab, JSON.parse(b.dataset.ctx));
      else if (b.dataset.act === "del") removeStay(s);
    });
    $$("[data-x]", host).forEach(b => b.addEventListener("click", () => exportXLSX(b.dataset.x)));
    renderRooms(); render();
    if (draft) openEditor(draft);
  }
  const setView = (v) => { filter.view = v; $$("[data-chip]", host).forEach(x => x.classList.toggle("active", x.dataset.chip === v)); renderList(); };
  const render = () => { renderStats(); renderAway(); renderBoard(); renderPids(); renderList(); };
  const renderPids = () => { q("[data-f-pid]").innerHTML = `<option value="">${esc(t("patients.allPatients"))}</option>${pidOptions(filter.pid, { placeholder: false })}`; };

  const stat = (label, num, sub, cls = "") => `<div class="ops-stat ${cls}"><span class="k">${esc(label)}</span><strong>${esc(num)}</strong><span class="s">${esc(sub)}</span></div>`;
  function renderStats() {
    const b = bedStats();
    q("[data-stats]").innerHTML = stat(t("beds.st.used"), b.total ? `${b.used} / ${b.total}` : "—", b.total ? t("beds.st.free", { r: b.rate, n: Math.max(0, b.total - b.used) }) : t("today.kpi.bedsNone"))
      + stat(t("beds.st.move"), t("beds.st.moveN", { i: b.admits, o: b.outs }), t("beds.st.moveSub"))
      + stat(t("beds.st.alos"), b.alos == null ? "—" : t("beds.nDays", { n: b.alos }), b.alosN ? t("beds.st.alosSub", { n: b.alosN }) : t("beds.st.alosNone"))
      + stat(t("beds.st.out"), t("today.insCount", { n: b.out }).replace(/<[^>]+>/g, ""), b.late ? t("beds.st.late", { n: b.late }) : t("beds.st.outSub"), b.late ? "err" : "");
  }
  function renderAway() {
    const rows = Stays.list().filter(s => isIn(s)).flatMap(s => (s.outings || []).filter(isOut).map(o => ({ s, o })));
    q("[data-away]").innerHTML = rows.length ? `<div class="ops-away"><h5>${esc(t("beds.awayH"))}</h5>${rows.map(({ s, o }) => `
      <div class="ops-away-row${isLate(o) ? " late" : ""}"><strong>${esc(aliasOf(s.pid))}</strong> <span>${esc(roomText(s))}</span> <span class="pill ${isLate(o) ? "err" : "info"}">${esc(t("beds.kind." + o.kind))}${isLate(o) ? ` · ${esc(t("beds.lateTag"))}` : ""}</span>
        <span class="p3-sub">${esc(t("beds.untilReason", { to: dash(o.to).replace("T", " "), reason: dash(o.reason) }))}</span>
        <button type="button" class="btn sm" data-back="${esc(o.id)}" data-stay="${esc(s.id)}">${esc(t("beds.backBtn"))}</button></div>`).join("")}</div>` : "";
  }
  function renderBoard() {
    const el = q("[data-board]"), list = Stays.list(), today = todayISO();
    if (!Session.isUnlocked()) { el.innerHTML = `<div class="empty"><p>${esc(t("patients.locked"))}</p></div>`; return; }
    if (!rooms().length) {
      el.innerHTML = `<div class="empty"><p>${esc(t("beds.noRooms"))}</p><div class="actions"><button type="button" class="btn" data-setup>${esc(t("beds.roomsBtn"))}</button><button type="button" class="btn secondary" data-demo data-action="run-beds">${t("flow.demo")}</button></div></div>`; return;
    }
    el.innerHTML = rooms().map(r => `<section class="bed-room" data-room-id="${esc(r.id)}"><h5>${esc(r.name)} <span>${esc(clsLabel(r.cls))}</span></h5><div class="bed-row">${Array.from({ length: r.beds }, (_, i) => {
      const bed = i + 1, here = (s, d) => { const m = segAt(s, d); return m && m.roomId === r.id && m.bed === bed; };
      const s = list.find(x => isIn(x) && here(x, today)), next = !s && list.filter(x => isPlanned(x) && here(x, x.admitAt)).sort((a, b) => a.admitAt.localeCompare(b.admitAt))[0];
      const flags = s ? stayFlags(s) : [], sev = flags.some(f => f.sev === "err") ? " err" : flags.length ? " warn" : "";
      const away = s && (s.outings || []).some(isOut);
      const body = s ? `<b>${esc(aliasOf(s.pid))}</b><small>${esc(payLabel(s.payer))} · ${esc(t("beds.dayN", { n: stayDays(s) }))}</small><small>${esc(away ? t("beds.away") : s.planOut ? t("beds.outOn", { d: s.planOut.slice(5) }) : t("beds.noPlan"))}</small>`
        : next ? `<b>${esc(t("beds.free"))}</b><small>${esc(t("beds.nextIn", { who: aliasOf(next.pid), d: next.admitAt.slice(5) }))}</small>` : `<b>${esc(t("beds.free"))}</b><small>${esc(t("beds.tapIn"))}</small>`;
      return `<button type="button" class="bed${s ? " on" : ""}${away ? " away" : ""}${sev}" data-bed="${bed}" data-room="${esc(r.id)}"${s || next ? ` data-stay="${esc((s || next).id)}"` : ""} aria-label="${esc(t("beds.roomBed", { room: r.name, bed }))}"><i>${bed}</i>${body}</button>`;
    }).join("")}</div></section>`).join("");
  }
  const visible = () => Stays.list().filter(s => (!filter.pid || s.pid === filter.pid) && (filter.view === "in" ? isIn(s) : filter.view === "alert" ? stayFlags(s).length : filter.view === "planned" ? isPlanned(s) : s.outAt && s.outAt <= todayISO()))
    .sort((a, b) => filter.view === "done" ? b.outAt.localeCompare(a.outAt) : (a.planOut || "9999").localeCompare(b.planOut || "9999"));
  function renderList() {
    const rows = visible();
    renderTable(q("[data-list]"), {
      highlightId, empty: esc(Session.isUnlocked() ? t("beds.empty") : t("patients.locked")),
      columns: [["patients.col.patient"], ["beds.col.room"], ["beds.col.admit", "code"], ["beds.col.out", "code"], ["beds.col.days", "code"], ["beds.col.check"]].map(([k, cls]) => ({ key: k, label: t(k), cls })),
      rows: rows.map(s => { const fl = stayFlags(s); return { id: s.id, cls: fl.some(f => f.sev === "err") ? "expired" : fl.length ? "warn" : "", cells: {
        "patients.col.patient": `<strong>${esc(aliasOf(s.pid))}</strong><div class="p3-sub">${esc(payLabel(s.payer))}${s.doctor ? ` · ${esc(staffRef(s.doctor))}` : ""}</div>`,
        "beds.col.room": `${esc(s.outAt ? roomText(s, addDays(s.outAt, -1)) : roomText(s))}`,
        "beds.col.admit": esc(s.admitAt), "beds.col.out": s.outAt ? `${esc(s.outAt)}<div class="p3-sub">${esc(t("beds.outType." + (s.outType || "퇴원")))}</div>` : s.planOut ? `${esc(s.planOut)}<div class="p3-sub">${esc(t("beds.planned"))} · ${esc(dLabel(s.planOut))}</div>` : "—",
        "beds.col.days": esc(isPlanned(s) ? "—" : t("beds.nDays", { n: stayDays(s) })),
        "beds.col.check": fl.length ? fl.map(f => f.go ? `<button type="button" class="ops-flag ${f.sev}" data-act="flag" data-tab="${f.go.tab}" data-ctx='${esc(JSON.stringify(f.go.ctx))}'>${esc(f.text)} →</button>` : `<span class="ops-flag ${f.sev}">${esc(f.text)}</span>`).join("") : `<span class="p3-sub">${esc(s.outings?.length ? t("beds.nOutings", { n: s.outings.length }) : "—")}</span>` },
        actions: `<button type="button" class="row-act accent" data-act="edit">${esc(t("common.edit"))}</button>${s.outings?.length ? `<button type="button" class="row-act" data-act="print">${esc(t("beds.printBtn"))}</button>` : ""}<button type="button" class="row-act" data-act="del" title="${esc(t("common.delete"))}">×</button>` }; })
    });
    highlightId = null;
  }

  /* ── rooms ── */
  function renderRooms() {
    const el = q("[data-roomset]"); el.hidden = !roomsOpen; if (!roomsOpen) { el.innerHTML = ""; return; }
    const line = (r) => `<div class="room-line" data-id="${esc(r.id)}"><input type="text" data-r="name" value="${esc(r.name)}" placeholder="${esc(t("beds.roomNamePh"))}" aria-label="${esc(t("beds.roomName"))}"><select data-r="cls" aria-label="${esc(t("beds.roomCls"))}">${CLASSES.map(c => `<option value="${c}"${c === r.cls ? " selected" : ""}>${esc(clsLabel(c))}</option>`).join("")}</select><input type="number" min="1" max="30" data-r="beds" value="${r.beds}" aria-label="${esc(t("beds.roomBeds"))}"><span class="p3-sub">${esc(t("beds.roomBeds"))}</span><button type="button" class="row-act" data-rdel title="${esc(t("common.delete"))}">×</button></div>`;
    el.innerHTML = `<h5>${esc(t("beds.roomsBtn"))}</h5><div data-rows>${(rooms().length ? rooms() : [{ id: "", name: "", cls: "4-5", beds: 4 }]).map(line).join("")}</div>
      <div class="p3-editor-actions"><button type="button" class="btn" data-rsave>${esc(t("common.save"))}</button><button type="button" class="btn secondary" data-radd>${esc(t("beds.roomAdd"))}</button><button type="button" class="btn secondary" data-rcancel>${esc(t("common.cancel"))}</button></div>`;
    el.querySelector("[data-radd]").addEventListener("click", () => el.querySelector("[data-rows]").insertAdjacentHTML("beforeend", line({ id: "", name: "", cls: "4-5", beds: 4 })));
    el.querySelector("[data-rcancel]").addEventListener("click", () => { roomsOpen = false; renderRooms(); });
    el.querySelector("[data-rows]").addEventListener("click", (e) => { const b = e.target.closest("[data-rdel]"); if (b) b.closest(".room-line").remove(); });
    el.querySelector("[data-rsave]").addEventListener("click", () => {
      const next = [...el.querySelectorAll(".room-line")].map((l, i) => ({ id: l.dataset.id || `rm-${Date.now().toString(36)}-${i}`, name: str(l.querySelector('[data-r="name"]').value), cls: l.querySelector('[data-r="cls"]').value, beds: Math.min(30, Math.max(1, Math.round(+l.querySelector('[data-r="beds"]').value) || 1)) })).filter(r => r.name);
      // A room or bed someone is in (or booked into) cannot disappear.
      const lost = Stays.list().filter(s => isIn(s) || isPlanned(s)).find(s => s.moves.some((m, i) => (i === s.moves.length - 1 || m.from >= todayISO()) && !next.some(r => r.id === m.roomId && m.bed <= r.beds)));
      if (lost) return fail("beds.errRoomUsed", { who: aliasOf(lost.pid) });
      if (new Set(next.map(r => r.name)).size !== next.length) return fail("beds.errRoomDup");
      Store.set(ROOMS, next); roomsOpen = false; audit(TAG, t("beds.logRooms", { n: next.reduce((a, r) => a + r.beds, 0) }), null); renderRooms(); render();
    });
  }

  /* ── stay editor ── */
  const field = (label, inner, cls = "") => `<div class="field ${cls}"><label>${esc(label)}</label>${inner}</div>`;
  const opts = (vals, cur, labelOf) => vals.map(v => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(labelOf(v))}</option>`).join("");
  const bedOptions = (m, self) => `<option value="">${esc(t("beds.pickBed"))}</option>` + rooms().map(r => `<optgroup label="${esc(`${r.name} · ${clsLabel(r.cls)}`)}">${Array.from({ length: r.beds }, (_, i) => {
    const bed = i + 1, sel = m.roomId === r.id && m.bed === bed, taken = Stays.list().find(s => s.id !== self && isIn(s) && (x => x?.roomId === r.id && x.bed === bed)(segAt(s, todayISO())));
    return `<option value="${esc(r.id)}|${bed}"${sel ? " selected" : ""}>${esc(t("beds.roomBed", { room: r.name, bed }))}${taken ? ` — ${esc(aliasOf(taken.pid))}` : ""}</option>`; }).join("")}</optgroup>`).join("");
  function openEditor(rec) {
    if (!rooms().length) { roomsOpen = true; renderRooms(); fail("beds.noRooms"); return; }
    draft = JSON.parse(JSON.stringify(rec));
    const ed = q("[data-editor]"), cur = draft.moves[draft.moves.length - 1], who = draft.id ? aliasOf(draft.pid) : "";
    ed.hidden = false;
    ed.innerHTML = `<h5>${esc(draft.id ? t("beds.editH") : t("beds.newH"))} <span class="p3-sub">${esc(who)}</span></h5>
      ${stayFlags(draft).map(f => `<span class="ops-flag ${f.sev}">${esc(f.text)}</span>`).join("")}
      <div class="form-grid p3-grid">
        ${draft.id ? "" : field(t("patients.col.patient"), `<select data-e="pid">${pidOptions(draft.pid, { extra: [draft.pid] })}</select>`) + field(t("beds.f.newPid"), `<input type="text" data-newpid placeholder="P-2027-0001" autocomplete="off">`)}
        ${field(t("beds.f.payer"), `<select data-e="payer">${opts(PAYERS, draft.payer, payLabel)}</select>`)}
        ${field(t("beds.f.doctor"), `<select data-e="doctor">${staffOptions(draft.doctor, { jobs: ["한의사", "의사"] })}</select>`)}
        ${field(t("beds.col.admit"), `<input type="date" data-e="admitAt" value="${esc(draft.admitAt)}">`)}
        ${field(t("beds.f.planOut"), `<input type="date" data-e="planOut" value="${esc(draft.planOut)}">`)}
        ${field(draft.moves.length > 1 ? t("beds.f.bedNow") : t("beds.f.bed"), `<select data-bedsel>${bedOptions(cur, draft.id)}</select>`)}
        ${field(t("beds.f.roomReason"), `<select data-e="roomReason">${opts(ROOM_REASONS, draft.roomReason, v => v ? t("beds.reason." + v) : "—")}</select>`)}
        ${draft.id ? field(t("beds.f.outAt"), `<input type="date" data-e="outAt" value="${esc(draft.outAt)}">`) + field(t("beds.f.outType"), `<select data-e="outType">${opts(["", ...OUT_TYPES], draft.outType, v => v ? t("beds.outType." + v) : "—")}</select>`) : ""}
        ${field(t("common.thNote"), `<input type="text" data-e="note" value="${esc(draft.note || "")}">`, "p3-span2")}
      </div>
      ${draft.id ? `<details class="ops-more"><summary>${esc(t("beds.moveH"))}</summary><div class="p3-log-add"><input type="date" data-mv-date value="${esc(todayISO())}"><select data-mv-bed>${bedOptions({}, draft.id)}</select><button type="button" class="btn secondary sm" data-mv>${esc(t("beds.moveBtn"))}</button></div>
        <ul class="p3-log-list">${draft.moves.map(m => `<li><span class="code">${esc(m.from)}</span> ${esc(roomOf(m.roomId) ? t("beds.roomBed", { room: roomOf(m.roomId).name, bed: m.bed }) : "—")}</li>`).join("")}</ul></details>
      <div class="p3-log"><h6>${esc(t("beds.outingsH"))}</h6>
        ${draft.outings.map(o => `<div class="outing" data-o="${esc(o.id)}"><div class="outing-h"><span class="pill ${isLate(o) ? "err" : isOut(o) ? "info" : ""}">${esc(t("beds.kind." + o.kind))}</span> <strong>${esc(o.reason)}</strong> <span class="p3-sub">${esc(t("beds.allowed", { from: o.from.replace("T", " "), to: o.to.replace("T", " "), who: staffRef(o.okBy) }))}</span><button type="button" class="row-act" data-odel title="${esc(t("common.delete"))}">×</button></div>
          <div class="outing-t"><label>${esc(t("beds.f.left"))} <input type="datetime-local" data-t="left" value="${esc(o.left)}"></label><label>${esc(t("beds.f.back"))} <input type="datetime-local" data-t="back" value="${esc(o.back)}"></label><label>${esc(t("beds.f.backBy"))} <select data-t="backBy">${staffOptions(o.backBy)}</select></label></div></div>`).join("") || `<p class="p3-sub">${esc(t("beds.noOutings"))}</p>`}
        <div class="outing-new"><select data-n="kind" aria-label="${esc(t("beds.f.kind"))}">${opts(["외출", "외박"], "외출", v => t("beds.kind." + v))}</select><input type="text" data-n="reason" placeholder="${esc(t("beds.f.reasonPh"))}" aria-label="${esc(t("beds.f.reason"))}"><label>${esc(t("beds.f.from"))} <input type="datetime-local" data-n="from" value="${nowLocal()}"></label><label>${esc(t("beds.f.to"))} <input type="datetime-local" data-n="to"></label><label>${esc(t("beds.f.okBy"))} <select data-n="okBy">${staffOptions(Session.user()?.staffId || "")}</select></label><button type="button" class="btn secondary sm" data-oadd>${esc(t("beds.outingAdd"))}</button></div></div>` : ""}
      <div class="p3-editor-actions"><button type="button" class="btn" data-save>${esc(t("common.save"))}</button>${draft.id && isIn(draft) && !draft.outAt ? `<button type="button" class="btn secondary" data-discharge>${esc(t("beds.dischargeBtn"))}</button>` : ""}<button type="button" class="btn secondary" data-cancel>${esc(t("common.cancel"))}</button><span class="p3-sub">${esc(t("beds.editorHint"))}</span></div>`;
    ed.querySelector("[data-save]").addEventListener("click", () => save());
    ed.querySelector("[data-cancel]").addEventListener("click", closeEditor);
    ed.querySelector("[data-discharge]")?.addEventListener("click", () => { ed.querySelector('[data-e="outAt"]').value = todayISO(); save(); });
    ed.querySelector('[data-e="pid"]')?.addEventListener("change", (e) => { readForm(); draft.payer = (Patients.get(e.target.value)?.tags || []).includes("자보") ? "자보" : draft.payer; ed.querySelector('[data-e="payer"]').value = draft.payer; });
    ed.querySelector("[data-mv]")?.addEventListener("click", () => {
      readForm(); const d = ed.querySelector("[data-mv-date]").value, [roomId, bed] = ed.querySelector("[data-mv-bed]").value.split("|");
      const last = draft.moves[draft.moves.length - 1];
      if (!roomId || !d) return fail("beds.errBed"); if (d < last.from || d > todayISO()) return fail("beds.errMoveDate");
      if (d === last.from) draft.moves[draft.moves.length - 1] = { from: d, roomId, bed: +bed }; else draft.moves.push({ from: d, roomId, bed: +bed });
      save({ keep: true });
    });
    ed.querySelector("[data-oadd]")?.addEventListener("click", () => {
      readForm(); const v = (n) => str(ed.querySelector(`[data-n="${n}"]`).value);
      const o = { id: `o-${Date.now().toString(36)}`, kind: v("kind"), reason: v("reason"), from: v("from"), to: v("to"), left: v("from") <= nowLocal() ? v("from") : "", back: "", okBy: v("okBy"), backBy: "" };
      if (!o.reason || !o.from || !o.to || !o.okBy) return fail("beds.errOuting"); if (o.to <= o.from) return fail("beds.errOutingTime");
      draft.outings.push(o); save({ keep: true });
    });
    $$("[data-odel]", ed).forEach(b => b.addEventListener("click", () => { readForm(); const id = b.closest("[data-o]").dataset.o; draft.outings = draft.outings.filter(o => o.id !== id); openEditor(draft); }));
    ed.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function readForm() {
    const ed = q("[data-editor]");
    for (const el of ed.querySelectorAll("[data-e]")) draft[el.dataset.e] = str(el.value);
    const np = str(ed.querySelector("[data-newpid]")?.value); if (np) draft.pid = np;
    const [roomId, bed] = ed.querySelector("[data-bedsel]").value.split("|"), m = draft.moves[draft.moves.length - 1];
    m.roomId = roomId || ""; m.bed = +bed || 0; if (draft.moves.length === 1) m.from = draft.admitAt;
    for (const el of ed.querySelectorAll("[data-o]")) { const o = draft.outings.find(x => x.id === el.dataset.o); if (o) for (const i of el.querySelectorAll("[data-t]")) o[i.dataset.t] = str(i.value); }
  }
  function closeEditor() { draft = null; const ed = q("[data-editor]"); ed.hidden = true; ed.innerHTML = ""; }
  function save({ keep = false } = {}) {
    if (!keep) readForm();
    if (!draft.pid) return fail("patients.errPid");
    if (/[가-힣\s]/.test(draft.pid) || /\d{6}-?\d{7}/.test(draft.pid)) return fail("beds.errPidShape");
    const m0 = draft.moves[0], last = draft.moves[draft.moves.length - 1];
    if (!draft.admitAt || !last.roomId || !last.bed) return fail("beds.errBed");
    if ((draft.planOut && draft.planOut < draft.admitAt) || (draft.outAt && draft.outAt < draft.admitAt) || (draft.moves[1] && draft.moves[1].from <= draft.admitAt) || (draft.outAt && draft.outAt < last.from)) return fail("beds.errDates");
    if (draft.outAt > todayISO()) return fail("beds.errOutFuture");
    m0.from = draft.admitAt;
    const twice = Stays.list().find(s => s.id !== draft.id && s.pid === draft.pid && !s.outAt && !draft.outAt);
    if (twice) return fail("beds.errTwice", { who: aliasOf(draft.pid) });
    const hit = clash(draft); if (hit) return fail("beds.errClash", { who: aliasOf(hit.pid) });
    for (const o of draft.outings) { if (o.back && (!o.left || o.back < o.left)) return fail("beds.errOutingTime"); if (o.back && !o.backBy) o.backBy = Session.user()?.staffId || ""; }
    if (draft.outAt && draft.outings.some(isOut)) return fail("beds.errStillOut");
    if (draft.outAt && !draft.outType) draft.outType = "퇴원";
    const isNew = !draft.id, before = draft.id ? Stays.get(draft.id) : null;
    guard(() => {
      Patients.ensure(draft.pid, { tags: draft.payer === "자보" ? ["자보"] : [] }); if (draft.admitAt <= todayISO()) Patients.touch(draft.pid, draft.admitAt);
      const s = Stays.upsert(draft); highlightId = s.id;
      audit(TAG, t(isNew ? "beds.logAdmit" : s.outAt && !before?.outAt ? "beds.logOut" : "beds.logEdit", { room: roomText(s, s.outAt ? addDays(s.outAt, -1) : undefined) }), s.pid);
      Haptic.save(); filter.pid = ""; setView(isPlanned(s) ? "planned" : isIn(s) ? "in" : "done");
      if (keep) openEditor(s); else closeEditor();
      render();
    });
  }
  function confirmBack(stayId, outId) {
    const s = Stays.get(stayId), o = s?.outings.find(x => x.id === outId); if (!o) return;
    o.back = nowLocal(); o.backBy = Session.user()?.staffId || "";
    guard(() => { Stays.upsert(s); audit(TAG, t("beds.logBack"), s.pid); Haptic.save(); });
  }
  function removeStay(s) {
    guard(() => { Stays.remove(s.id); if (draft?.id === s.id) closeEditor(); audit(TAG, t("beds.logDel"), s.pid, { silent: true }); Haptic.del();
      Toast.withUndo(t("beds.removedToast", { who: aliasOf(s.pid) }), () => Stays.upsert(s), TAG); });
  }

  /* ── outputs ── */
  function printOutings(s) {
    const o = Org.get(), blankCell = `<td style="min-width:70px;height:34px"></td>`;
    openPrint(t("beds.printTitle"), `<h5>${esc(t("beds.printTitle"))}</h5><p>${esc(o.name)} · ${esc(o.ykiho)}</p>
      <table><tr><th>${esc(t("beds.p.name"))}</th><td style="width:30%"></td><th>${esc(t("beds.p.birth"))}</th><td style="width:30%"></td></tr><tr><th>${esc(t("beds.p.addr"))}</th><td colspan="3" style="height:28px"></td></tr>
      <tr><th>${esc(t("patients.col.patient"))}</th><td>${esc(s.pid)}</td><th>${esc(t("beds.p.stay"))}</th><td>${esc(s.admitAt)} ~ ${esc(s.outAt || "")} · ${esc(s.outAt ? roomText(s, addDays(s.outAt, -1)) : roomText(s))}</td></tr></table>
      <table style="margin-top:16px"><thead><tr>${["beds.f.kind", "beds.f.reason", "beds.p.allowed", "beds.f.left", "beds.f.back", "beds.p.signP", "beds.p.signOk", "beds.p.signBack"].map(k => `<th>${esc(t(k))}</th>`).join("")}</tr></thead>
      <tbody>${s.outings.map(x => `<tr><td>${esc(t("beds.kind." + x.kind))}</td><td>${esc(x.reason)}</td><td>${esc(x.from.replace("T", " "))}<br>~ ${esc(x.to.replace("T", " "))}</td><td>${esc((x.left || "").replace("T", " "))}</td><td>${esc((x.back || "").replace("T", " "))}</td>${blankCell.repeat(3)}</tr>`).join("")}</tbody></table>
      <p style="margin-top:14px">${esc(t("beds.printFoot"))}</p>`);
    audit(TAG, t("beds.logPrint"), s.pid);
  }
  function exportXLSX(kind) {
    const all = Stays.list().sort((a, b) => a.admitAt.localeCompare(b.admitAt)), dt = (v) => (v || "").replace("T", " ");
    const rows = kind === "stays" ? all.map(s => [["patients.col.patient", s.pid], ["beds.f.payer", payLabel(s.payer)], ["beds.col.room", s.outAt ? roomText(s, addDays(s.outAt, -1)) : roomText(s)], ["beds.col.admit", s.admitAt], ["beds.f.planOut", s.planOut], ["beds.f.outAt", s.outAt], ["beds.f.outType", s.outType ? t("beds.outType." + s.outType) : ""], ["beds.col.days", isPlanned(s) ? "" : stayDays(s)], ["beds.f.doctor", staffRef(s.doctor)], ["common.thNote", s.note || ""]])
      : all.flatMap(s => s.outings.map(o => [["patients.col.patient", s.pid], ["beds.f.payer", payLabel(s.payer)], ["beds.f.kind", t("beds.kind." + o.kind)], ["beds.f.reason", o.reason], ["beds.f.from", dt(o.from)], ["beds.f.to", dt(o.to)], ["beds.f.left", dt(o.left)], ["beds.f.back", dt(o.back)], ["beds.f.okBy", staffRef(o.okBy)], ["beds.f.backBy", staffRef(o.backBy)]]));
    if (!rows.length) { fail("beds.errNothing"); return; }
    downloadXLSX(rows.map(r => headerRow([...orgHeader(), ...r])), t(kind === "stays" ? "beds.fileStays" : "beds.fileOutings", { date: todayISO() }), t(kind === "stays" ? "beds.xStays" : "beds.xOutings"));
    audit(TAG, t("beds.logExport", { n: rows.length }), null);
  }

  mount();
  Stays.onChange(render); EventBus.on(`store:${ROOMS}`, render); EventBus.on(`store:${KEYS.guarantee}`, render);
  Patients.onChange(renderPids); Staff.onChange(() => renderList());
  setInterval(() => { renderStats(); renderAway(); renderBoard(); }, 60000);   // a return turns late without any edit
  onPanelCtx("tab-beds", {
    onPid: (pid) => { filter.pid = pid; filter.view = Stays.list().some(s => s.pid === pid && isIn(s)) ? "in" : "done"; mount(); },
    onCreate: (c) => { const open = Stays.list().find(s => s.pid === c.pid && !s.outAt); openEditor(open || blank(c.pid)); },
    onId: (id) => { const s = Stays.get(id); if (!s) return; filter.pid = ""; highlightId = id; filter.view = isIn(s) ? "in" : isPlanned(s) ? "planned" : "done"; mount(); openEditor(s); }
  });
  onLangChange(() => { if (draft) readForm(); mount(); });
}

/* ── seed — the shared clinic's ward, dated around today so every state is visible ── */
export function seed() {
  if (!Session.isUnlocked()) return;
  const d = (n) => addDays(todayISO(), n), doc = Staff.list().find(s => s.job === "한의사")?.id || "", nurse = Staff.list().find(s => s.job === "간호사")?.id || "";
  if (!rooms().length) Store.set(ROOMS, [{ id: "rm-201", name: "201호", cls: "4-5", beds: 4 }, { id: "rm-202", name: "202호", cls: "2-3", beds: 2 }, { id: "rm-203", name: "203호", cls: "1", beds: 1 }]);
  const add = (id, pid, payer, admit, plan, moves, x = {}) => { if (Stays.get(id)) return; Patients.ensure(pid, {}); Stays.upsert({ id, pid, payer, admitAt: d(admit), planOut: plan == null ? "" : d(plan), outAt: "", outType: "", doctor: doc, moves: moves.map(([n, roomId, bed]) => ({ from: d(n), roomId, bed })), roomReason: "", outings: [], note: "", ...x }); };
  add("seed-0142", "P-2026-0142", "자보", -8, 4, [[-8, "rm-202", 1]], { roomReason: "일반병실 없음", outings: [{ id: "o-seed-1", kind: "외출", reason: "은행 업무", from: `${d(-3)}T14:00`, to: `${d(-3)}T17:00`, left: `${d(-3)}T14:05`, back: `${d(-3)}T16:40`, okBy: doc, backBy: nurse }] });
  add("seed-0418", "P-2026-0418", "자보", -12, 1, [[-12, "rm-203", 1], [-9, "rm-201", 1]], { outings: [{ id: "o-seed-2", kind: "외박", reason: "가족 행사", from: `${d(-2)}T18:00`, to: `${d(-1)}T20:00`, left: `${d(-2)}T18:10`, back: "", okBy: doc, backBy: "" }] });
  add("seed-0301", "P-2026-0301", "건보", -4, 0, [[-4, "rm-201", 2]]);
  add("seed-0233", "P-2026-0233", "건보", -9, -3, [[-9, "rm-201", 3]], { outAt: d(-3), outType: "퇴원" });
  add("seed-0509", "P-2026-0509", "건보", 2, 9, [[2, "rm-203", 1]]);
}
