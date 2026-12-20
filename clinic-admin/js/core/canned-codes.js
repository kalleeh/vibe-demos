/* clinic-admin — canned (rule-based) code suggestions for the AI 어시스트 drawer. Nothing leaves the browser.
   NOT the tab UI (that is tabs/tab7-ai.js). */

// Canned exemplar — rule engine calibrated against the bundled 발췌/예시. Codes carry
// "예시" refs: the U-code, 행위 and 비급여 codes are placeholders, not master-verified codes.
// Cues come from Korean clinical words AND from codes already in the note (02/01/06 hand-offs prefill codes).
const cannedFor = (note) => {
  const n = String(note || "");
  const isAccident = /사고|추돌|교통|충돌|자보|S13|S33|S43|minor_4wk|4주/.test(n);
  const isNeck = /경[부추]|목|S13/.test(n);
  const isLumbar = /요[부추]|허리|S33|M54\.?5|M54\.?4/.test(n);
  const isShoulder = /어깨|견[관통]|M75|S43/.test(n);
  const isHeadache = /두통|편두통|G44|G43/.test(n);
  const isKnee = /무릎|슬관절|M17/.test(n);
  const isFollowUp = /재진|경과|회차|재방문/.test(n);

  const kcd = [];
  if (isLumbar && !isAccident) kcd.push({ code: "M54.5", name: "요통", conf: 0.92, ref: "KCD 발췌 / 근골격" });
  if (isNeck && isAccident)    kcd.push({ code: "S13.4", name: "경추의 염좌 및 긴장", conf: 0.96, ref: "KCD 발췌 / 손상편" });
  if (isLumbar && isAccident)  kcd.push({ code: "S33.5", name: "요추의 염좌 및 긴장", conf: 0.95, ref: "KCD 발췌 / 손상편" });
  if (isNeck && !isAccident)   kcd.push({ code: "M54.2", name: "경부통", conf: 0.88, ref: "KCD 발췌" });
  if (isShoulder && !isAccident) kcd.push({ code: "M75.1", name: "회전근개증후군", conf: 0.78, ref: "KCD 발췌" });
  if (isShoulder && isAccident)  kcd.push({ code: "S43.4", name: "어깨관절의 염좌 및 긴장", conf: 0.80, ref: "KCD 발췌 / 손상편" });
  if (isHeadache)              kcd.push({ code: "G44.2", name: "긴장형 두통", conf: 0.82, ref: "KCD 발췌 / 신경" });
  if (isKnee)                  kcd.push({ code: "M25.5", name: "관절통", conf: 0.60, ref: "KCD 발췌 · M17.1은 발췌 미수록 — 마스터 확인" });
  if (!kcd.length) kcd.push({ code: "M79.1", name: "근육통", conf: 0.55, ref: "KCD 발췌 / 일반 추정" });

  // 한의 병증 U코드 — structural example inside the U50–U79 block; the exact code is 예시.
  const uCode = isAccident
    ? { code: "U6x.x", name: "어혈(瘀血) 계열 병증 — 예시", conf: 0.60, ref: "예시 · 마스터(U50–U79)에서 확정" }
    : { code: "U6x.x", name: "기허(氣虛) 계열 병증 — 예시", conf: 0.55, ref: "예시 · 마스터(U50–U79)에서 확정" };

  const jabo = [];
  jabo.push(isFollowUp ? { code: "예시-02", name: "한방 재진 진찰료", conf: 0.90, ref: "행위 급여목록(예시) · 재진" }
                       : { code: "예시-01", name: "한방 초진 진찰료", conf: 0.90, ref: "행위 급여목록(예시) · 초·재진 구분" });
  jabo.push({ code: "예시-03", name: "경혈침술", conf: 0.95, ref: isAccident ? "행위 급여목록(예시) · 상병 부위 일치" : "행위 급여목록(예시)" });
  if (isAccident) {
    jabo.push({ code: "예시-10", name: "단순추나요법", conf: 0.85, ref: "행위 급여목록(예시) · 추나 횟수 한도" });
    jabo.push({ code: "예시-13", name: "약침술", conf: 0.78, ref: "행위 급여목록(예시) · 자보 급여 인정 · 상병 부위와 시술 부위 일치" });
  } else if (isKnee) {
    jabo.push({ code: "예시-04", name: "전기침술", conf: 0.80, ref: "행위 급여목록(예시)" });
    jabo.push({ code: "예시-16", name: "첩약 (1일분)", conf: 0.70, ref: "행위 급여목록(예시) · 첩약 처방일수 한도" });
  } else {
    jabo.push({ code: "예시-08", name: "건식부항", conf: 0.75, ref: "행위 급여목록(예시) · 동일부위 중복 주의" });
  }

  // 비급여 is never recommended for accident (자보) patients. Codes = data/bigeup.json 예시 items.
  const bigeup = isAccident ? [] : [{ code: "예시-01", name: "약침술 — 경혈", conf: 0.65, ref: "HIRA 비급여 예시 · 04 탭 단가표" }];

  return { kcd, uCode, jabo, bigeup };
};

export { cannedFor };
