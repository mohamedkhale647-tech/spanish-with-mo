// Group helpers shared by the notice card, the students card and the Zoom card.
// FIXED_LINKS: the two Zoom links every group gets without asking again. Fill link1/link2 once (code) or save them from the Zoom card (this browser).
// Optional per-level override: FIXED_LINKS.levels["B1.1"] = { link1, link2 }.
export const FIXED_LINKS = { link1: "", link2: "", levels: {} };
const KEY = "swm_fixed_links";
export const getFixedLinks = (level) => {
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { saved = {}; }
  const lv = (FIXED_LINKS.levels && FIXED_LINKS.levels[level]) || (saved.levels && saved.levels[level]) || {};
  return { link1: lv.link1 || saved.link1 || FIXED_LINKS.link1 || "", link2: lv.link2 || saved.link2 || FIXED_LINKS.link2 || "" };
};
export const saveFixedLinks = (link1, link2) => { try { localStorage.setItem(KEY, JSON.stringify({ link1: String(link1 || "").trim(), link2: String(link2 || "").trim() })); return true; } catch { return false; } };
const letter = (v) => { const m = String(v || "").trim().match(/([A-Za-z])\s*$/); return m ? m[1].toUpperCase() : ""; };
const lvl = (v) => String(v || "").trim().toLowerCase();
// A student is in group (gl, g) when the group letter matches AND the level matches by group label, groupLevel or level. Accepts "B", "Grupo B", "B1.1 Grupo B".
export const inGroup = (x, gl, g) => {
  if (!x || x.active === false) return false;
  const L = String(g).toUpperCase();
  const label = String(x.groupLabel || "");
  if (label) { const m = label.match(/^(.*?)\s*grupo\s*([A-Za-z])\s*$/i); if (m) return lvl(m[1]) === lvl(gl) && m[2].toUpperCase() === L; }
  const gLetter = letter(x.group);
  return gLetter === L && (lvl(x.groupLevel) === lvl(gl) || lvl(x.level) === lvl(gl));
};
