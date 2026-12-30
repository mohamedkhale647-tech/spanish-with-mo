---
name: spanish-with-mo-regression-release
description: Regression testing/release verification. Use before any related Spanish with Mo change; executable checks + evidence required.
---

# Regression testing/release verification

Status: PROVISIONAL (only Mohamed marks APPROVED). Read AGENTS.md + docs/SKILL.md + docs/DEVELOPMENT-PROTOCOL.md + docs/REGRESSION-TEST-MATRIX.md + docs/CHANGE-LEDGER.md first; update defect/lessons/matrix/ledger same batch; newest explicit Mohamed decision wins, conflicts named in report.

node tools/qa.mjs all + check-site + audit-buttons; rerun failures only; SKIPPED listed, never PASS; every fix=defect row+regression guard; Preview isolation ASSETS-only synthetic labelled, Access 302 unauth, zero prod calls; rollback recorded; IMPLEMENTED/TESTED/VERIFIED/ACCEPTED strict, ACCEPTED=Mohamed only; resolve AGENTS rule34 vs preview gate before prod release. PROVISIONAL.

Report: checks run with counts, evidence file paths, NOT RUN/SKIPPED explicit, remaining defects. Never claim VERIFIED/ACCEPTED without Mohamed.
