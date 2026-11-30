import { base44 } from "@/api/base44Client";
// Returns the Zoom link (https only) of today's slot for a level (and group when given), or "". Never logged or shown.
export async function slotZoomLink(level, group) {
  try {
    const r = await base44.entities.ClassSlot.list(); const all = Array.isArray(r) ? r : r?.items ?? [];
    const d = new Date(); const today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const gr = String(group || "").toUpperCase();
    const mine = all.filter((x) => x.level === level && (!gr || String(x.group || "").toUpperCase() === gr) && (!x.date || x.date === today));
    mine.sort((a, b) => (b.startedAt ? 1 : 0) - (a.startedAt ? 1 : 0));
    for (const x of mine) { const z = x.zoom_url1 || x.zoom_url || ""; if (/^https:\/\//i.test(z)) return z; }
  } catch { /* none */ }
  return "";
}
export const NO_LINK_MSG = "No se envió el aviso: este grupo todavía no tiene enlace de Zoom. Pon el enlace en el panel y vuelve a empezar la clase.";
