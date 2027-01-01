/* clinic-admin — 청구 › 입금 관리 (#tab-payments): what was approved, what actually arrived, what is late.

   One RECEIVABLE = one payer's share of one claim month. Receivables are their own records, not a view of the claim batch:
   batches are purged after 90 days, money is chased for longer. Rows come from a finished 대조 (proposals(): one row per
   insurer for 자보, one for 건보) or are typed in.

   LAW (자동차손해배상 보장법 §12④, read 2027-01-01 on casenote.kr — "확인 필요" in the UI): when the review is delegated to
   심평원, the insurer pays within 14 days of the day the review result was notified. No payment deadline for 공단 was
   confirmed, so 건보 rows show days waited and are never called late.

   expected = approved + extra (이의신청 인정액) − deduct. For 건보 `deduct` is the patient's own share and any withholding tax:
   공단 pays the approved amount less what the patient already paid, so without it every 건보 row would look short.

   Records: payments.<id> (encrypted, one key per receivable — see recordStore)
     { id, payer: auto|nhis, insurer, month, batchId, srcKey, claimed, approved, unreviewed, extra, deduct, noticeDate,
       deposits: [{ id, date, amount, memo }], closed, note }
   ctx handled: { id } · { payId }. */
import { Toast, Haptic, todayISO, won, fmtKRW, bindDrop } from "../core/ui.js";
import { t, onLangChange } from "../core/i18n.js";
import { readSpreadsheet, downloadXLSX, headerRow, orgHeader } from "../core/files.js";
import { registerDeadlineSource } from "../core/calendar.js";
import { Batches, Insurers } from "../core/entities.js";
import { Store, EventBus } from "../core/store.js";
import { Session } from "../security/session.js";
import { registerRows } from "../security/lifecycle.js";
import { Appeals, batchPayer, reviewFor, reconcile, itemLinesOf, payerLabel, onClaimsChange, ensureSampleBatch, ensureNhisSampleBatch, insurerOfLine, insurerOfText } from "./claims-shared.js";
import { $, $$, esc, KEYS, recordStore, str, num, audit, renderTable, chipRow, onPanelCtx, insurerOptions, insurerLabel, addDays, daysBetween } from "./patients-shared.js";

const TAG = "pay", PAY_DAYS = 14;
const Pay = recordStore("payments.");

registerRows([{ id: "payments", match: (k) => k.startsWith("payments."), label: "진료비 입금 대장", detail: "청구월·보험사/공단·청구·인정·입금액과 입금일·적요 — 환자 정보 없음",
  purpose: "보험사·공단 미수금 관리", basis: "자동차손해배상 보장법 §12 · 장부·증거서류 보존 (국세기본법 §85의3 — 확인 필요)", encrypted: true, retention: "마지막 수정 후 5년", days: 1827,
  purge: (v, cutoff) => ((v?.updatedAt || 0) < cutoff ? null : v) }]);

/* ── derivations (read by 홈) ── */
const sum = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);
const paidOf = (r) => sum(r.deposits || [], d => d.amount);
const expectedOf = (r) => Math.max(0, (+r.approved || 0) + (+r.extra || 0) - (+r.deduct || 0));
const openOf = (r) => r.closed ? 0 : Math.max(0, expectedOf(r) - paidOf(r));
const dueOf = (r) => r.payer === "auto" && r.noticeDate ? addDays(r.noticeDate, PAY_DAYS) : "";
const nameOf = (r) => r.payer === "nhis" ? t("pay.nhis") : r.insurer ? insurerLabel(r.insurer) : t("pay.noInsurer");
/* closed · paid · over · late · partial · wait · notice (자보 without a 통보일: the 14 days cannot start) */
export function payState(r) {
  if (r.closed) return "closed";
  const left = openOf(r), paid = paidOf(r);
  if (!left) return paid > expectedOf(r) ? "over" : paid || !r.unreviewed ? "paid" : "wait";
  const due = dueOf(r);
  if (due && due < todayISO()) return "late";
  if (r.payer === "auto" && !r.noticeDate) return "notice";
  return paid ? "partial" : "wait";
}
/* payStats() → { n, open, auto, nhis, late, lateN, noticeN, month } — month = deposits received this calendar month. */
export function payStats() {
  const rows = Pay.list(), m = todayISO().slice(0, 7), late = rows.filter(r => payState(r) === "late");
  return { n: rows.length, open: sum(rows, openOf), auto: sum(rows.filter(r => r.payer === "auto"), openOf), nhis: sum(rows.filter(r => r.payer === "nhis"), openOf),
    late: sum(late, openOf), lateN: late.length, noticeN: rows.filter(r => payState(r) === "notice").length, month: sum(rows.flatMap(r => r.deposits || []).filter(d => String(d.date).startsWith(m)), d => d.amount) };
}
export function payDeadlines() {
  if (!Session.isUnlocked()) return [];
  return Pay.list().filter(r => openOf(r) && dueOf(r) && daysBetween(todayISO(), dueOf(r)) <= 3)
    .map(r => ({ key: `pay-${r.id}`, label: t("pay.dl", { who: nameOf(r), m: r.month, amt: won(openOf(r)) }), due: dueOf(r), ctx: { payId: r.id } }));
}
registerDeadlineSource(payDeadlines, { link: "tab-payments", kind: "pay" });

/* Finished 대조 pairs → what the ledger should hold, minus what it already holds (one row per insurer: claims-shared insurerOfLine). */
export function proposals() {
  if (!Session.isUnlocked()) return [];
  const out = [], have = Pay.list();
  for (const c of Batches.list("claims")) {
    const payer = batchPayer(c), rev = reviewFor(c.id); if (!payer || !rev || c.meta?.partial === "kcd") continue;
    const groups = new Map();
    for (const l of reconcile(itemLinesOf(c), rev.rows).lines) {
      const insurer = payer === "auto" ? insurerOfLine(l) : "", k = `${c.id}|${insurer}`;
      if (!groups.has(k)) groups.set(k, { payer, insurer, month: c.meta?.month || "", batchId: c.id, srcKey: k, claimed: 0, approved: 0, unreviewed: 0, extra: 0, stmts: new Set() });
      const g = groups.get(k); g.claimed += l.claimed; g.stmts.add(l.stmt); if (l.approved == null) g.unreviewed += l.claimed; else g.approved += l.approved;
    }
    for (const a of Appeals.forBatch(c.id)) if (a.status === "result" && +a.resultAmount) for (const g of groups.values()) if (g.stmts.has(a.stmt)) { g.extra += +a.resultAmount; break; }
    for (const { stmts, ...g } of groups.values()) {
      const old = have.find(r => r.srcKey === g.srcKey);
      const notice = Appeals.forBatch(c.id).find(a => a.noticeDate && stmts.has(a.stmt))?.noticeDate || "";
      if (!old) out.push({ ...g, noticeDate: notice, isNew: true });
      else if (["claimed", "approved", "unreviewed", "extra"].some(k => (+old[k] || 0) !== g[k])) out.push({ ...g, id: old.id, isNew: false });
    }
  }
  return out;
}
function applyProposals(list) {
  for (const { isNew, ...p } of list) Pay.upsert(isNew ? { ...p, deduct: 0, deposits: [], closed: false, note: "" } : p);
}

/* ── bank file ── */
const COLS = { date: /^(입금일|입금일자|거래일|거래일자|거래일시|거래일시\(.*\)|일자|날짜|date)$/i, amount: /^(입금액|입금금액|입금|맡기신금액|받은금액|입금\(원\)|입금액\(원\)|금액|deposit|amount)$/i, memo: /^(적요|내용|입금자|입금자명|보낸분|보낸분\/받는분|거래내용|기재내용|의뢰인|의뢰인\/수취인|memo|description)$/i };
const isoDate = (v) => { const m = String(v || "").match(/(\d{4})\D{0,2}(\d{1,2})\D{0,2}(\d{1,2})/); return m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : ""; };
// Bank exports put account lines above the real header row, so the header is searched for, not assumed.
export function parseBank(raw) {
  const clean = (v) => str(v).replace(/\s+/g, ""), keys = [...new Set(raw.flatMap(r => Object.keys(r)))];
  const mapOf = (label) => { const m = {}; for (const f of Object.keys(COLS)) m[f] = keys.filter(k => COLS[f].test(clean(label(k)))); return m.date.length && m.amount.length ? m : null; };
  let map = mapOf(k => k), from = 0;
  for (let i = 0; !map && i < Math.min(raw.length, 25); i++) { map = mapOf(k => raw[i][k]); from = i + 1; }
  if (!map) return null;
  return raw.slice(from).map(r => ({ date: isoDate(r[map.date[0]]), amount: num(r[map.amount[0]]), memo: map.memo.map(k => str(r[k])).filter(Boolean).join(" ") })).filter(d => d.date && d.amount > 0);
}
const payerOfMemo = (memo) => /국민건강|건강보험|건보공단|건보/.test(memo) ? { payer: "nhis", insurer: "" } : (x => x ? { payer: "auto", insurer: x } : null)(insurerOfText(memo));
const groupId = (r) => `${r.payer}|${r.insurer}`;
const oldest = (a, b) => (a.month || "").localeCompare(b.month || "");
/* → per deposit: { ...d, dup, target: rowId | "ALL:<payer|insurer>" | "", sure } — only an exact amount is pre-ticked. */
export function matchDeposits(deps, rows = Pay.list()) {
  const seen = new Map(); for (const d of rows.flatMap(r => r.deposits || [])) { const k = d.src || `${d.date}|${d.amount}|${d.memo}`; seen.set(k, (seen.get(k) || 0) + 1); }
  const left = new Map(rows.map(r => [r.id, openOf(r)]));
  return deps.map(d => {
    const k = `${d.date}|${d.amount}|${d.memo}`; if (seen.has(k)) return { ...d, dup: true, target: "", sure: false };
    const who = payerOfMemo(d.memo); if (!who) return { ...d, target: "", sure: false };
    const open = rows.filter(r => r.payer === who.payer && r.insurer === who.insurer && left.get(r.id) > 0).sort(oldest);
    const exact = open.find(r => left.get(r.id) === d.amount);
    if (exact) { left.set(exact.id, 0); return { ...d, target: exact.id, sure: true }; }
    if (open.length > 1 && sum(open, r => left.get(r.id)) === d.amount) { open.forEach(r => left.set(r.id, 0)); return { ...d, target: `ALL:${groupId(open[0])}`, sure: true }; }
    return { ...d, target: open.length === 1 ? open[0].id : "", sure: false };
  });
}
function post(d, target) {
  const src = `${d.date}|${d.amount}|${d.memo}`, add = (r, amount) => Pay.upsert({ ...r, deposits: [...(r.deposits || []), { id: `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, date: d.date, amount, memo: d.memo, src }] });
  if (!target.startsWith("ALL:")) { const r = Pay.get(target); if (r) add(r, d.amount); return; }
  let rest = d.amount; const open = Pay.list().filter(r => groupId(r) === target.slice(4) && openOf(r) > 0).sort(oldest);
  open.forEach((r, i) => { const part = i === open.length - 1 ? rest : Math.min(rest, openOf(r)); if (part > 0) add(r, part); rest -= part; });
}

const PILL = { late: "err", notice: "warn", partial: "warn", over: "warn", wait: "info", paid: "ok", closed: "" };
const blank = () => { const d = new Date(); d.setDate(0); return { id: "", payer: "auto", insurer: Insurers.lastUsed() || "", month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, batchId: "", srcKey: "", claimed: 0, approved: 0, unreviewed: 0, extra: 0, deduct: 0, noticeDate: "", deposits: [], closed: false, note: "" }; };

export function init() {
  const host = $('#tab-payments [data-slot="tab-payments"]');
  if (!host) return;
  let filter = { view: "open", payer: "" }, draft = null, bank = null, highlightId = null;
  const q = (sel) => host.querySelector(sel);
  const fail = (key, vars) => { Toast.show({ tag: TAG, html: esc(t(key, vars)) }); Haptic.warn(); return false; };
  const guard = (fn) => { try { return fn(); } catch (e) { Toast.show({ tag: TAG, html: esc(e.message || String(e)) }); Haptic.warn(); return null; } };

  function mount() {
    host.innerHTML = `
      <p class="panel-blurb">${t("pay.blurb")}</p>
      <div class="ops-stats" data-stats></div>
      <div data-prop></div>
      <div class="ops-two">
        <label class="drop" id="drop-pay-bank"><input type="file" accept=".xlsx,.xls,.csv"><p>${esc(t("pay.drop"))}</p><span class="hint">${esc(t("flow.upload"))}</span><span class="hint cols">${esc(t("pay.dropHint"))}</span></label>
        <div class="actions ops-actions"><button type="button" class="btn" data-new>${esc(t("pay.newBtn"))}</button><button type="button" class="btn secondary" data-x>${t("flow.export.xlsx")}</button></div>
      </div>
      <div class="p3-editor" data-bank hidden></div>
      <div class="p3-editor" data-editor hidden></div>
      <h5 class="ops-h">${esc(t("pay.byPayerH"))}</h5><div class="result" data-by></div>
      <div class="p3-filter"><div class="search-filters p3-chips" data-chips>${chipRow(["open", "late", "notice", "done", "all"], filter.view, v => t("pay.view." + v))}</div>
        <select data-f-payer aria-label="${esc(t("pay.col.who"))}"><option value="">${esc(t("pay.allPayers"))}</option></select></div>
      <div class="result p3-result" data-list></div>
      <p class="caveat">${t("pay.caveat")}</p>`;
    bindDrop("drop-pay-bank", onBank);
    q("[data-new]").addEventListener("click", () => openEditor(blank()));
    q("[data-x]").addEventListener("click", exportXLSX);
    q("[data-chips]").addEventListener("click", (e) => { const b = e.target.closest("[data-chip]"); if (b) setView(b.dataset.chip); });
    q("[data-f-payer]").addEventListener("change", (e) => { filter.payer = e.target.value; renderList(); });
    q("[data-prop]").addEventListener("click", (e) => { if (!e.target.closest("[data-apply]")) return; guard(() => { const p = proposals(); applyProposals(p); audit(TAG, t("pay.logApply", { n: p.length }), null); Haptic.save(); }); });
    q("[data-list]").addEventListener("click", (e) => {
      if (e.target.closest("[data-demo]")) { seed(); return; }
      const b = e.target.closest("[data-act]"), r = b && Pay.get(b.closest("tr").dataset.id); if (!r) return;
      if (b.dataset.act === "edit") openEditor(r);
      else if (b.dataset.act === "full") guard(() => { const amount = openOf(r); Pay.upsert({ ...r, deposits: [...r.deposits, { id: `d-${Date.now().toString(36)}`, date: todayISO(), amount, memo: "" }] }); audit(TAG, t("pay.logDeposit", { who: nameOf(r), amt: won(amount) }), null); Haptic.save(); Toast.withUndo(t("pay.fullToast", { who: nameOf(r), amt: won(amount) }), () => Pay.upsert(r), TAG); });
      else if (b.dataset.act === "del") guard(() => { Pay.remove(r.id); if (draft?.id === r.id) closeEditor(); audit(TAG, t("pay.logDel", { who: nameOf(r), m: r.month }), null, { silent: true }); Haptic.del(); Toast.withUndo(t("pay.removedToast", { who: nameOf(r), m: r.month }), () => Pay.upsert(r), TAG); });
    });
    q("[data-list]").addEventListener("change", (e) => { const i = e.target.closest("[data-notice]"); if (!i || !i.value) return; if (i.value > todayISO()) { i.value = ""; fail("pay.errFuture"); return; } const r = Pay.get(i.dataset.notice); guard(() => { Pay.upsert({ ...r, noticeDate: i.value }); audit(TAG, t("pay.logNotice", { who: nameOf(r), m: r.month }), null); }); });
    render(); renderBank(); if (draft) openEditor(draft);
  }
  const setView = (v) => { filter.view = v; $$("[data-chip]", host).forEach(x => x.classList.toggle("active", x.dataset.chip === v)); renderList(); };
  const render = () => { renderStats(); renderProp(); renderBy(); renderList(); };
  const stat = (k, n, s, cls = "") => `<div class="ops-stat ${cls}"><span class="k">${esc(k)}</span><strong>${esc(n)}</strong><span class="s">${esc(s)}</span></div>`;
  function renderStats() {
    const p = payStats();
    q("[data-stats]").innerHTML = stat(t("pay.st.open"), won(p.open), t("pay.st.openSub", { a: won(p.auto), n: won(p.nhis) })) + stat(t("pay.st.late"), won(p.late), p.lateN ? t("pay.st.lateSub", { n: p.lateN }) : t("pay.st.lateNone"), p.lateN ? "err" : "")
      + stat(t("pay.st.notice"), String(p.noticeN), t("pay.st.noticeSub"), p.noticeN ? "warn" : "") + stat(t("pay.st.month"), won(p.month), todayISO().slice(0, 7));
  }
  function renderProp() {
    const p = proposals(), nw = p.filter(x => x.isNew);
    q("[data-prop]").innerHTML = p.length ? `<div class="ops-away"><div class="ops-away-row"><strong>${esc(t("pay.propH"))}</strong><span class="p3-sub">${esc(t("pay.prop", { n: nw.length, c: p.length - nw.length, amt: won(sum(p, x => x.approved)) }))}</span><button type="button" class="btn sm" data-apply>${esc(t("pay.propBtn"))}</button></div></div>` : "";
  }
  function renderBy() {
    const g = new Map();
    for (const r of Pay.list()) { const k = groupId(r); if (!g.has(k)) g.set(k, { who: nameOf(r), exp: 0, paid: 0, open: 0, late: 0, old: "" }); const x = g.get(k); x.exp += expectedOf(r); x.paid += paidOf(r); x.open += openOf(r); if (payState(r) === "late") x.late += openOf(r); if (openOf(r) && (!x.old || r.month < x.old)) x.old = r.month; }
    const rows = [...g].sort((a, b) => b[1].open - a[1].open);
    q("[data-by]").innerHTML = rows.length ? `<table class="ops-by"><thead><tr><th>${esc(t("pay.col.who"))}</th>${["pay.col.expected", "pay.col.paid", "pay.col.open", "pay.col.late"].map(k => `<th class="r">${esc(t(k))}</th>`).join("")}<th class="r">${esc(t("pay.col.old"))}</th></tr></thead><tbody>${rows.map(([, x]) => `<tr><td>${esc(x.who)}</td><td class="r">${fmtKRW(x.exp)}</td><td class="r">${fmtKRW(x.paid)}</td><td class="r"><strong>${fmtKRW(x.open)}</strong></td><td class="r${x.late ? " neg" : ""}">${fmtKRW(x.late)}</td><td class="r">${esc(x.old || "—")}</td></tr>`).join("")}</tbody></table>` : `<div class="empty small"><p>${esc(t("pay.byEmpty"))}</p></div>`;
    const sel = q("[data-f-payer]"); sel.innerHTML = `<option value="">${esc(t("pay.allPayers"))}</option>` + rows.map(([k, x]) => `<option value="${esc(k)}"${k === filter.payer ? " selected" : ""}>${esc(x.who)}</option>`).join("");
  }
  function renderList() {
    const el = q("[data-list]"), all = Pay.list();
    if (!all.length) { el.innerHTML = `<div class="empty"><p>${esc(Session.isUnlocked() ? t("pay.empty") : t("patients.locked"))}</p><div class="actions"><button type="button" class="btn secondary" data-demo data-action="run-payments">${t("flow.demo")}</button></div></div>`; return; }
    const V = { open: (r) => openOf(r) > 0, late: (r) => payState(r) === "late", notice: (r) => payState(r) === "notice", done: (r) => !openOf(r), all: () => true };
    const rows = all.filter(r => V[filter.view](r) && (!filter.payer || groupId(r) === filter.payer)).sort((a, b) => (payState(b) === "late") - (payState(a) === "late") || (b.month || "").localeCompare(a.month || ""));
    if (!rows.length) { el.innerHTML = `<div class="empty small"><p>${esc(t("pay.noneInView"))}</p></div>`; return; }
    renderTable(el, { highlightId, empty: "", columns: [["pay.col.month", "code"], ["pay.col.who"], ["pay.col.approved", "r"], ["pay.col.expected", "r"], ["pay.col.paid", "r"], ["pay.col.open", "r"], ["pay.col.notice"], ["pay.col.state"]].map(([k, cls]) => ({ key: k, label: t(k), cls })),
      rows: rows.map(r => { const st = payState(r), due = dueOf(r), late = due ? daysBetween(due, todayISO()) : 0; return { id: r.id, cls: st === "late" ? "expired" : PILL[st] === "warn" ? "warn" : "", cells: {
        "pay.col.month": esc(r.month || "—"), "pay.col.who": `<strong>${esc(nameOf(r))}</strong><div class="p3-sub">${esc(payerLabel(r.payer))}${r.note ? ` · ${esc(r.note)}` : ""}</div>`,
        "pay.col.approved": `${fmtKRW(r.approved)}<div class="p3-sub">${esc(t("pay.ofClaimed", { c: fmtKRW(r.claimed) }))}</div>${r.unreviewed ? `<div class="p3-sub">${esc(t("pay.unreviewed", { c: fmtKRW(r.unreviewed) }))}</div>` : ""}`,
        "pay.col.expected": `${fmtKRW(expectedOf(r))}${r.deduct ? `<div class="p3-sub">−${fmtKRW(r.deduct)}</div>` : r.payer === "nhis" ? `<div class="ops-flag warn">${esc(t("pay.needDeduct"))}</div>` : ""}${r.extra ? `<div class="p3-sub">${esc(t("pay.extraShort", { c: fmtKRW(r.extra) }))}</div>` : ""}`,
        "pay.col.paid": `${fmtKRW(paidOf(r))}${r.deposits?.length ? `<div class="p3-sub">${esc(r.deposits[r.deposits.length - 1].date)}</div>` : ""}`, "pay.col.open": `<strong>${fmtKRW(openOf(r))}</strong>`,
        "pay.col.notice": st === "notice" ? `<input type="date" max="${todayISO()}" data-notice="${esc(r.id)}" aria-label="${esc(t("pay.col.notice"))}">` : r.noticeDate ? `<span class="code">${esc(r.noticeDate)}</span>${due ? `<div class="p3-sub">${esc(t("pay.dueBy", { d: due }))}</div>` : `<div class="p3-sub">${esc(t("pay.waited", { n: daysBetween(r.noticeDate, todayISO()) }))}</div>`}` : "—",
        "pay.col.state": `<span class="pill ${PILL[st]}">${esc(st === "late" ? t("pay.state.lateN", { n: late }) : t("pay.state." + st))}</span>` },
        actions: `${openOf(r) ? `<button type="button" class="row-act accent" data-act="full">${esc(t("pay.fullBtn"))}</button>` : ""}<button type="button" class="row-act" data-act="edit">${esc(t("common.edit"))}</button><button type="button" class="row-act" data-act="del" title="${esc(t("common.delete"))}">×</button>` }; }) });
    highlightId = null;
  }

  /* ── bank file review ── */
  async function onBank(file) {
    try { const deps = parseBank(await readSpreadsheet(file)); if (!deps?.length) { fail("pay.errBank"); return; } bank = { name: file.name, rows: matchDeposits(deps).map(d => ({ ...d, on: d.sure })) }; renderBank(); q("[data-bank]").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    catch (e) { console.warn("bank file", e); fail("pay.errBank"); }
  }
  function renderBank() {
    const el = q("[data-bank]"); el.hidden = !bank; if (!bank) { el.innerHTML = ""; return; }
    const open = Pay.list().filter(r => openOf(r) > 0).sort(oldest), groups = new Map(); for (const r of open) groups.set(groupId(r), (groups.get(groupId(r)) || 0) + 1);
    const opt = (v, label, cur) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(label)}</option>`;
    const multi = [...groups].filter(([, n]) => n > 1).map(([k]) => k);
    el.innerHTML = `<h5>${esc(t("pay.bankH"))} <span class="p3-sub">${esc(bank.name)} · ${esc(t("pay.bankN", { n: bank.rows.length, m: bank.rows.filter(d => d.sure).length }))}</span></h5><div class="bank-rows">${bank.rows.map((d, i) => `<div class="bank-row${d.dup ? " dup" : ""}" data-i="${i}">
      <input type="checkbox" data-on${d.on ? " checked" : ""}${d.dup ? " disabled" : ""} aria-label="${esc(t("pay.bankPick"))}"><span class="code">${esc(d.date)}</span><strong>${esc(won(d.amount))}</strong><span class="bank-memo">${esc(d.memo || "—")}</span>
      ${d.dup ? `<span class="p3-sub">${esc(t("pay.bankDup"))}</span>` : `<select data-to aria-label="${esc(t("pay.bankTo"))}">${opt("", t("pay.bankSkip"), d.target)}${open.map(r => opt(r.id, `${nameOf(r)} ${r.month} · ${won(openOf(r))}`, d.target)).join("")}${multi.map(k => opt("ALL:" + k, t("pay.bankAll", { who: nameOf(open.find(r => groupId(r) === k)) }), d.target)).join("")}</select>`}</div>`).join("")}</div>
      <div class="p3-editor-actions"><button type="button" class="btn" data-post>${esc(t("pay.bankPost", { n: bank.rows.filter(d => d.on).length }))}</button><button type="button" class="btn secondary" data-bcancel>${esc(t("common.cancel"))}</button><span class="p3-sub">${esc(t("pay.bankHint"))}</span></div>`;
    el.onchange = (e) => { const row = e.target.closest("[data-i]"); if (!row) return; const d = bank.rows[+row.dataset.i]; if (e.target.matches("[data-to]")) { d.target = e.target.value; d.on = !!d.target; } else d.on = e.target.checked && !!d.target; renderBank(); };
    el.querySelector("[data-bcancel]").addEventListener("click", () => { bank = null; renderBank(); });
    el.querySelector("[data-post]").addEventListener("click", () => { const rows = bank.rows.filter(d => d.on && d.target); if (!rows.length) return fail("pay.bankNone"); guard(() => { bank = null; rows.forEach(d => post(d, d.target)); audit(TAG, t("pay.logBank", { n: rows.length, amt: won(sum(rows, d => d.amount)) }), null); Haptic.save(); renderBank(); }); });
  }

  /* ── editor ── */
  const field = (label, inner, cls = "") => `<div class="field ${cls}"><label>${esc(label)}</label>${inner}</div>`;
  const money = (k) => `<input type="text" inputmode="numeric" data-m="${k}" value="${draft[k] ? fmtKRW(draft[k]) : ""}" placeholder="0">`;
  function openEditor(rec) {
    draft = JSON.parse(JSON.stringify(rec)); const ed = q("[data-editor]"), linked = !!draft.srcKey; ed.hidden = false;
    ed.innerHTML = `<h5>${esc(draft.id ? t("pay.editH") : t("pay.newH"))} <span class="p3-sub">${esc(draft.id ? `${nameOf(draft)} ${draft.month}` : "")}</span></h5><div class="form-grid p3-grid">
      ${field(t("pay.f.payer"), `<select data-e="payer"${linked ? " disabled" : ""}><option value="auto"${draft.payer === "auto" ? " selected" : ""}>${esc(payerLabel("auto"))}</option><option value="nhis"${draft.payer === "nhis" ? " selected" : ""}>${esc(payerLabel("nhis"))}</option></select>`)}
      ${draft.payer === "auto" ? field(t("pay.col.who"), `<select data-e="insurer">${insurerOptions(draft.insurer)}</select>`) : ""}
      ${field(t("pay.col.month"), `<input type="month" data-e="month" value="${esc(draft.month)}">`)}${field(t("pay.col.notice"), `<input type="date" data-e="noticeDate" max="${todayISO()}" value="${esc(draft.noticeDate)}">`)}
      ${field(t("pay.f.claimed"), money("claimed"))}${field(t("pay.col.approved"), money("approved"))}${field(t("pay.f.extra"), money("extra"))}${field(t(draft.payer === "nhis" ? "pay.f.deductNhis" : "pay.f.deduct"), money("deduct"))}
      ${field(t("common.thNote"), `<input type="text" data-e="note" value="${esc(draft.note || "")}">`, "p3-span2")}</div>
      <div class="p3-log"><h6>${esc(t("pay.depositsH"))}</h6><ul class="p3-log-list">${draft.deposits.map(d => `<li data-d="${esc(d.id)}"><span class="code">${esc(d.date)}</span> <strong>${esc(won(d.amount))}</strong> <span>${esc(d.memo || "")}</span> <button type="button" class="row-act" data-ddel title="${esc(t("common.delete"))}">×</button></li>`).join("") || `<li class="p3-sub">${esc(t("pay.noDeposits"))}</li>`}</ul>
        <div class="p3-log-add"><input type="date" data-d-date value="${todayISO()}" max="${todayISO()}" aria-label="${esc(t("pay.f.depDate"))}"><input type="text" inputmode="numeric" data-d-amt placeholder="${esc(t("pay.f.depAmt"))}" aria-label="${esc(t("pay.f.depAmt"))}"><input type="text" data-d-memo placeholder="${esc(t("pay.f.depMemo"))}" aria-label="${esc(t("pay.f.depMemo"))}"><button type="button" class="btn secondary sm" data-dadd>${esc(t("pay.depAdd"))}</button></div></div>
      <div class="p3-checks"><label><input type="checkbox" data-closed${draft.closed ? " checked" : ""}> ${esc(t("pay.f.closed"))}</label></div>
      <div class="p3-editor-actions"><button type="button" class="btn" data-save>${esc(t("common.save"))}</button><button type="button" class="btn secondary" data-cancel>${esc(t("common.cancel"))}</button><span class="p3-sub">${esc(t("pay.editorHint"))}</span></div>`;
    ed.querySelector('[data-e="payer"]').addEventListener("change", () => { readForm(); openEditor(draft); });
    ed.querySelector("[data-dadd]").addEventListener("click", () => { if (!takeDeposit(true)) return; openEditor(draft); });
    $$("[data-ddel]", ed).forEach(b => b.addEventListener("click", () => { readForm(); const id = b.closest("[data-d]").dataset.d; draft.deposits = draft.deposits.filter(d => d.id !== id); openEditor(draft); }));
    ed.querySelector("[data-save]").addEventListener("click", save); ed.querySelector("[data-cancel]").addEventListener("click", closeEditor);
    ed.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  // A typed but not yet added deposit is taken on save too — otherwise it would be lost silently.
  function takeDeposit(need) {
    readForm(); const ed = q("[data-editor]"), amount = num(ed.querySelector("[data-d-amt]").value), date = ed.querySelector("[data-d-date]").value;
    if (!amount && !need) return true; if (amount <= 0 || !date) return fail("pay.errDeposit"); if (date > todayISO()) return fail("pay.errFuture");
    draft.deposits.push({ id: `d-${Date.now().toString(36)}`, date, amount, memo: str(ed.querySelector("[data-d-memo]").value) }); return true;
  }
  function readForm() { const ed = q("[data-editor]"); for (const el of ed.querySelectorAll("[data-e]")) draft[el.dataset.e] = str(el.value); for (const el of ed.querySelectorAll("[data-m]")) draft[el.dataset.m] = Math.max(0, num(el.value)); draft.closed = ed.querySelector("[data-closed]").checked; if (draft.payer === "nhis") draft.insurer = ""; }
  function closeEditor() { draft = null; const ed = q("[data-editor]"); ed.hidden = true; ed.innerHTML = ""; }
  function save() {
    if (!takeDeposit(false)) return; if (!draft.month) return fail("pay.errMonth"); if (draft.payer === "auto" && !draft.insurer && !draft.srcKey) return fail("pay.errInsurer"); if (!draft.approved && !draft.claimed) return fail("pay.errAmount"); if (draft.noticeDate > todayISO()) return fail("pay.errFuture");
    guard(() => { const r = Pay.upsert(draft); highlightId = r.id; audit(TAG, t("pay.logSave", { who: nameOf(r), m: r.month }), null); Haptic.save(); closeEditor(); filter.payer = ""; setView(openOf(r) ? "open" : "done"); });
  }
  function exportXLSX() {
    const rows = Pay.list().sort(oldest); if (!rows.length) return fail("pay.empty");
    downloadXLSX(rows.map(r => headerRow([...orgHeader(), ["pay.col.month", r.month], ["pay.col.who", nameOf(r)], ["pay.f.claimed", r.claimed], ["pay.col.approved", r.approved], ["pay.f.extra", r.extra || 0], ["pay.f.deductNhis", r.deduct || 0], ["pay.col.expected", expectedOf(r)], ["pay.col.paid", paidOf(r)], ["pay.col.open", openOf(r)], ["pay.col.notice", r.noticeDate], ["pay.f.due", dueOf(r)], ["pay.col.state", t("pay.state." + payState(r))], ["pay.depositsH", r.deposits.map(d => `${d.date} ${d.amount} ${d.memo}`).join(" | ")], ["common.thNote", r.note || ""]])), t("pay.fileName", { date: todayISO() }), t("pay.sheet"));
    audit(TAG, t("pay.logExport", { n: rows.length }), null);
  }

  mount();
  Pay.onChange(render); onClaimsChange(render); Appeals.onChange(renderProp); EventBus.on(`store:${KEYS.guarantee}`, renderProp);
  onPanelCtx("tab-payments", { onId: (id) => { const r = Pay.get(id); if (!r) return; highlightId = id; filter = { view: openOf(r) ? "open" : "done", payer: "" }; mount(); openEditor(r); } });
  onLangChange(() => { if (draft) readForm(); mount(); });
}

/* ── seed — the sample 대조 pairs become receivables: 삼성 is past its 14 days, DB is part-paid, 공단 is settled ── */
export async function seed() {
  if (!Session.isUnlocked()) return;
  await ensureSampleBatch(); await ensureNhisSampleBatch();
  const ago = (n) => addDays(todayISO(), -n), fresh = proposals().filter(p => p.isNew && Batches.get(p.batchId)?.meta?.sample);
  applyProposals(fresh);
  for (const p of fresh) {
    const r = Pay.list().find(x => x.srcKey === p.srcKey); if (!r) continue;
    const dep = (date, amount, memo) => [{ id: `d-seed-${r.id}`, date, amount, memo }];
    if (r.payer === "nhis") { const deduct = Math.round(r.approved * 0.2 / 10) * 10; Pay.upsert({ ...r, deduct, noticeDate: ago(30), deposits: dep(ago(18), expectedOf({ ...r, deduct }), "국민건강보험공단") }); }
    else if (r.insurer === "삼성") Pay.upsert({ ...r, noticeDate: ago(17) });
    else if (r.insurer === "DB") Pay.upsert({ ...r, noticeDate: ago(6), deposits: dep(ago(1), Math.round(r.approved * 0.6 / 100) * 100, "DB손해보험") });
  }
}
