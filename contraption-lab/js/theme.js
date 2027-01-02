export const THEMES = [
  { id:"toy",       label:"Inventor's Workshop" },
  { id:"blueprint", label:"Blueprint" },
  { id:"cartoon",   label:"Cartoon" },
  { id:"neon",      label:"Neon" },
];
// Only a theme somebody picked is remembered. (The older key "cl.theme" was written on every
// visit, picked or not, so it says nothing about what the player wants.)
const KEY = "cl.look";
export const loadTheme = () => { let id; try { id = localStorage.getItem(KEY); } catch {} return THEMES.some(t => t.id === id) ? id : THEMES[0].id; };
export const applyTheme = (id) => { document.documentElement.dataset.theme = id; };
export function pickTheme(id) { applyTheme(id); try { localStorage.setItem(KEY, id); } catch {} }
export function tokens() {
  const s = getComputedStyle(document.documentElement);
  const v = n => s.getPropertyValue(n).trim();
  return { bg:v("--bg"), ink:v("--ink"), grid:v("--grid"), partFill:v("--part-fill"),
    partStroke:v("--part-stroke"), fixedFill:v("--fixed-fill"), accent:v("--accent"), goal:v("--goal") };
}
