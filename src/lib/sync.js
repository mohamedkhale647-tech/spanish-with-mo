import { base44 } from "@/api/base44Client";
// Owner pushes his current page for one level box. Students poll it (no push channel on the free plan).
export const syncSlug = (level) => "sync-" + level;
export const routeLabel = (path) => {
  const m = path.match(/session\/b11-(\d+)/);
  if (m) return "Sesión " + m[1];
  const map = { "/dashboard": "Resumen", "/sessions": "Sesiones", "/cinema": "Cine", "/tasks": "Tareas", "/progress": "Progreso", "/calendar": "Calendario", "/s04": "Sesión 04" };
  return map[path] || "Resumen";
};
export async function pushSync(level, path, on) {
  const rows = await base44.entities.LessonConfig.filter({ session_slug: syncSlug(level) });
  const patch = { on, route: path, label: routeLabel(path), at: new Date().toISOString() };
  if (rows[0]) await base44.entities.LessonConfig.update(rows[0].id, patch);
  else await base44.entities.LessonConfig.create({ session_slug: syncSlug(level), zoom_url: "", ...patch });
}
export async function readSync(level) {
  const rows = await base44.entities.LessonConfig.filter({ session_slug: syncSlug(level) });
  return rows[0] || null;
}
