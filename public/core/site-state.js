/* core/site-state.js — estado único del sitio (Mohamed, 2026-12-27).
   createSiteStore: URL level/group → sessionStorage → initial → B1.1/all.
   Persistencia sessionStorage (swm:state:v1) + replaceState en URL.
   renderLevelCalendar reemplaza hijos limpio (idempotente, sin duplicados)
   y las mutaciones las ejecuta el host contra su cuenta real (handlers).
   swm-site-state-shape-visible-20261229: ningún valor con forma rota
   (object, "false" como texto, sesión 99, duplicados, completed mayor que
   el total o Zoom "false") se pinta como real ni abre la guarda de
   escritura; lo no confirmado se nombra y la guarda sigue cerrada. */
export const BRAND_PALETTE = Object.freeze({
  navy: "#0F2744",
  cream: "#FAF8F3",
  gold: "#C99A2E",
});
export const LEVELS = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3",
  "B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
const KEY = "swm:state:v1";
const obj = v => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v, f = "") =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, 200) : f;
/* Solo true/1/"1"/"true" confirman: "false" u object nunca abren nada. */
const bool = v => v === true || v === 1 || v === "1" ||
  (typeof v === "string" && v.trim().toLowerCase() === "true");
const cnt = v => {
  if (v === null || v === undefined || v === "" ||
      typeof v === "boolean" || typeof v === "object") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
};
const normLevel = v => {
  if (typeof v !== "string") return "";
  v = v.trim().toUpperCase();
  if (v === "B1") v = "B1.1";
  return LEVELS.includes(v) ? v : "";
};
/* groupId: string o número real; object/boolean/"[object Object]" de una
   versión rota nunca entra al estado ni a la URL como grupo fantasma. */
const normGroup = v => {
  if (typeof v === "number" && Number.isFinite(v)) v = String(v);
  if (typeof v !== "string") return "all";
  v = v.trim().slice(0, 80);
  if (!v || /[\u0000-\u001f\u007f]/.test(v) ||
      /^\[object\b/i.test(v) || /^(undefined|null|true|false)$/i.test(v))
    return "all";
  return v;
};
/* sessionsByLevel: solo niveles reales con listas de filas object; la
   copia es profunda en filas para que mutar el snapshot no toque el estado. */
const normSessions = v => {
  const out = {};
  if (!obj(v)) return out;
  for (const level of LEVELS) {
    if (!Array.isArray(v[level])) continue;
    out[level] = v[level].filter(obj).map(row => ({...row}));
  }
  return out;
};
const esc = v => String(v ?? "").replace(/[&<>"']/g,
  c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function createSiteStore(initial = {}) {
  const init = obj(initial) ? initial : {};
  const q = new URLSearchParams(location.search);
  const h = new URLSearchParams(location.hash.replace(/^#/, ""));
  let saved = {};
  try {
    const parsed = JSON.parse(sessionStorage.getItem(KEY) || "{}");
    if (obj(parsed)) saved = parsed;
  } catch (e) {}
  let state = {
    levelCode: normLevel(q.get("level")) || normLevel(h.get("level")) ||
      normLevel(saved.levelCode) || normLevel(init.levelCode) || "B1.1",
    groupId: normGroup(q.get("group") || h.get("group") ||
      saved.groupId || init.groupId),
    d1Online: false,
    authOk: false,
    busy: false,
    sessionsByLevel: normSessions(init.sessionsByLevel),
  };
  const subs = new Set();
  const getState = () => ({...state,
    sessionsByLevel: normSessions(state.sessionsByLevel)});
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
    /* Solo claves conocidas y validadas: un patch roto (texto, array,
       authOk:"false", groupId object) no rompe el render ni abre la
       guarda de escritura como si hubiera sesión y conexión. */
    const p = obj(patch) ? patch : {};
    const next = {...state};
    if ("levelCode" in p)
      next.levelCode = normLevel(p.levelCode) || state.levelCode;
    if ("groupId" in p) next.groupId = normGroup(p.groupId);
    if ("d1Online" in p) next.d1Online = bool(p.d1Online);
    if ("authOk" in p) next.authOk = bool(p.authOk);
    if ("busy" in p) next.busy = bool(p.busy);
    if ("sessionsByLevel" in p)
      next.sessionsByLevel = normSessions(p.sessionsByLevel);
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
    if (typeof fn !== "function") return () => {};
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
  if (!el || typeof el.addEventListener !== "function" ||
      !el.dataset || typeof fn !== "function") return false;
  if (typeof event !== "string" ||
      !/^[a-z][a-z0-9_-]{0,40}$/i.test(event)) return false;
  const key = "bound_" + event;
  if (el.dataset[key] === "1") return false;
  el.dataset[key] = "1";
  el.addEventListener(event, fn);
  return true;
}

/* Guarda visible: aria-disabled + is-guarded + title con motivo. */
export function applyActionGuard(el, ok, reason) {
  if (!el || typeof el.setAttribute !== "function" || !el.classList) return;
  /* Visible guard: keep the control focusable so keyboard/touch users can
     press it and hear/see the exact reason; the host handler still refuses
     the mutation when canMutate is false. "false" como texto no abre. */
  const open = bool(ok);
  el.disabled = false;
  el.setAttribute("aria-disabled", open ? "false" : "true");
  if (!open) el.setAttribute("aria-describedby", "swm-level-guard-reason");
  else el.removeAttribute("aria-describedby");
  el.classList.toggle("is-guarded", !open);
  el.title = open ? "" : txt(reason, "Acción no disponible");
}
export function guardReason(state, total) {
  const s = obj(state) ? state : {};
  if (!bool(s.authOk))
    return "Entra con tu cuenta de profesor para usar esta acción.";
  if (!bool(s.d1Online))
    return "Sin conexión con tu cuenta: revisa tu conexión y recarga la página."; // swm-plain2-visible-20261229
  if (bool(s.busy)) return "Guardando… espera un momento.";
  const level = normLevel(s.levelCode) || "Nivel sin confirmar";
  if (!cnt(total))
    return "Sin sesiones registradas para " + level + " en tu cuenta (0).";
  if (normGroup(s.groupId) === "all")
    return "Elige primero un grupo para esta acción.";
  return "";
}

/* Filas de sesión validadas: n entero 1–8, una sola vez por sesión (si
   dos copias se contradicen, manda el bloqueo: locked gana y assigned/
   visible/completed solo cuentan si todas las copias los confirman),
   título/fecha solo texto y slug solo ruta simple de sesión. */
const slugOf = v => {
  const s = txt(v);
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80 ? s : "";
};
function sessionsOf(rows) {
  if (!Array.isArray(rows)) return [];
  const byN = new Map();
  for (const r of rows) {
    if (!obj(r)) continue;
    const n = cnt(r.n);
    if (n === null || n < 1 || n > 8) continue;
    const row = {
      n,
      t: txt(r.t),
      slug: slugOf(r.slug),
      dateLabel: txt(r.dateLabel),
      assigned: bool(r.assigned),
      visible: bool(r.visible),
      locked: bool(r.locked),
      completed: bool(r.completed) ||
        txt(r.status).toLowerCase() === "done",
    };
    const old = byN.get(n);
    if (!old) { byN.set(n, row); continue; }
    old.t = old.t || row.t;
    old.slug = old.slug || row.slug;
    old.dateLabel = old.dateLabel || row.dateLabel;
    old.assigned = old.assigned && row.assigned;
    old.visible = old.visible && row.visible;
    old.locked = old.locked || row.locked;
    old.completed = old.completed && row.completed;
  }
  return [...byN.values()].sort((a, b) => a.n - b.n);
}
/* Zoom listo solo con true real o enlace https válido: "false" u object
   nunca se pinta «Parte 1 ✓». */
const zoomOn = v => {
  if (bool(v)) return true;
  const s = txt(v);
  if (!s) return false;
  try {
    const u = new URL(s);
    return u.protocol === "https:" && !u.username && !u.password &&
      !/^(localhost|127\.|0\.0\.0\.0)/i.test(u.hostname);
  } catch (e) { return false; }
};

/* KPI + Control de contenido del nivel. Reemplaza hijos limpio.
   handlers: {onBulk(action), onToggle(session, field), zoom:{parte1,parte2},
              groupLabel, completed} — mutaciones reales del host en su cuenta. */
export function renderLevelCalendar(root, state, handlers = {}) {
  if (!root || typeof root.replaceChildren !== "function" ||
      typeof root.appendChild !== "function") return;
  const s = obj(state) ? state : {};
  const h = obj(handlers) ? handlers : {};
  const level = normLevel(s.levelCode);
  const levelLabel = level || "Nivel sin confirmar";
  const sessions = sessionsOf(
    obj(s.sessionsByLevel) && level ? s.sessionsByLevel[level] : []);
  const total = sessions.length;
  const claimed = cnt(h.completed);
  const completed = Math.min(total, claimed === null
    ? sessions.filter(x => x.completed).length : claimed);
  const pct = total ? Math.round(completed / total * 1000) / 10 : 0;
  const zoom = obj(h.zoom) ? h.zoom : {};
  const zoom1 = zoomOn(zoom.parte1), zoom2 = zoomOn(zoom.parte2);
  const groupLabel = txt(h.groupLabel);
  const assigned = sessions.filter(x => x.assigned).length;
  /* Visible para el alumno = asignada + visible + sin bloquear. */
  const visibles = sessions.filter(
    x => x.assigned && x.visible && !x.locked).length;
  const reason = guardReason(s, total);
  const canMutate = !reason;
  const bulk = (action, label, cls) =>
    `<button class="btn ${cls || ""}" type="button" data-bulk="${action}">${label}</button>`;
  const cardBtn = (x, field, label, on) =>
    `<button class="ctl-btn ${on ? "on" : ""}" type="button" aria-pressed="${on ? "true" : "false"}"
      aria-label="${esc(label)} · sesión ${String(x.n).padStart(2, "0")} ${esc(x.t || "Sin título")}"
      data-toggle="${field}" data-n="${x.n}">${on ? "✓ " : ""}${label}</button>`;
  root.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "swm-level-control";
  wrap.innerHTML = `
  <section class="kpis" aria-label="Resumen del nivel ${esc(levelLabel)}">
    <div class="kpi"><div class="t"><span>SESIONES HECHAS · ${esc(levelLabel)}</span></div>
      <div class="v">${completed} de ${total}</div>
      <div class="s">según tu cuenta · ${pct}%</div>
      <div class="bar" role="progressbar" aria-label="Sesiones hechas de ${esc(levelLabel)}"
        aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${completed}"
        aria-valuetext="${completed} de ${total} sesiones hechas"><i style="width:${total ? completed / total * 100 : 0}%"></i></div></div>
    <div class="kpi"><div class="t"><span>ZOOM</span>
      <a class="btn sm" href="/app/acceso/" aria-label="Configurar enlaces de Zoom">Configurar</a></div>
      <div class="v swm-zoom-value">${zoom1 ? "Parte 1 ✓" : "Configurar"}</div>
      <div class="s">${zoom2 ? "Parte 2 ✓ lista" :
        zoom1 ? "Parte 2 pendiente" : "sin enlace guardado"}</div></div>
  </section>
  <section class="cal-card" aria-labelledby="swm-level-control-title">
    <div class="cal-month"><h2 id="swm-level-control-title">Control de contenido por grupo · ${esc(levelLabel)}${
      groupLabel ? " · " + esc(groupLabel) : ""}</h2>
      <span class="tag">${assigned} asignadas ·
      ${visibles} visibles</span></div>
    <p class="cal-sub">Tú decides qué ve cada grupo: asigna, oculta o bloquea
      cada sesión. El alumno solo ve lo asignado y visible.</p>
    ${reason ? `<p class="swm-guard-reason" id="swm-level-guard-reason" role="status">${esc(reason)}</p>` : ""}
    <div class="bulk">${bulk("assignAll", total ?
        "Asignar y abrir las " + total : "Asignar y abrir sesiones", "navy")}
      ${bulk("lockNext", "Bloquear próximas")}${bulk("unlockAll", "Desbloquear todas")}</div>
    ${total ? `<div class="control-grid">${sessions.map(x => `
      <article class="ctl-card"><h3>${String(x.n).padStart(2, "0")} · ${esc(x.t || "Sin título")}</h3>
        <div class="date">${esc(x.dateLabel || "Sin clase programada")}</div>
        <div class="ctl-actions">
          ${cardBtn(x, "assigned", "Asignada", x.assigned)}
          ${cardBtn(x, "visible", "Visible", x.visible)}
          ${cardBtn(x, "locked", x.locked ? "Bloqueada" : "Desbloqueada", !x.locked)}
          ${x.slug ? `<a class="ctl-btn swm-open-session"
            aria-label="Abrir como profesor la sesión ${String(x.n).padStart(2, "0")} ${esc(x.t || "Sin título")}"
            href="/es/clase/${esc(x.slug)}/">Abrir como profesor</a>` : ""}
          ${cardBtn(x, "until", "Solo hasta aquí", false)}
        </div></article>`).join("")}</div>`
      : `<p class="cal-sub swm-level-empty">Sin sesiones registradas para ${esc(levelLabel)}
          en tu cuenta (0). Elige B1.1 para ver las 8 sesiones reales.</p>`}
  </section>`;
  root.appendChild(wrap);
  const call = (fn, ...args) => { if (typeof fn === "function") fn(...args); };
  wrap.querySelectorAll("[data-bulk]").forEach(b => {
    applyActionGuard(b, canMutate, reason);
    bindOnce(b, "click", () => {
      if (!canMutate) { call(h.onGuard, reason); return; }
      call(h.onBulk, b.dataset.bulk);
    });
  });
  wrap.querySelectorAll("[data-toggle]").forEach(b => {
    applyActionGuard(b, canMutate, reason);
    bindOnce(b, "click", () => {
      if (!canMutate) { call(h.onGuard, reason); return; }
      const x = sessions.find(v => String(v.n) === b.dataset.n);
      if (x) call(h.onToggle, x, b.dataset.toggle);
    });
  });
  return {total, completed, canMutate, reason};
}
