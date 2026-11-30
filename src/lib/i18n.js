// Language: Spanish by default. Only the globe icon changes it (es / en / ar). Strings come from a local i18n.json (fetched once, cached in localStorage).
import { useEffect, useState } from "react";
const KEY = "swm_lang", CK = "swm_i18n_v1";
let dict = null; const subs = new Set();
const read = () => { try { return JSON.parse(localStorage.getItem(CK)); } catch { return null; } };
export const getLang = () => { try { const l = localStorage.getItem(KEY); return ["es", "en", "ar"].includes(l) ? l : "es"; } catch { return "es"; } };
function apply() { const l = getLang(); if (typeof document !== "undefined") { document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr"; } subs.forEach((f) => f()); }
export function setLang(l) { try { localStorage.setItem(KEY, l); } catch {} apply(); if (l !== "es") load(); }
async function load() {
  if (dict) return; dict = read(); if (dict) apply();
  try { const r = await fetch(import.meta.env.BASE_URL + "i18n.json"); if (r.ok) { dict = await r.json(); try { localStorage.setItem(CK, JSON.stringify(dict)); } catch {} apply(); } } catch {}
}
export function useT() {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((x) => x + 1); subs.add(f); if (getLang() !== "es") load(); apply(); return () => subs.delete(f); }, []);
  const l = getLang();
  const t = (es, vars) => { let s = l === "es" ? es : (dict?.[l]?.[es] ?? es); if (vars) for (const k in vars) s = s.replace("{" + k + "}", vars[k]); return s; };
  return { t, lang: l };
}
