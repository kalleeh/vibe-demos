/* clinic-admin — identifier scrubbing (pure functions, imports nothing).

   scrubIdentifiers(text) — RRN + phone only; used by ActivityLog so an action
   label can never carry a 번호 even if a caller pastes one in. */

const RULES = [
  { kind: "주민번호", re: /(?<!\d)\d{6}\s?-?\s?[1-4]\d{6}(?!\d)/g, to: () => "[주민번호]" },
  { kind: "연락처", re: /(?<!\d)(?:\+82[-\s]?|0)1[016789][-.\s]?\d{3,4}[-.\s]?\d{4}(?!\d)/g, to: () => "[연락처]" },
  { kind: "연락처", re: /(?<!\d)0\d{1,2}[-.\s]\d{3,4}[-.\s]\d{4}(?!\d)/g, to: () => "[연락처]" },
];

function scrubIdentifiers(input) {
  let s = String(input ?? "");
  for (const rule of RULES) s = s.replace(rule.re, rule.to());
  return s;
}

export { scrubIdentifiers };
