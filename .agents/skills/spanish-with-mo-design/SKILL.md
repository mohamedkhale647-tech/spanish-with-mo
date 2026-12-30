---
name: spanish-with-mo-design
description: Design system/UI consistency. Use before any related Spanish with Mo change; executable checks + evidence required.
---

# Design system/UI consistency

Status: PROVISIONAL (only Mohamed marks APPROVED). Read AGENTS.md + docs/SKILL.md first; newest explicit Mohamed decision wins, conflicts named in report.

Palette chrome #0F2744/#FAF8F3/#C99A2E; session palette per AGENTS; no random hex (grep allowlist), one :root per file (D17), Mohamed original logo only (`assets/logo-mo.png`, object-contain, never globe/speech-bubble/generic substitute), SVG icons no emoji, one primary CTA, buttons >=44px. Checks: npx stylelint assets/**/*.css app/**/*.css; screenshots 390/1440 day + true-black night. Evidence stylelint.json + screenshots. PROVISIONAL.

Report: checks run with counts, evidence file paths, NOT RUN/SKIPPED explicit, remaining defects. Never claim VERIFIED/ACCEPTED without Mohamed.
