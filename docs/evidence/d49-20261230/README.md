# D49 evidence — design system / platform visual identity

Status: IMPLEMENTED + TESTED locally; Preview deployment recorded in
CHANGE-LEDGER after push. VISUALLY VERIFIED: NO. OWNER VERIFIED: NO.
Production unchanged.

Implementation:
- `assets/swm-design-system.css`: one authoritative token/component layer.
- Imported by `assets/swm-type.css` and `assets/swm-theme.css`.
- `tools/sync-preview-public.mjs`: exact asset synced to `public/`.
- `docs/DESIGN_SYSTEM.md`, `docs/VISUAL-PARITY-MATRIX.md`.
- `tests/d49-design-system.test.mjs`, QA guard `html.d49-design-system`.

Conflicts named:
- Proposed palette rejected; canonical navy/cream/gold retained.
- “Build Your Future” rejected earlier; not restored.
- Session palette preserved separately; lesson content/method unchanged.
- No generated images/faces; mismatched lesson images remain D47/D48
  reviewed-allowlist work, not claimed fixed by CSS.

Browser/screenshots: NOT RUN. Chromium launch failed with Hatch WebGL
domain-policy error before any page/screenshot. Playwright/axe/Lighthouse
therefore NOT RUN; skipped is not pass.
