// Locale-aware dates with Intl (no manual slicing), so Arabic is not garbled.
const LOC = { es: "es", en: "en", ar: "ar-EG-u-nu-latn" };
export const fmtDate = (iso, lang = "es") => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return iso || "";
  const d = new Date(iso + "T12:00:00");
  return new Intl.DateTimeFormat(LOC[lang] || "es", { weekday: "short", day: "numeric", month: "long", year: "numeric" }).format(d);
};
// days: array of weekday numbers 0=Sunday..6=Saturday
export const fmtDays = (arr, lang = "es") => {
  const f = new Intl.DateTimeFormat(LOC[lang] || "es", { weekday: "short" });
  return (arr || []).map((n) => f.format(new Date(2024, 0, 7 + Number(n)))).join(lang === "ar" ? " - " : " / ");
};
export const fmtTime = (hhmm, lang = "es") => {
  if (!/^\d{1,2}:\d{2}$/.test(hhmm || "")) return hhmm || "";
  const [h, m] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat(LOC[lang] || "es", { hour: "numeric", minute: "2-digit" }).format(new Date(2024, 0, 1, h, m));
};
export const groupWhen = (g, lang) => (g.daysArr?.length ? `${fmtDays(g.daysArr, lang)} · ${fmtTime(g.time, lang)}` : g.days || "");
