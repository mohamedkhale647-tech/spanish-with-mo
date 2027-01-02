---
name: spanish-with-mo-design
description: Design system/UI consistency. Use before any related Spanish with Mo change; executable checks + evidence required.
---

# Design system/UI consistency

Status: PROVISIONAL (only Mohamed marks APPROVED). Read AGENTS.md + docs/SKILL.md first; newest explicit Mohamed decision wins, conflicts named in report.

Palette chrome #0F2744/#FAF8F3/#C99A2E; session palette per AGENTS; no random hex (grep allowlist), one :root per file (D17), Mohamed original logo only (`assets/logo-mo.png`, object-contain, never globe/speech-bubble/generic substitute), SVG icons no emoji, one primary CTA, buttons >=44px. Checks: npx stylelint assets/**/*.css app/**/*.css; screenshots 390/1440 day + true-black night. Evidence stylelint.json + screenshots. PROVISIONAL.

Report: checks run with counts, evidence file paths, NOT RUN/SKIPPED explicit, remaining defects. Never claim VERIFIED/ACCEPTED without Mohamed.

## D80 button/icon standard (2027-01-02, PROVISIONAL)
- One button owner `assets/swm-design-system.css`: plain `.btn`=primary,
  panel plain `.btn`=surface (`assets/swm-reference.css` variant-excluded,
  the only allowed component context); variants navy/gold/secondary/ghost/
  success/danger(#B42318 both themes)/sm(+small alias)/lg/wide/icon-btn;
  48px, sm/icon 44px, radius 12, weight 700, contrast >=4.5 both themes.
- Never redefine shared `.btn` base/variants in any secondary sheet
  (theme/type/ia/home/contract/reference/pages/panel/teacher-shell/student/
  teacher-bi); component contexts only (layout/sizing, documented). Never
  blanket-repaint buttons in dark mode. Dark attr `data-swm-theme` only
  (`[data-theme=]` is dead: JS never sets it — D80.1 removed 170+ selectors).
- Icons Lucide inline: 24 viewBox, stroke 2 round, currentColor, 16/20/24,
  `.swm-icon-dir` RTL flip, no emoji icons, icon-only = accessible name.
- Generic classes (.sub/.chip) must exclude component variants.
- Guard: `tests/d80-design-system.test.mjs`; probe matrix 360–1440
  light/dark/RTL overflow 0 before claiming verified.
