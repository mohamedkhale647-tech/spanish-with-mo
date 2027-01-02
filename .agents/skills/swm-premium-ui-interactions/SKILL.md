---
name: swm-premium-ui-interactions
description: Mandatory premium interaction standard for Spanish with Mo. Read and follow before creating or modifying any lesson, session, teacher/student dashboard, catalogue, navigation, form, exercise, assessment or whiteboard UI. One central engine, accessible, RTL, reduced-motion.
---

# SWM Premium UI Interactions — permanent standard (D79, 2027-01-01)

Authority: Mohamed's latest explicit decision > `AGENTS.md` >
`docs/DEVELOPMENT-PROTOCOL.md` > `docs/SKILL.md` > this skill > domain docs.
Statuses stay exact: IMPLEMENTED ≠ TESTED ≠ VERIFIED ≠ OWNER ACCEPTED;
NOT RUN ≠ PASS. Only Mohamed marks OWNER VERIFIED / ACCEPTED.

## 1. Purpose and scope

Ten reusable interactions are permanent platform capabilities, not decorative
one-offs: 01 Toggle Squash, 02 Hold to Confirm, 03 Magnetic Button,
04 Tab Pill Glide, 05 Skeleton Handoff, 06 Button to Progress,
07 Origin-aware Menu, 08 Search Expand, 09 Velocity Tilt, 10 Liquid Heart.

This skill is MANDATORY for anyone creating or modifying: A1/A2/B1 lessons,
session pages, teacher dashboards, student dashboards, course catalogue,
navigation, forms, interactive exercises, assessment interfaces, whiteboards.
Choose interactions by actual function. Pedagogy and usability beat effects:
never force decorative motion onto reading, listening or speaking activities.

## 2. Mandatory architecture rules

- ONE engine: `assets/swm-interactions.js` (`window.SWMInteractions`).
  Never copy an interaction into a page; extend the engine once, reuse everywhere.
- ONE style owner: interaction tokens/classes live in
  `assets/swm-design-system.css` (imported via `assets/swm-theme.css` /
  `assets/swm-type.css`). No competing design system, no per-page `<style>`
  copy of interaction CSS, no Tailwind/React/CDN. Buttons follow the D80/D80.1
  standard in `.agents/skills/spanish-with-mo-design/SKILL.md` (plain `.btn`
  = primary, never redefine shared `.btn`, dark attr `data-swm-theme` only).
- Load once per page, non-blocking:
  `<script src="/assets/swm-interactions.js?v=YYYYMMDD-dNN" defer></script>`
  Bump the version query whenever the engine changes.
- Prefer declarative integration (`data-swm-*` attributes, §5); use the JS API
  only when the page owns an async result or a callback.
- Initialization is idempotent (WeakMap registry + `data-swm-ix-*` markers).
  Calling `SWMInteractions.init(root)` again must never duplicate listeners,
  pills, clear buttons or progress bars. Late-rendered controls are enhanced
  by the engine's MutationObserver (microtask; a delayed throttle in front
  of hold-to-confirm is a safety defect); do not add a second observer per
  page. `init(root)` also enhances `root` itself when it matches.
- Graceful absence: missing optional elements = no-op, never a JS error.
- Cleanup: every initializer returns a destroy function;
  `SWMInteractions.destroyAll(root)` removes listeners/injected nodes.
- No new runtime dependency without Mohamed's explicit approval (OSS gate,
  §16). Native CSS/JS first.
- Preserve fundamentals and permissions: interactions never remove Zoom,
  Expresiones, Vídeos, word material, panels, calendar or login; never
  duplicate controls (one theme toggle, one search, one Salir); one page =
  one function; routes and server role gates are untouched by UI motion.

## 3. Existing SWM design tokens (do not invent new ones)

Site chrome: navy `#0F2744`, cream `#FAF8F3`, gold `#C99A2E`, gold text/focus
on light `#8A6A1F` (`#C99A2E` fails text contrast on cream/white).
Sessions: navy `#0E3A6E`, hover `#1A5FA0`, cream `#F8F6EF`, gold `#C9A227`,
dark gold `#8A6A1F`, text `#33404F`. Night is truly black. Type: Newsreader/
Archivo (Latin), Tajawal/IBM Plex Sans Arabic (Arabic), body ~16px.
Touch ≥44px, contrast ≥4.5:1, visible focus, 390px no horizontal overflow.

Interaction tokens (in `swm-design-system.css` `:root`, reuse, don't fork):
`--swm-ix-duration-fast:120ms`, `--swm-ix-duration:220ms`,
`--swm-ix-duration-slow:380ms`, `--swm-ix-ease:cubic-bezier(.22,1,.36,1)`,
`--swm-ix-ease-press:cubic-bezier(.34,1.56,.64,1)`,
`--swm-ix-press-scale:.94`, `--swm-ix-hover-shift:5px`,
`--swm-ix-tilt-max:4deg`, `--swm-ix-progress`, `--swm-ix-menu-duration:200ms`,
`--swm-ix-skeleton`, `--swm-ix-skeleton-shine`.

## 4. The ten interactions — specification

### 01 Toggle Squash
Press compression (scale `--swm-ix-press-scale`), smooth spring release,
clear active state (gold inset ring from `aria-pressed`/`aria-checked`/
`aria-expanded`), keyboard (Space/Enter press feedback), touch, reduced
motion = no scale. Apply: theme toggle, settings toggles, student/teacher
switches. NEVER changes the underlying setting behavior or semantics.
Auto: `#swm-theme-btn`, `.swm-theme-btn`, `[role="switch"]`, `[data-swm-toggle]`.
API: `SWMInteractions.toggleSquash(el)`.

### 02 Hold to Confirm
Visible progress fill, configurable duration (default 1200ms, min 400ms),
pointer + keyboard (hold Space/Enter), cancels on early release,
pointer-leave, pointer-cancel and Escape, polite aria announcement
("Mantén pulsado para confirmar…" / "Confirmación cancelada." / "Confirmado."),
double-execution guard, plain click never reaches the real handler.
Visible affordance is mandatory: the engine sets `title="Mantén pulsado
para confirmar"` when absent, plus the sr-only `aria-describedby` hint.
Motor-accessibility alternative: hold must never be the ONLY path for a
user who cannot sustain a press — the existing `confirm()`/server gate
after the hold stays, and any future hold-only action needs an equivalent
non-hold confirmation path approved by Mohamed. Dynamically rendered hold
buttons must be enhanced before the user can click them (engine enhances
in a microtask; never add a throttle delay in front of a safety guard).
Apply ONLY to genuinely sensitive existing admin actions (e.g. delete a
submission). SECURITY BOUNDARY: this is a UI confirmation layer, NOT
authentication or authorization; server-side role checks stay mandatory.
Never invent a new admin action just to use it.
HTML: `<button data-swm-hold="1200">Eliminar entrega</button>` (existing
click handler + existing `confirm()`/server gate still run after the hold).
API: `SWMInteractions.holdToConfirm(el,{duration,onConfirm})`.

### 03 Magnetic Button
Subtle attraction toward pointer, configurable max displacement (default
5px, cap 10px), smooth return, desktop fine-pointer only, automatically off
on touch and reduced motion. Transform only: click coordinates and keyboard
use are never affected. Apply selectively to primary actions (hero CTA),
never to every button, never inside forms/tables.
HTML: `<a class="btn" data-swm-magnetic="5" href="#reserva">Empezar ahora</a>`.
API: `SWMInteractions.magnetic(el,{max})`.

### 04 Tab Pill Glide
Animated active indicator with dynamic size/position (offset geometry, so
RTL works), keyboard arrows/Home/End (RTL-aware direction), correct active
state owned by the page (`aria-selected`/`.on`/`aria-current`), real
navigation preserved (links stay links). Apply to existing tab groups only:
course-level, teacher, student-library, mobile views. Never invent a second
navigation system or duplicate tab bars.
Auto: `[role="tablist"]`, `.tabs`, `[data-swm-tabs]` (needs ≥2 tabs; empty
containers are skipped until the page renders real tabs).
API: `SWMInteractions.tabPill(container)` → `{destroy, refresh}`.

### 05 Skeleton Handoff
Content-shaped placeholders (rows of lines), smooth fade handoff to real
content, honest error state with Retry, empty state, `aria-busy` on the
container + polite announcement, skeleton itself `aria-hidden`. Apply to
student lists, teacher dashboard, progress, catalogue, async content.
NEVER fabricate student data, never fake success, never spin forever: the
auto mode hands off to an honest error + retry after 8s if the page never
renders (auth/API failure).
HTML: `<section id="view" data-swm-skeleton="3"></section>` (auto only while
empty; hands off on first real child).
API: `const sk=SWMInteractions.skeleton(el,{rows}); sk.show();`
`sk.done(contentOrNode)` / `sk.empty(text)` / `sk.error(text,onRetry)`.

### 06 Button to Progress
Idle → loading (spinner + `aria-busy` + disabled) → success → idle, or
error → idle, driven by the REAL async result. Progress only where
meaningful. Apply: save operations, lesson activities, submission and
completion controls. NEVER auto-validate open answers; assessment model is
unchanged; a success state without a confirmed server result is a defect.
HTML: `<button data-swm-progress>Guardar</button>` reflects the page's own
`aria-busy` flow (page keeps owning success/error text).
API: `SWMInteractions.buttonProgress(btn).run(()=>save(),{loading:'Guardando…',success:'Guardado ✓',error:'No se guardó. Reintenta'})`
— rejects on failure, refuses re-entry while loading.

### 07 Origin-aware Menu
Enhances EXISTING menus: animation origin from the trigger, viewport
collision (flips above near the bottom edge), RTL origin, Escape dismissal
with focus return, outside-click dismissal, ArrowUp/Down item navigation,
touch. The page keeps owning toggling and permissions; the engine never
grants access or duplicates the menu. Auto: `[aria-haspopup][aria-controls]`.
API: `SWMInteractions.menu(trigger,panel)`.

### 08 Search Expand
Enhances the EXISTING global/local search: expansion + gold focus ring from
the trigger, focus stays in the input, Escape clears then blurs, clear
button (44px, labelled "Borrar búsqueda") appears only with text, mobile
full-width when expanded, RTL-safe logical properties. Reuse the existing
search logic; NEVER add a second competing search.
Auto: `[data-global-search]`, `input#q` search inputs. Local `#q` filters
stay local; global search stays global (D30 rule).
API: `SWMInteractions.searchExpand(input)`.

### 09 Velocity Tilt
Subtle pointer tilt (cap 6deg, default 4deg), velocity-damped (fast pointer
= less tilt), rAF-smoothed reset, desktop fine-pointer only, off on touch
and reduced motion. Apply ONLY to decorative previews: catalogue/course/
session cards. NEVER on lesson reading areas, forms, tables, assessment
controls, whiteboards or important navigation.
HTML: `<article class="scard" data-swm-tilt="4">…</article>`.
API: `SWMInteractions.tilt(el,{max})`.

### 10 Liquid Heart
Fluid heart-fill (clip-path wave rise), press pop, active/inactive via
`aria-pressed`, keyboard (native button), reduced-motion = instant fill.
Integrate ONLY with an existing favorite/reaction control. Do NOT create a
new social system, database table, backend endpoint or student-data
collection without separate authorization from Mohamed. Until a real
favorite exists: engine + tests only, integration = not applicable.
HTML: `<button data-swm-heart aria-pressed="false" aria-label="Favorito"></button>`.
API: `SWMInteractions.liquidHeart(el,{onToggle:(on,el)=>{/* caller's state */}})`.

## 5. Correct integration patterns (HTML first)

```html
<!-- page load (once, defer, versioned) -->
<script src="/assets/swm-interactions.js?v=20270101-d79" defer></script>

<button data-swm-toggle aria-pressed="false">…</button>          <!-- 01 -->
<button data-swm-hold="1200" class="btn danger">Eliminar</button> <!-- 02 -->
<a class="btn" data-swm-magnetic="5" href="#reserva">Empezar</a>  <!-- 03 -->
<nav role="tablist" aria-label="Vistas">                          <!-- 04 -->
  <button role="tab" aria-selected="true">Overview</button>
  <button role="tab" aria-selected="false">Sessions</button>
</nav>
<section id="view" data-swm-skeleton="3" aria-live="polite"></section> <!-- 05 -->
<button data-swm-progress>Guardar</button>                        <!-- 06 -->
<button aria-haspopup="menu" aria-expanded="false"
        aria-controls="actionsMenu">Acciones</button>             <!-- 07 -->
<div class="swm-gsearch"><input data-global-search type="text"
     aria-label="Buscar en todo el panel"></div>                   <!-- 08 -->
<article class="scard" data-swm-tilt="4">…</article>              <!-- 09 -->
<button data-swm-heart aria-pressed="false" aria-label="Favorito"></button> <!-- 10 -->
```

Vanilla JS API pattern (async honesty):

```js
const bp = window.SWMInteractions.buttonProgress(saveBtn);
saveBtn.addEventListener('click', () => {
  bp.run(() => api.save(payload), { success: 'Guardado ✓' })
    .catch(() => { /* page shows its own honest error; nothing fake-saved */ });
});
```

CSS pattern: use tokens, transform/opacity only, logical properties
(`inset-inline-*`, `margin-inline-*`) so RTL mirrors for free:

```css
.my-control{transition:transform var(--swm-ix-duration) var(--swm-ix-ease)}
@media (prefers-reduced-motion:reduce){.my-control{transition:none}}
```

## 6. RTL requirements
Arabic UI = `dir="rtl"`; use logical CSS properties, never physical
left/right for interaction chrome. Tab arrows invert in RTL (engine handles).
Hold progress fills from inline-start. Menu origin mirrors. Search clear
button sits at inline-end. No Arabic in ES/EN versions; Arabic only when AR
is chosen; inside a session Arabic stays behind «بالعربي» with no full RTL flip.

## 7. Mobile requirements
390px first: no horizontal overflow, no clipped controls, touch ≥44px with
≥8px gaps, drawer closed = inert, bottom bars never cover content.
Magnetic/tilt are desktop-only by design (touch = off). Search expands
full-width on small screens. Verify at 390px and desktop, light and dark.

## 8. Accessibility requirements
Visible focus (3px `--swm-focus` outline), contrast ≥4.5:1, real
buttons/links with accessible names, `aria-pressed`/`aria-selected`/
`aria-expanded`/`aria-busy` always truthful, live-region announcements for
hold/skeleton/progress outcomes, Escape closes menus/search, focus returns
to the trigger, keyboard path for every pointer interaction, icons
`aria-hidden` with the control carrying the name. Automated axe scans do not
replace manual keyboard checks.

## 9. Reduced-motion rules
`prefers-reduced-motion: reduce` removes travel/scale/tilt/shimmer/pop;
state changes remain instant and legible. CSS transitions are gated in the
design owner; JS effects check `SWMInteractions.reducedMotion()`. Never rely
on a library to do this for you.

## 10. Performance requirements
Transform/opacity only (no layout animation, no CLS), rAF-throttled pointer
handlers, passive where possible, observers owned by the engine only (one
boot observer + small per-control state observers; never a second observer
per page), no blocking render (`defer`), measure added bytes and report
them. Engine at D79 audit repair: ~32KB uncompressed JS (~9.2KB gzip) +
~7KB CSS in the design owner; keep growth justified per interaction.
Re-render rule: pages that re-render tab lists/search/hold buttons via
`innerHTML` must keep working — the engine repairs its pill, never
duplicates a page-owned clear button, and re-enhances new controls.

## 11. Security boundaries
Hold-to-confirm and menu/search enhancements are UI only. Authentication,
roles, group isolation, payment/sensitive-data rules and lesson gating are
server-enforced (Worker + D1; Firebase login only) and must not be weakened,
bypassed or "mirrored" in client code. Teacher data never reaches student
screens; a student never sees other students. No student data in tests,
fixtures or screenshots (synthetic only). No secrets in client code.

## 12. Testing requirements
Every interaction change ships with: node regression guards
(`tests/d79-premium-interactions.test.mjs` pattern) + Playwright coverage
(`tests/interactions.spec.mjs` pattern) across 390px, desktop, Arabic RTL,
Spanish LTR, light, dark, keyboard-only, touch, reduced-motion, slow/failed
API (mocked, synthetic). Verify: no overflow, no animation layout shift, no
broken routes, no duplicate listeners (init twice = one pill/one clear
button), no JS errors, no false success, no unauthorized action, axe clean
on touched surfaces, `node tools/check-site.mjs`,
`node tools/audit-buttons.mjs`, `node tools/sync-skills.mjs --check`
(drift=0). Pre-existing failures are reported separately against base.
Authenticated interiors that cannot be entered = NOT RUN, named, never
claimed verified. Before/after screenshots at 390px + desktop.

## 13. Common implementation mistakes
- Copying interaction code/CSS into a page instead of extending the engine.
- Adding a second search/theme/menu/tab system next to the existing one.
- Skeleton that spins forever, or placeholder rows that look like real
  student data; success state before the server confirms.
- Hold-to-confirm treated as authorization, or applied to harmless actions.
- Magnetic/tilt on touch, forms, tables, reading or assessment surfaces.
- Physical left/right CSS breaking RTL; arrows not inverted in RTL tabs.
- Animating width/height/top (layout shift) instead of transform/opacity.
- Duplicate listeners from re-init; injected nodes duplicated on re-render.
- Reduced motion ignored in JS (WAAPI/rAF bypass CSS media queries).
- Claiming VERIFIED/ACCEPTED from code existence or local screenshots.

## 14. Reusable implementation checklist
- [ ] Read AGENTS.md, protocol, docs/SKILL.md, this skill, defect register.
- [ ] Identified the existing control; enhancing it, not duplicating it.
- [ ] Declarative `data-swm-*` first; API only for async/callback ownership.
- [ ] Keyboard + touch + RTL + reduced-motion behavior defined and tested.
- [ ] Loading/empty/error/success states honest; no fabricated data.
- [ ] 390px + desktop, light + dark, no overflow, focus visible, ≥44px.
- [ ] Engine/CSS tokens reused; version query bumped if engine changed.
- [ ] Node + Playwright tests added/updated; sync `--check` drift=0.
- [ ] Ledger/matrix updated same batch; statuses exact; screenshots shown.

## 15. Acceptance criteria
An interaction is done only when: it works on the real surface (not an
isolated demo), keyboard/touch/RTL/reduced-motion paths pass, no regression
in routes/permissions/data honesty, tests above are green (pre-existing
failures separated), and Mohamed has measured it on his phone/account.
Until then: IMPLEMENTED/TESTED at most, never OWNER ACCEPTED.

## 16. Open-source reference register
Full evaluation with licenses lives in `docs/RECURSOS-GITHUB.md`
(§Premium interactions, 2027-01-01). Summary: native platform first
(WAAPI/CSS/Popover/View Transitions/`:has()`/`prefers-reduced-motion`);
Lucide inline SVG only (ISC, no JS package); AutoAnimate (MIT) consulted,
not installed; Floating UI (MIT) consulted, not adopted; Motion (MIT core)
rejected (duplicates WAAPI, paid Motion+ boundary); Playwright
(Apache-2.0) and axe-core (MPL-2.0) dev-only, already present. No library
is "approved/installed" because it was researched; any production
dependency needs Mohamed's explicit approval first.

## 17. Instructions for future lesson/session authors (A1/A2/B1)
Every future session inherits: the central engine, design tokens, correct
button behavior, accessible navigation, loading/error states, reduced
motion and RTL. Session structure stays Sesión 6 floor: 7 independent
section pages (01 Escucha … 07 Cierre), Anterior/Siguiente, Arabic behind
«بالعربي», teacher guidance never on student screen. In sessions use:
squash on toggles/chips, tab pill on step navigation, button-to-progress on
real submission/completion only, skeleton on genuinely async lists, menu/
search enhancements where those controls already exist. Do NOT put tilt or
magnetic effects on reading/listening/speaking/assessment surfaces, do not
auto-validate open answers, do not invent favorites/social features.
Every new interactive element declares: purpose, state transitions,
keyboard behavior, touch behavior, error behavior, acceptance criteria —
in the session report, before it ships.

## 18. Skill synchronization
Canonical copy: `.agents/skills/swm-premium-ui-interactions/SKILL.md`.
Generated mirror: `.github/skills/swm-premium-ui-interactions/SKILL.md` via
`node tools/sync-skills.mjs` — never hand-edit the mirror.
`node tools/sync-skills.mjs --check` must report drift=0; a missing or
outdated mirror fails the check (exit 1). Update this skill in the same
batch as any engine/token change.
