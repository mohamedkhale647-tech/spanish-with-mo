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
