/* Flygverkstan — speldata och ekonomi (ingen 3D, inget DOM). */
export const SLOTS = ["body", "wing", "tail", "engine", "prop", "gear", "cockpit", "paint"];
export const SLOT_NAME = {
  body: "Kropp", wing: "Vingar", tail: "Stjärt", engine: "Motor",
  prop: "Propeller", gear: "Hjul", cockpit: "Cockpit", paint: "Lack"
};

// s = fart, r = räckvidd (andel av modellens grundvärde), c = komfortpoäng
export const PARTS = {
  body: [
    { name: "Trä och duk", price: 900, s: 0, r: 0, c: 0 },
    { name: "Aluminium", price: 1900, s: .06, r: .10, c: 8 },
    { name: "Kolfiber", price: 4200, s: .14, r: .25, c: 15 }
  ],
  wing: [
    { name: "Dukvinge", price: 700, s: 0, r: 0, c: 0 },
    { name: "Plåtvinge", price: 1500, s: .08, r: .12, c: 0 },
    { name: "Segelvinge", price: 3400, s: .16, r: .35, c: 0 }
  ],
  tail: [
    { name: "Rund fena", price: 350, s: 0, r: 0, c: 0 },
    { name: "Svept fena", price: 800, s: .03, r: .04, c: 0 },
    { name: "T-stjärt", price: 1700, s: .06, r: .10, c: 0 }
  ],
  engine: [
    { name: "Stjärnmotor", price: 1100, s: 0, r: 0, c: 0 },
    { name: "V12-motor", price: 2400, s: .25, r: .10, c: 5 },
    { name: "Turboprop", price: 5200, s: .50, r: .35, c: 12 },
    { name: "Jetmotor", price: 9800, s: 1.0, r: -.05, c: 10 }
  ],
  prop: [
    { name: "Träpropeller", price: 250, s: 0, r: 0, c: 0 },
    { name: "Metallpropeller", price: 600, s: .08, r: .06, c: 0 },
    { name: "Kolfiberpropeller", price: 1300, s: .15, r: .15, c: 0 },
    { name: "Turbofläkt", price: 2600, s: .20, r: 0, c: 0 }
  ],
  gear: [
    { name: "Fasta hjul", price: 350, s: 0, r: 0, c: 0 },
    { name: "Fjädrade hjul", price: 800, s: .02, r: 0, c: 10 },
    { name: "Infällbara hjul", price: 1900, s: .12, r: .08, c: 14 }
  ],
  cockpit: [
    { name: "Enkel sittbrunn", price: 300, s: 0, r: 0, c: 5 },
    { name: "Glashuv", price: 800, s: .04, r: 0, c: 25 },
    { name: "Panoramahuv", price: 1800, s: .05, r: 0, c: 45 }
  ],
  paint: [
    { name: "Matt lack", price: 150, s: 0, r: 0, c: 0 },
    { name: "Blank lack", price: 350, s: 0, r: 0, c: 3 },
    { name: "Metallic", price: 800, s: 0, r: 0, c: 6 }
  ]
};

// hex = grundfärg, a och b = kontrastfärger, trim = tunna linjer
export const COLORS = [
  { id: "red", name: "Röd", adj: "rött", hex: "#e3211c", a: "#ffc414", b: "#1487d4", trim: "#fff8e6" },
  { id: "yellow", name: "Gul", adj: "gult", hex: "#ffc60a", a: "#e3211c", b: "#0f9e8f", trim: "#fff8e6" },
  { id: "blue", name: "Blå", adj: "blått", hex: "#1268d8", a: "#ff7a12", b: "#ffd21f", trim: "#fff8e6" },
  { id: "green", name: "Grön", adj: "grönt", hex: "#16a34a", a: "#ff4f8b", b: "#ffd21f", trim: "#fff8e6" },
  { id: "white", name: "Vit", adj: "vitt", hex: "#f7f5ee", a: "#e3211c", b: "#12aec6", trim: "#1b3f8f" },
  { id: "orange", name: "Orange", adj: "orange", hex: "#ff6d0d", a: "#12a7c9", b: "#7a35c9", trim: "#fff8e6" },
  { id: "pink", name: "Rosa", adj: "rosa", hex: "#ff4796", a: "#ffd21f", b: "#12b5bd", trim: "#fff8e6" },
  { id: "teal", name: "Turkos", adj: "turkost", hex: "#0fb5b5", a: "#ff5a36", b: "#ffd21f", trim: "#fff8e6" },
  { id: "purple", name: "Lila", adj: "lila", hex: "#7d38d1", a: "#ff8a12", b: "#38d06b", trim: "#fff8e6" }
];

export const MODELS = [
  { name: "Myggan", desc: "Litet enmotorigt sportplan", mult: 1, license: 0, speed: 180, range: 400, comfort: 10 },
  { name: "Albatrossen", desc: "Tvåmotorigt resplan", mult: 2.2, license: 12000, speed: 310, range: 900, comfort: 20 },
  { name: "Stormfågeln", desc: "Snabbt direktionsplan", mult: 4.5, license: 40000, speed: 520, range: 2200, comfort: 25 }
];

export const TOOLS = [
  { name: "Handnyckel", price: 0, time: 1.5, lo: .64, hi: .82 },
  { name: "Spärrskaft", price: 2500, time: 1.25, lo: .61, hi: .84 },
  { name: "Skruvdragare", price: 8000, time: 1.0, lo: .57, hi: .86 },
  { name: "Momentdragare", price: 20000, time: .8, lo: .50, hi: .88 }
];

const CUSTOMERS = [
  "Fjällposten i Arjeplog", "Kustens flygklubb", "Bageriet Vingmuttern", "Skärgårdsflyget",
  "Loppis-Lena", "Cirkus Propello", "Renägare i Jokkmokk", "Vädertjänsten i norr",
  "Ögats fotoflyg", "Direktör Brask", "Flygskolan Första Vinden", "Ballongmuseet",
  "Farbror Sture", "Räkfiskarna på Koster", "Biodlarna i Boden", "Bröllopsfirman Ja!"
];

export const price = (model, slot, tier) => Math.round(PARTS[slot][tier].price * MODELS[model].mult / 10) * 10;
export const minCost = model => SLOTS.reduce((n, s) => n + price(model, s, 0), 0);
export const buildCost = (model, tiers) => SLOTS.reduce((n, s) => n + (tiers[s] == null ? 0 : price(model, s, tiers[s])), 0);

export function stats(model, tiers) {
  const m = MODELS[model];
  let s = 1, r = 1, c = m.comfort;
  for (const k of SLOTS) if (tiers[k] != null) { const p = PARTS[k][tiers[k]]; s += p.s; r += p.r; c += p.c; }
  return { speed: Math.round(m.speed * s), range: Math.round(m.range * r / 10) * 10, comfort: Math.min(100, c) };
}

// Vad som måste sitta på plats innan en del kan monteras.
export function needs(model, slot) {
  if (slot === "body") return [];
  if (slot === "engine") return model === 1 ? ["body", "wing"] : ["body"];
  if (slot === "prop") return ["body", "engine"];
  if (slot === "paint") return SLOTS.filter(s => s !== "paint");
  return ["body"];
}
// Jetmotorn hör ihop med turbofläkten, övriga motorer med vanliga propellrar.
export const fits = (slot, tier, engineTier) => slot !== "prop" || engineTier == null || (engineTier === 3) === (tier === 3);

export function wishMet(w, res) {
  if (w.type === "color") return res.color === w.value;
  if (w.type === "quality") return Math.round(res.quality * 100) >= w.value;
  return res[w.type] >= w.value;
}
export function wishText(w) {
  if (w.type === "color") return "Ska vara " + COLORS.find(c => c.id === w.value).adj;
  if (w.type === "speed") return `Fart minst ${w.value} km/h`;
  if (w.type === "range") return `Räckvidd minst ${kr(w.value)} km`;
  if (w.type === "comfort") return `Komfort minst ${w.value}`;
  return `Kvalitet minst ${w.value} %`;
}
export const kr = n => Math.round(n).toLocaleString("sv-SE");

const pick = a => a[Math.floor(Math.random() * a.length)];

// Varje order utgår från ett bygge spelaren har råd med, så att önskemålen alltid går att uppfylla.
export function makeOrder(model, worth, used = []) {
  const tiers = Object.fromEntries(SLOTS.map(s => [s, 0]));
  const budget = minCost(model) + (worth * .92 - minCost(model)) * (.3 + Math.random() * .7);
  for (let i = 0; i < 24; i++) {
    const s = pick(SLOTS), next = { ...tiers, [s]: tiers[s] + 1 };
    if (!PARTS[s][next[s]]) continue;
    if (s === "engine" && next.engine === 3) next.prop = 3;
    if (s === "prop" && (next.prop === 3) !== (next.engine === 3)) continue;
    if (buildCost(model, next) <= budget) Object.assign(tiers, next);
  }
  const ref = buildCost(model, tiers), st = stats(model, tiers), base = stats(model, Object.fromEntries(SLOTS.map(s => [s, 0])));
  const bonus = Math.max(100, Math.round(ref * .1 / 50) * 50);
  const wishes = [];
  const target = k => { const step = k === "comfort" ? 5 : 10; return Math.floor(st[k] * .96 / step) * step; };
  const gains = ["speed", "range", "comfort"].filter(k => target(k) > base[k]);
  if (gains.length) {
    const k = pick(gains);
    wishes.push({ type: k, value: target(k), bonus });
  }
  if (!wishes.length || Math.random() < .6) wishes.push({ type: "color", value: pick(COLORS).id, bonus });
  if (Math.random() < .45) wishes.push({ type: "quality", value: pick([80, 85, 90]), bonus });
  return { who: pick(CUSTOMERS.filter(c => !used.includes(c))), model, ref, wishes };
}
export function makeOrders(models, worth) {
  const able = models.filter(m => minCost(m) <= worth);
  const out = [];
  if (!able.length) return [{ who: "Flygklubben hjälper till", model: 0, ref: 0, wishes: [], advance: true }];
  for (let i = 0; i < 3; i++) out.push(makeOrder(i === 0 ? able[able.length - 1] : pick(able), worth, out.map(o => o.who)));
  return out;
}

export function payout(order, model, tiers, res, money) {
  const cost = buildCost(model, tiers);
  if (order.advance) {
    const pay = Math.round((Math.max(1200, minCost(0) + 300 - money) + 600 * res.quality) / 10) * 10;
    return { cost: 0, base: pay, wishes: [], total: pay };
  }
  const base = Math.round(cost * (.75 + .62 * res.quality) / 10) * 10;
  const wishes = order.wishes.map(w => ({ w, ok: wishMet(w, res) }));
  return { cost, base, wishes, total: base + wishes.reduce((n, x) => n + (x.ok ? x.w.bonus : 0), 0) };
}

/* ── Flyguppdrag ──────────────────────────────────────────────────── */
const CARGO = ["Fjällposten väntar på tre säckar brev", "En låda semlor som inte får bli gammal", "Reservdelar till en traktor", "En tuba till musikskolan", "Färska räkor på is", "Två hundra gosedjur till barnavdelningen"];
const GUESTS = ["En brudgum som är sen till bröllopet", "Ett innebandylag med för mycket packning", "En operasångare som övar hela vägen", "Direktör Brask, som vill ha fönsterplats", "En klass på utflykt"];
export function makeJobs(from, model, st, names, distKm) {
  const reach = st.range * 1.35, all = names.map((_, i) => i).filter(i => i !== from).sort((a, b) => distKm(from, a) - distKm(from, b)), near = all.filter(i => distKm(from, i) <= reach);
  const to = (near.length ? near : all.slice(0, 1)).sort(() => Math.random() - .5).slice(0, 3);
  return to.map((t, i) => { const guests = i === 0 && st.comfort >= 25, km = distKm(from, t); return { to: t, km, guests, text: pick(guests ? GUESTS : CARGO), pay: Math.round(km * (guests ? 3.4 : 2.6) * Math.pow(MODELS[model].mult, .8) / 10) * 10 }; });
}
export const LOANER = { model: 0, tiers: { body: 1, wing: 1, tail: 0, engine: 1, prop: 1, gear: 1, cockpit: 1, paint: 1 }, quality: 1, color: "yellow" };
