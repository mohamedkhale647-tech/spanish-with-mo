# Spanish with Mo — Mobile Design Standard (2026-12-30)
Status: IMPLEMENTED locally, REQUIRES OWNER REVIEW. Not committed/pushed/deployed.
Owner file: `assets/swm-design-system.css` (single design owner; loaded directly LAST on every route; old double `@import` from swm-type/swm-theme removed). No new CSS system, no new dependency.
## Tokens (existing canonical, unchanged identity)
Navy #0F2744 · cream #FAF8F3 · gold #C99A2E · gold-dark #8A6A1F (text on light) · gold-light #E3C565 (text on navy) · session navy #0E3A6E / cream #F8F6EF. Dark: true black #000 bg, white text.
## Logo / header
Original logo only (`assets/logo-mo.png`, extracted from repo `favicon.svg` embedded PNG — the file was missing while 146 pages referenced it). Mobile: 36–40px square, object-fit contain, header min-height 60px, one row: logo at inline-start, actions at inline-end, nothing clipped. Brand text hidden ≤560px (logo + alt/aria remain). Desktop menu hidden ≤860px; mobile nav/drawer/bottom bar unchanged in behaviour.
## Buttons / touch
Primary/secondary/destructive/icon: min-height 48px (secondary/icon 44px), padding 12×20, radius 12, 15px/700, inline-flex centred, gap 8. Hero and form actions full-width on mobile. All measured buttons ≥44px tall (0 small of 449 measured).
## Type / spacing
Body 16px/1.65 Archivo; h1 32px mobile (hero 40px, 36px ≤430px) Newsreader; h2 24; h3 19. Page gutter 16px, section block 28px, card padding 20 radius 16, grid gap 16.
## Forms / login
Inputs/select/textarea min-height 48, font 16px (no iOS zoom), radius 12, full width in forms; labels block 15px/700, 14px above / 6px below. Login layout preserved (Google, email/phone, access request); no auth logic changed.
## Navigation / scrolling
`scroll-padding-top:76px` + `[id]{scroll-margin-top:76px}` so anchors land below header. No `href="#"` exists in source; `#/01-escucha` etc. are lesson hash routes (legitimate). Duplicate IDs: 0 found. Scrollable sample region made keyboard-focusable (`tabindex="0"`).
## RTL / dark / a11y
Logical properties; Arabic via site control verified dir=rtl overflow 0. Dark via existing theme (prefers-color-scheme + toggle). Focus-visible 3px outline offset 2. Reduced-motion respected. Contrast pairs must meet WCAG AA: gold-dark on light, gold-light on navy, muted text #3E5269 on cream, placeholder #54687E.
## Ownership map
Tokens/base/components/mobile: swm-design-system.css · typography legacy: swm-type.css · theme legacy: swm-theme.css · student shell: app/student.css · teacher shell: app/teacher-shell.css · lesson shell: assets/swm-session-shell.css · marketing/page: swm-pages.css/swm-ia.css/swm-contract.css. Contrast fixes were made in the owning legacy file where the failing rule lived, not by adding overrides.
