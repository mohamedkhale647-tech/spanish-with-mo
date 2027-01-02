// D85 · B1.1 Sesión 6 móvil 360/390 (2027-01-02, local, sin push).
// Defecto de Mohamed: el carrusel marcaba Conversación activa
// mientras la tarjeta azul decía Gramática paso 02; header con
// بالعربي a todo ancho y tema/idioma sueltos; separación irregular
// entre carrusel, barra En clase/Libro/PDF/Repaso y tarjeta.
// Causa: tres dueños del paso activo (inline de la sesión, observer
// de swm-theme.js y observer + MutationObserver dir/lang de
// swm-session-shell.js) con clases y márgenes distintos.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const text = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("un solo dueño del paso activo: carrusel, sección y tarjeta juntos", () => {
  const theme = text("assets/swm-theme.js");
  // marcarMenu mueve todas las clases + aria + sección activa.
  assert.match(theme, /classList\.toggle\('activo',j===i\)/);
  assert.match(theme, /classList\.toggle\('on',j===i\);a\.classList\.toggle\('act',j===i\)/);
  assert.match(theme, /sec\.classList\.toggle\('activa',s===i\+1\)/);
  // El envoltorio del menú de tema se mueve entero al grupo.
  assert.match(theme, /night\.closest\('\.swm-theme-menu'\)\|\|night/);
  const shell = text("assets/swm-session-shell.js");
  // Sin IntersectionObserver propio en la navegación de la sesión.
  assert.doesNotMatch(shell, /new IntersectionObserver\(function\(es\)/);
  // Anterior/Siguiente sincronizan el carrusel con las mismas clases.
  assert.match(shell, /a\.classList\.toggle\('activo',j===cur\.i\)/);
  // dir/lang solo re-renderiza si cambia de verdad y adopta el paso
  // que el scrollspy ya marcó (no el del hash).
  assert.match(shell, /if\(now===lastDirLang\)return/);
  assert.match(shell, /x\.el\.classList\.contains\('activa'\)/);
});

test("header móvil agrupado, separación 16px y paleta exacta", () => {
  const css = text("assets/swm-session-shell.css");
  assert.match(css, /#botonArabe,body\.swm-libro-final #shellArabe\{flex:1 1 120px/);
  assert.match(css, /\.swm-controles-topbar\{flex:0 0 auto;margin-inline-start:auto\}/);
  assert.match(css, /\.swm-modebar\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\);\s*gap:6px;margin:16px 0 0/);
  assert.match(css, /\.paso-seccion>\.swm-live-focus\{margin-top:16px!important\}/);
  assert.match(css, /\.swm-live-focus\{background:#0F2744;color:#FAF8F3/);
  assert.match(css, /\.swm-live-kicker\{[^}]*color:#C99A2E/);
  assert.doesNotMatch(css, /\.swm-live-focus\{background:#0E3A6E/);
});

test("caché de los archivos tocados actualizado en las 8 sesiones", () => {
  for (const slug of [
    "b11-s01-anecdotas", "b11-s02-antes-y-ahora", "b11-s03-metas-y-suenos",
    "b11-s04-harias-tu", "b11-s05-oportunidad", "b11-s06-quiero-que",
    "b11-s07-te-recomiendo-que", "b11-s08-evaluacion",
  ]) {
    const html = text(`es/clase/${slug}/index.html`);
    assert.match(html, /swm-session-shell\.css\?v=20270102-d85/, slug);
    assert.match(html, /swm-theme\.js\?v=20270102-d85/, slug);
    assert.match(html, /swm-session-shell\.js\?v=20270102-d85/, slug);
  }
});
