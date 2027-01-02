# Design System
- Palette only: #0F2744 navy, #FAF8F3 cream, #C99A2E gold accent. Night true black.
- One left sidebar, distinct SVG icon per section (never photo-icons/emoji), one header, one search.
- Spacing scale 8, radius 12/18, touch >=44px, contrast >=4.5:1, mobile 390px no horizontal scroll/clipping, prefers-reduced-motion.
- Sessions keep layout and audio/reading icons; Libro container <=1200px, 65/35 desktop, one column mobile.

## D49 authoritative layer (2026-12-30)
- Single owner: `assets/swm-design-system.css`, imported by swm-type + swm-theme; Preview sync exact asset.
- Semantic tokens, compact type (body 16, h1 27–38, hero 32–46, h2 21–28, h3 18–21), content 1240/reading 74ch, gutter 16–32, radius 8/12/16, icon 20/1.9, touch 44/control 48.
- Logo original only, 40px desktop/36px mobile, object-fit contain, never redrawn/stretched/circular-clipped by D49 layer.
- Buttons primary/gold/ghost/destructive/disabled/busy; forms/tables/dialog/menu/nav/mobile/dark/RTL/reduced-motion contracts.
- Alternate palette + Build Your Future REJECTED. Browser visual NOT RUN (WebGL launch policy).
- D49B textbook/flow: 74ch measure, callouts, highlight, flow/time chips, session-material action, print rules; canonical palette only.

## Phase 0 identity lock (2026-12-30)
- Logo = Mohamed's original only (`assets/logo-mo.png`), object-contain,
  never redrawn, stretched, circular-clipped, or replaced by a
  globe/speech-bubble/generic icon. A larger version must come from him.
- Palettes are surface-specific and never mixed randomly: site chrome
  #0F2744/#FAF8F3/#C99A2E; sessions #0E3A6E/#F8F6EF/#C9A227 (hover
  #1A5FA0, dark gold #8A6A1F, text #33404F). D17 layer audit still open.
- One teacher shell + one student shell, same sidebar/icons/buttons,
  current marked; mobile 390px first. Owner screenshot = regression
  criterion (defect row + executable guard), not a cosmetic note.

## Premium interactions (D79, 2027-01-01)
Tokens `--swm-ix-*` y clases `.swm-ix-*` viven en el dueño único
`assets/swm-design-system.css`; motor en `assets/swm-interactions.js`;
estándar obligatorio en `.agents/skills/swm-premium-ui-interactions/SKILL.md`.

## D80 button/icon standard (2027-01-02)
- One button owner: `assets/swm-design-system.css`. Plain `.btn` = primary
  (navy/cream light, white/navy dark); panel context plain `.btn` = surface
  (reference.css, variant-excluded). Variants: navy/primary, gold/accent,
  secondary, ghost/outline, success (#176B4D), danger (#B42318 both themes),
  sm (44px), icon-btn 44×44, disabled, aria-busy. Height 48 / sm 44, radius
  12, weight 700. theme/type/teacher-shell must NOT redefine .btn base or
  variants, and dark mode must never blanket-repaint all buttons white/black.
- Icons: Lucide geometry inline SVG, 24 viewBox, stroke 2 round caps/joins,
  currentColor, sizes 16/20/24 (`--swm-icon-sm/md/lg`), `.swm-icon-dir`
  flips in RTL. No emoji as interface icon (burger = SVG), icon-only
  controls need accessible name. Dark attribute is `data-swm-theme`
  (never `data-theme`).
- Class collisions are defects: generic `.sub`/`.chip` rules must exclude
  component variants (`.sub.ready`, interactive chips >=44px).

## D80.1 complete repair (2027-01-02, local branch, NOT merged/production)
- Single button owner enforced by real CSS-parsing tests
  (`tests/d80-design-system.test.mjs`, 15/15): no secondary sheet
  (theme/type/ia/home/contract/reference/pages/panel/teacher-shell/
  student/teacher-bi) may redefine shared `.btn` base/variants/states
  or blanket-repaint `.btn` in dark mode. Component contexts kept and
  documented: panel plain `.btn`=surface (reference, variant-excluded),
  hero/reserva/access layout, `.btn.is-locked`, session timer buttons,
  print hiding.
- Variants: primary/navy, gold, secondary, ghost/outline, success
  #176B4D, danger #B42318, sm/small 44px, lg 54px (hero/reserva CTA),
  wide, icon-btn 44×44. States: hover/active/focus-visible/disabled/
  aria-disabled/aria-busy. AA contrast ≥4.5 asserted for 11 colour
  pairs light+dark. Variant rules use plain selectors (not `:where`)
  so the theme dark blanket link rule cannot repaint them
  (white-on-gold regression caught by browser QA and fixed).
- Dead `[data-theme="dark"]` selectors removed everywhere
  (student 127, session-shell 35, pages, ia); JS sets only
  `data-swm-theme`. Dead layers `swm-v3.css`/`swm-design.css` deleted.
- Cache unified `20270102-d801` for all changed design assets
  (322 refs, 99 files; DS imported once per sheet at same version).
- Evidence: `docs/evidence/d80.1/` (before/after screenshots 390/1440
  light/dark/RTL, browser JSON 13 routes × 6 widths, axe, hashes).
  Owner acceptance pending.

## Nano Banana (2027-01-02, local, NOT merged/production)
- Logo: fondo transparente siempre (sin recuadro blanco/gris); Oscuro
  borde dorado fino 1px `#C99A2E`. La marca nunca recibe `.on`/
  `aria-current` de navegación.
- Botones: ningún estado baja opacidad; disabled/aria-disabled/
  aria-busy conservan color+contraste (cursor + borde discontinuo).
  Dorado `:active` `#B8891F` con texto marino (4.76:1). Primario
  Oscuro: hover `#EAF1F8`, active `#D7E4F2`.
- Sesiones: un solo propietario de sincronización
  `SWMSessionSync` (`assets/swm-session-shell.js`): carrusel de pasos,
  barra En clase/Libro/PDF/Repaso y tarjeta activa leen el mismo paso
  en las 8 sesiones B1.1.
- Skill canónica: `.agents/skills/nano-banana-ui-audit/SKILL.md`
  (espejo `.github/skills/`, drift=0).
