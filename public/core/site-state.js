/* core/site-state.js — estado único del sitio (Mohamed, 2026-12-27).
   createSiteStore: URL level/group → sessionStorage → initial → B1.1/all.
   Persistencia sessionStorage (swm:state:v1) + replaceState en URL.
   renderLevelCalendar reemplaza hijos limpio (idempotente, sin duplicados)
   y las mutaciones las ejecuta el host contra D1 real (handlers). */
export const BRAND_PALETTE = Object.freeze({
  navy: "#0F2744",
  cream: "#FAF8F3",
  gold: "#C99A2E",
});
export const LEVELS = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3",
  "B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
const KEY = "swm:state:v1";
const normLevel = v => {
  v = String(v || "").trim().toUpperCase();
  if (v === "B1") v = "B1.1";
  return LEVELS.includes(v) ? v : "";
};
const esc = v => String(v ?? "").replace(/[&<>"']/g,
  c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function createSiteStore(initial = {}) {
  const q = new URLSearchParams(location.search);
  const h = new URLSearchParams(location.hash.replace(/^#/, ""));
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  let state = {
    levelCode: normLevel(q.get("level") || h.get("level")) ||
      normLevel(saved.levelCode) || normLevel(initial.levelCode) || "B1.1",
    groupId: String(q.get("group") || h.get("group") ||
      saved.groupId || initial.groupId || "all"),
    d1Online: false,
    authOk: false,
    busy: false,
    sessionsByLevel: initial.sessionsByLevel || {},
  };
  const subs = new Set();
  const getState = () => ({...state,
    sessionsByLevel: {...state.sessionsByLevel}});
  function persist() {
    try { sessionStorage.setItem(KEY, JSON.stringify(
      {levelCode: state.levelCode, groupId: state.groupId})); } catch (e) {}
    try {
      const u = new URL(location.href);
      u.searchParams.set("level", state.levelCode);
      u.searchParams.set("group", state.groupId);
      history.replaceState({swmState: getState()}, "",
        u.pathname + u.search + u.hash);
    } catch (e) {}
  }
  function setState(patch = {}) {
    const next = {...state, ...patch};
    next.levelCode = normLevel(next.levelCode) || state.levelCode;
    next.groupId = String(next.groupId || "all");
    const changed = ["levelCode","groupId","d1Online","authOk","busy"]
      .some(k => next[k] !== state[k]) ||
      next.sessionsByLevel !== state.sessionsByLevel;
    state = next;
    if (!changed) return getState();
    persist();
    const snap = getState();
    subs.forEach(fn => { try { fn(snap); } catch (e) {} });
    return snap;
  }
  function subscribe(fn) {
    subs.add(fn);
    return () => subs.delete(fn);
  }
  const onNav = () => {
    const u = new URLSearchParams(location.search);
    setState({levelCode: normLevel(u.get("level")) || state.levelCode,
      groupId: u.get("group") || "all"});
  };
  window.addEventListener("popstate", onNav);
  return {getState, setState, subscribe};
}

/* Un solo listener por elemento+evento: dataset.bound_<evento>="1". */
export function bindOnce(el, event, fn) {
  if (!el) return false;
  const key = "bound_" + event;
  if (el.dataset[key] === "1") return false;
  el.dataset[key] = "1";
  el.addEventListener(event, fn);
  return true;
}

/* Guarda visible: disabled + aria-disabled + is-guarded + title con motivo. */
export function applyActionGuard(el, ok, reason) {
  if (!el) return;
  el.disabled = !ok;
  el.setAttribute("aria-disabled", ok ? "false" : "true");
  el.classList.toggle("is-guarded", !ok);
  el.title = ok ? "" : (reason || "Acción no disponible");
}
export function guardReason(state, total) {
  if (!state.authOk) return "Entra con tu cuenta de profesor para usar esta acción.";
  if (!state.d1Online) return "D1 sin conexión: pulsa «Reconectar / Verificar sesión».";
  if (state.busy) return "Guardando en D1… espera un momento.";
  if (!total) return "Sin sesiones registradas para " + state.levelCode + " en D1 (0).";
  if (!state.groupId || state.groupId === "all")
    return "Elige primero un grupo para esta acción.";
  return "";
}

/* KPI + Control de contenido del nivel. Reemplaza hijos limpio.
   handlers: {onBulk(action), onToggle(session, field), zoom:{parte1,parte2},
              groupLabel, completed} — mutaciones reales del host en D1. */
export function renderLevelCalendar(root, state, handlers = {}) {
  if (!root) return;
  const sessions = (state.sessionsByLevel &&
    state.sessionsByLevel[state.levelCode]) || [];
  const total = sessions.length;
  const completed = typeof handlers.completed === "number"
    ? handlers.completed
    : sessions.filter(s => s.completed || s.status === "done").length;
  const pct = total ? Math.round(completed / total * 1000) / 10 : 0;
  const zoom = handlers.zoom || {};
  const reason = guardReason(state, total);
  const canMutate = !reason;
  const bulk = (action, label, cls) =>
    `<button class="btn ${cls || ""}" type="button" data-bulk="${action}">${label}</button>`;
  const cardBtn = (s, field, label, on) =>
    `<button class="ctl-btn ${on ? "on" : ""}" type="button"
      data-toggle="${field}" data-n="${s.n}">${on ? "✓ " : ""}${label}</button>`;
  root.replaceChildren();
  const wrap = document.createElement("div");
  wrap.innerHTML = `
  <section class="kpis" aria-live="polite">
    <div class="kpi"><div class="t"><span>SESIONES HECHAS · ${esc(state.levelCode)}</span></div>
      <div class="v">${completed} de ${total}</div>
      <div class="s">según D1 · ${pct}%</div>
      <div class="bar"><i style="width:${total ? completed / total * 100 : 0}%"></i></div></div>
    <div class="kpi"><div class="t"><span>ZOOM</span>
      <a class="btn sm" href="/app/acceso/">Configurar</a></div>
      <div class="v" style="font-size:24px">${zoom.parte1 ? "Parte 1 ✓" : "Configurar"}</div>
      <div class="s">${zoom.parte2 ? "Parte 2 ✓ lista" :
        zoom.parte1 ? "Parte 2 pendiente" : "sin enlace guardado"}</div></div>
  </section>
  <section class="cal-card" aria-label="Control de contenido por grupo">
    <div class="cal-month"><h2>Control de contenido por grupo · ${esc(state.levelCode)}${
      handlers.groupLabel ? " · " + esc(handlers.groupLabel) : ""}</h2>
      <span class="tag">${sessions.filter(s => s.assigned).length} asignadas ·
      ${sessions.filter(s => s.visible && !s.locked).length} visibles${
      reason ? " · " + esc(reason) : ""}</span></div>
    <p class="cal-sub">Tú decides qué ve cada grupo: asigna, oculta o bloquea
      cada sesión. El alumno solo ve lo asignado y visible.</p>
    <div class="bulk">${bulk("assignAll", "Asignar y abrir las " + (total || 8), "navy")}
      ${bulk("lockNext", "Bloquear próximas")}${bulk("unlockAll", "Desbloquear todas")}</div>
    ${total ? `<div class="control-grid">${sessions.map(s => `
      <article class="ctl-card"><h3>${String(s.n).padStart(2, "0")} · ${esc(s.t)}</h3>
        <div class="date">${esc(s.dateLabel || "Sin clase programada")}</div>
        <div class="ctl-actions">
          ${cardBtn(s, "assigned", "Asignada", !!s.assigned)}
          ${cardBtn(s, "visible", "Visible", !!s.visible)}
          ${cardBtn(s, "locked", s.locked ? "Bloqueada" : "Desbloqueada", !s.locked)}
          ${s.slug ? `<a class="ctl-btn" style="text-align:center;text-decoration:none"
            href="/es/clase/${esc(s.slug)}/">Abrir como profesor</a>` : ""}
          ${cardBtn(s, "until", "Solo hasta aquí", false)}
        </div></article>`).join("")}</div>`
      : `<p class="cal-sub">Sin sesiones registradas para ${esc(state.levelCode)}
          en D1 (0). Elige B1.1 para ver las 8 sesiones reales.</p>`}
  </section>`;
  root.appendChild(wrap);
  wrap.querySelectorAll("[data-bulk]").forEach(b => {
    applyActionGuard(b, canMutate, reason);
    bindOnce(b, "click", () => {
      if (!canMutate) { handlers.onGuard?.(reason); return; }
      handlers.onBulk?.(b.dataset.bulk);
    });
  });
  wrap.querySelectorAll("[data-toggle]").forEach(b => {
    applyActionGuard(b, canMutate, reason);
    bindOnce(b, "click", () => {
      if (!canMutate) { handlers.onGuard?.(reason); return; }
      const s = sessions.find(v => String(v.n) === b.dataset.n);
      if (s) handlers.onToggle?.(s, b.dataset.toggle);
    });
  });
  return {total, completed, canMutate, reason};
}
