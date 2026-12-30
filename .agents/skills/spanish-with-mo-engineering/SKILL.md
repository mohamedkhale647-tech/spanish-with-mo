---
name: spanish-with-mo-engineering
description: Engineering/code review for Spanish with Mo. Use before any related Spanish with Mo change; executable checks + evidence required.
---

# Engineering/code review for Spanish with Mo

Status: PROVISIONAL (only Mohamed marks APPROVED). Read AGENTS.md + docs/SKILL.md first; newest explicit Mohamed decision wins, conflicts named in report.

Canonical source root vs generated public/ (never hand-edit public/; sync drift=0). Worker gate before ASSETS.fetch; canonicalPath variants; no synthetic/referer-owner in prod; Firebase=login, D1=truth. Checks: node tools/qa.mjs worker js; npx eslint assets app src preview tools tests (0 parse errors; dupe-key/redeclare = defect row); grep secrets=0. Real API only: API failure = honest error, never false zero; mobile 390px + auth/privacy server-enforced (student own, assistant assigned groups, no teacher data to students). Stop before Firebase/D1-schema/DNS/payment/auth-weakening change, state exact impact; production deploy only after D59 gates. Evidence: eslint.json + qa last.json. Status PROVISIONAL unless Mohamed approves.

Report: checks run with counts, evidence file paths, NOT RUN/SKIPPED explicit, remaining defects. Never claim VERIFIED/ACCEPTED without Mohamed.
