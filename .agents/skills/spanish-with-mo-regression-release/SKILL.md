---
name: spanish-with-mo-regression-release
description: Regression testing/release verification. Use before any related Spanish with Mo change; executable checks + evidence required.
---

# Regression testing/release verification

Status: PROVISIONAL (only Mohamed marks APPROVED). Read AGENTS.md + docs/SKILL.md + docs/DEVELOPMENT-PROTOCOL.md + docs/REGRESSION-TEST-MATRIX.md + docs/CHANGE-LEDGER.md first; update defect/lessons/matrix/ledger same batch; newest explicit Mohamed decision wins, conflicts named in report.

node tools/qa.mjs all + check-site + audit-buttons; rerun failures only; SKIPPED listed, never PASS; every fix=defect row+regression guard; Preview isolation ASSETS-only synthetic labelled, Access 302 unauth, zero prod calls; rollback recorded; IMPLEMENTED/TESTED/VERIFIED/ACCEPTED strict, ACCEPTED=Mohamed only; AGENTS rule34 direct-publish is SUPERSEDED; production deploy authorized only after gates per D59 (regression+QA, diff, rollback, served version), data/DNS/payments/auth-weakening/schema/Firebase/secrets need separate approval; owner screenshot = regression criterion with executable guard. Preview branch names must stay short: the branch-derived workers.dev hostname label must be ≤63 chars or DNS is invalid (D80 r2 lesson, 2027-01-02); a long descriptive branch needs a short Preview alias branch + Mohamed approval before push. PROVISIONAL.

Report: checks run with counts, evidence file paths, NOT RUN/SKIPPED explicit, remaining defects. Never claim VERIFIED/ACCEPTED without Mohamed.
