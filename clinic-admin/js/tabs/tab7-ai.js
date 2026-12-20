/* clinic-admin — Tab 07 · AI 코딩 어시스트 (UI). Rule-based: the suggestions come from the canned rule engine in
   core/canned-codes.js, run in the browser — nothing is sent anywhere.
   · voice dictation is OFF by default behind a toggle whose label discloses inline that it uses
     the browser vendor's cloud speech service.
   Cross-tab: ctx { prefill, pid?, stmt?, append? } fills the note (01/02/06 hand-offs; the pid/명세서 show as a chip
   and travel on to 02); every result offers "이 코드로 자보 케이스 채우기" → activateTab("tab-jabo", { dx (EDI),
   items, pid }) and a per-row "검색에서 확인" → 06.
   i18n: code NAMES are domain data (KOICD standard Korean names). In the English view a
   bundled English name is shown first with the Korean in parentheses when the code is in the bundled tables
   (data/*.json name_en); unknown codes keep the name as returned. Everything else re-renders from state. */
import { $, esc, Voice } from "../core/ui.js";
import { t, isEn, onLangChange } from "../core/i18n.js";
import { Store, EventBus, ActivityLog } from "../core/store.js";
import { cannedFor } from "../core/canned-codes.js";
import { Masters, toEdi } from "../core/masters.js";
import { activateTab } from "../core/nav.js";
import { Patients } from "../core/entities.js";

// The sample note is P-2026-0142's (한솔한방병원 · 교통사고 2026-08-03) — Korean clinical text on purpose: it is what
// the canned rule engine reads.
const SAMPLE_NOTE = "60세 남자, 3주 전 추돌사고 후 경부·요부 통증 호소. 회전 시 우측 어깨로 방사통. SLR 양성. 침술·부항·추나·약침 시술 예정.";
const SAMPLE_CTX = { pid: "P-2026-0142", stmt: "M2608-0001" };

let seedFn = null;
export function seed() { return seedFn ? seedFn() : Promise.resolve(); }

/* ─────────────────────────────────────────────────────────
   Tab 7 — AI 코딩 어시스트
   Pastes 진료 메모 → 상병(KCD) + U코드 + 행위 + 비급여 추천 with
   citations (rule-based demo result).
   ───────────────────────────────────────────────────────── */
export function init(ctx = {}) {
  const { DATA } = ctx;
  // Result-mode pill (the one next to the result header) — hidden while there is
  // no result to label (idle, busy).
  let pillState = null;
  const setPill = (state) => {
    pillState = state;
    const pill = $("#ai-mode-pill");
    pill.hidden = !state;
    if (state) pill.textContent = t("ai.pill." + state);
  };
  setPill(null);

  // The note may contain clinical text — it is never persisted. Purge any
  // draft (and the old demo/live source setting) an earlier build left behind.
  Store.remove("ai.draft");
  Store.remove("ai.source");

  /* ── note context (where the note came from: a 환자번호 / 명세서 handed over by 01·02·06 or the board) ── */
  let noteCtx = null; // { pid, stmt }
  const renderCtx = () => {
    const el = $("#ai-ctx"); if (!el) return;
    if (!noteCtx || (!noteCtx.pid && !noteCtx.stmt)) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    const parts = [];
    if (noteCtx.pid) parts.push(t("ai.ctxPatient", { who: Patients.alias(noteCtx.pid) }));
    if (noteCtx.stmt) parts.push(t("ai.ctxStmt", { stmt: noteCtx.stmt }));
    el.innerHTML = `<span class="pill info">${esc(parts.join(" · "))}</span><button type="button" class="ghost" id="ai-ctx-clear" aria-label="${esc(t("ai.ctxClear"))}" title="${esc(t("ai.ctxClear"))}">×</button>`;
    $("#ai-ctx-clear").addEventListener("click", () => { noteCtx = null; renderCtx(); });
  };
  const applyCtx = (c) => {
    const ta = $("#ai-input");
    if (c.prefill) {
      const cur = ta.value.trim();
      ta.value = c.append && cur ? `${cur}\n${c.prefill}` : c.prefill;
      ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    }
    if (c.pid || c.stmt) { noteCtx = { pid: c.pid || noteCtx?.pid || "", stmt: c.stmt || "" }; renderCtx(); }
    if (c.pid) Patients.ensure(c.pid, { tags: ["ai"] });
  };
  EventBus.on("tab:activated", (p) => {
    const c = p?.id === "tab-ai" ? p.ctx : null;
    if (!c) return;
    if (c.prefill || c.pid || c.stmt) applyCtx(c);
  });

  // English view: prefer a bundled English name when the code is one of ours; the Korean standard name stays visible.
  const displayName = (k, group) => {
    if (!isEn()) return k.name;
    let en = "";
    if (group === "kcd" || group === "uCode") en = Masters.kcdIndex().get(toEdi(k.code))?.name_en || "";
    else if (group === "jabo") en = Masters.fee().rows.find(r => r.code === k.code)?.name_en || "";
    else if (group === "bigeup") en = (DATA?.bigeup?.items || []).find(r => r.code === k.code)?.name_en || "";
    return en ? `${en} (${k.name})` : k.name;
  };
  const rowHTML = (group) => (k) => `
      <div class="row">
        <code>${esc(k.code)}</code>
        <div>${esc(displayName(k, group))}<div class="citation">${esc(k.ref)} <button type="button" class="row-act mini" data-check="${esc(k.code)}" title="${esc(t("ai.checkSearchTitle"))}">${esc(t("ai.checkSearch"))}</button></div></div>
        <span class="conf">${Math.round((Number(k.conf) || 0) * 100)}%</span>
      </div>`;
  const emptyRow = () => `<div class="row"><code>—</code><div>${esc(t("ai.noRec"))}</div><span class="conf"></span></div>`;

  let lastRec = null; // what the output area currently shows
  const renderActions = (rec) => {
    const el = $("#ai-actions"); if (!el) return;
    if (!rec) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    el.innerHTML = `<button type="button" class="btn secondary" id="ai-fill-jabo">${esc(t("ai.fillJabo"))} <span class="arrow">→</span></button>
      <span class="ai-actions-hint">${esc(t("ai.fillJaboHint", { dx: toEdi(rec.kcd[0]?.code || ""), n: rec.jabo.length }))}</span>`;
    $("#ai-fill-jabo").addEventListener("click", () => {
      const payload = { dx: toEdi(rec.kcd[0]?.code || ""), items: rec.jabo.map(k => k.code), pid: noteCtx?.pid || "" };
      ActivityLog.push("ai", t("ai.logFillJabo", { dx: payload.dx, n: payload.items.length }), noteCtx?.pid ? { pid: noteCtx.pid } : {});
      activateTab("tab-jabo", payload);
    });
  };
  const renderRecommendation = (rec) => {
    const lines = [];
    // The result is labelled as a rule-based demo.
    lastRec = rec;
    lines.push(`<div class="ai-note">${esc(t("ai.noteCanned"))}</div>`);
    lines.push(`<h5>${esc(t("ai.hKcd"))}</h5>`);
    lines.push(`<div class="code-list">${rec.kcd.map(rowHTML("kcd")).join("")}</div>`);
    lines.push(`<h5>${esc(t("ai.hU"))}</h5>`);
    lines.push(`<div class="code-list">${rowHTML("uCode")(rec.uCode)}</div>`);
    lines.push(`<h5>${esc(t("ai.hJabo"))}</h5>`);
    lines.push(`<div class="code-list">${rec.jabo.map(rowHTML("jabo")).join("") || emptyRow()}</div>`);
    lines.push(`<h5>${esc(t("ai.hBigeup"))}</h5>`);
    lines.push(`<div class="code-list">${rec.bigeup.map(rowHTML("bigeup")).join("") || emptyRow()}</div>`);
    $("#ai-output").innerHTML = lines.join("");
    $("#ai-output").querySelectorAll("button[data-check]").forEach(b => b.addEventListener("click", () => activateTab("tab-search", { query: b.dataset.check })));
    renderActions(rec);
    setPill("canned");
  };

  const SHIMMER = `<div class="ai-shimmer"></div><div class="ai-shimmer" style="width:80%"></div><div class="ai-shimmer" style="width:60%"></div>`;
  const runBtn = $("#ai-run");
  let aiBusy = false;
  const paintBusy = () => { runBtn.innerHTML = aiBusy ? `${esc(t("ai.busy"))} <span class="arrow">⋯</span>` : t("ai.runBtn"); };
  const setBusy = (on) => {
    aiBusy = on;
    runBtn.disabled = on;
    paintBusy();
  };

  const runCanned = (note) => {
    if (aiBusy) return Promise.resolve();
    setBusy(true);
    setPill(null); renderActions(null);
    $("#ai-output").innerHTML = SHIMMER;
    return new Promise((res) => setTimeout(() => {
      const rec = cannedFor(note);
      renderRecommendation(rec);
      ActivityLog.push("ai", t("ai.logCanned"), { len: note.length });
      setBusy(false);
      res();
    }, 700));
  };

  $("#ai-run").addEventListener("click", () => {
    if (aiBusy) return;
    const note = $("#ai-input").value.trim();
    if (!note) {
      $("#ai-output").innerHTML = `<div class="placeholder">${esc(t("ai.enterNote"))}</div>`;
      return;
    }
    runCanned(note);
  });

  seedFn = () => {
    $("#ai-input").value = SAMPLE_NOTE;
    noteCtx = { ...SAMPLE_CTX }; renderCtx();
    return runCanned(SAMPLE_NOTE);
  };
  $('[data-action="run-ai"]').addEventListener("click", () => { seedFn(); });

  /* ── Voice dictation — OFF by default, behind a toggle with an inline disclosure ── */
  const micBtn = $("#ai-mic");
  let voiceWrap = null;
  const paintVoice = () => {
    if (!voiceWrap) return;
    voiceWrap.querySelector(".ai-voice-toggle span").textContent = t("ai.voiceToggle");
    voiceWrap.querySelector(".ai-voice-disclosure").innerHTML = t("ai.voiceDisclosure");
  };
  if (micBtn) {
    micBtn.hidden = true;
    if (Voice.supported()) {
      voiceWrap = document.createElement("div");
      voiceWrap.className = "ai-voice-opt";
      voiceWrap.innerHTML = `
        <label class="ai-voice-toggle"><input type="checkbox" id="ai-voice-toggle">
          <span></span></label>
        <span class="ai-voice-disclosure"></span>`;
      paintVoice();
      $("#ai-run")?.parentElement?.insertAdjacentElement("afterend", voiceWrap);
      $("#ai-voice-toggle").addEventListener("change", (e) => {
        micBtn.hidden = !e.target.checked;
        if (e.target.checked) ActivityLog.push("ai", t("ai.logVoiceOn"));
      });
      micBtn.addEventListener("click", () => Voice.toggle($("#ai-input"), micBtn));
    }
  }

  onLangChange(() => {
    paintBusy(); paintVoice(); renderCtx();
    if (aiBusy) return; // shimmer stays; the result paints in the new language when it lands
    if (lastRec) renderRecommendation(lastRec);
    else setPill(pillState);
  });
}
