// swm-student-repair-20261230 · PREVIEW WORKER (fuente canónica).
// En la rama preview este archivo se publica como src/worker.js.
// Aislamiento: solo binding ASSETS, datos sintéticos, sin D1/Firebase/
// secretos/rutas de producción. Cloudflare Access (PIN del propietario)
// protege el hostname; esta API sintética NO es autenticación real.
const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
});
const STUDENT = {
  id: "preview-student", full_name: "Alumno de prueba", name: "Alumno de prueba",
  email: "alumno@preview.invalid", level: "B1.1", grupo: "B1.1 mañana",
  group: "B1.1 mañana", group_id: "preview-b11", status: "active",
};
const API = {
  "/api/me": () => json({
    ok: true, teacher: false, student: STUDENT,
    profile: { name: STUDENT.name, phone: "", prefs: { lang: "es", notif: "si", goal: "" } },
    access: { state: "active_b11", sessions: "b1-1", level: "B1.1" },
  }),
  "/api/my-notifications": () => json({ ok: true, unread: 0, items: [] }),
  "/api/my-activity": () => json({ ok: true, resumen: { hoy: 0, respuestas: 0, aciertos: 0, total: 0 }, por_sesion: [], errores_repetidos: [] }),
  "/api/my-tasks": () => json({ ok: true, tasks: [], submissions: [], audio_limits: { used_today: 0, daily: 5 } }),
  "/api/my-payments": () => json({ ok: true, payment: null, payments: [] }),
  "/api/community/posts": () => json({ ok: true, posts: [], comments: [] }),
  "/api/chat/rooms": () => json({ ok: true, rooms: [], disabled: true }),
  "/api/chat/messages": () => json({ ok: true, messages: [], disabled: true }),
  "/api/search": () => json({ ok: true, results: [] }),
  "/api/ai/usage": () => json({ ok: true, disabled: true, used: 0, limit: 0 }),
  "/api/settings/contact": () => json({ ok: true, whatsapp: "", email: "" }),
  "/api/auth-mode": () => json({ ok: true, mode: "student" }),
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path.startsWith("/api/")) {
      if (path === "/api/access-cookie") {
        if (request.method === "POST" || request.method === "DELETE") return json({ ok: true, preview: true });
        return json({ ok: false, error: "Método no permitido." }, 405);
      }
      if (path.startsWith("/api/my-notifications/")) {
        if (request.method === "POST" || request.method === "PATCH") return json({ ok: true, preview: true });
        return json({ ok: false, error: "Método no permitido." }, 405);
      }
      if (path.startsWith("/api/ai/")) return json({ ok: false, error: "La IA está desactivada en esta vista previa." }, 503);
      if (path.startsWith("/api/chat/")) return json({ ok: false, error: "Los mensajes están desactivados por ahora.", disabled: true }, 403);
      const handler = API[path];
      if (handler && request.method === "GET") return handler();
      if (request.method !== "GET") return json({ ok: false, error: "Vista previa: no se guarda nada." }, 403);
      return json({ ok: false, error: "No disponible en esta vista previa." }, 404);
    }
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set("x-robots-tag", "noindex, nofollow");
    headers.set("cache-control", "no-store");
    return new Response(res.body, { status: res.status, headers });
  },
};
