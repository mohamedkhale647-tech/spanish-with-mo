---
name: spanish-with-mo-qa
description: QA system execution. Use before any Spanish with Mo change; routes/interactions/browser/axe/Lighthouse evidence required.
---
# QA system

Status: PROVISIONAL (only Mohamed marks APPROVED). Read AGENTS.md + docs/QA-SYSTEM.md + docs/DEFECT-REGISTER.md first.

Commands: `node tools/qa-routes.mjs` (route/link/button inventory, exit 1 on broken internal links) · `node tools/qa.mjs all` (static suite) · `npx playwright test tests/qa-system.spec.mjs` (public routes, menu/Escape, journey back/forward/refresh, theme persistence, protected fail-closed, axe critical gate, login form; widths 320/360/375/390/430) · Lighthouse 13.9.1 pinned dev-only against local static server (report only, never invented scores).
GitHub Actions `.github/workflows/qa.yml`: static + browser + lighthouse jobs, contents:read, no secrets/student data/deploy, artifacts 14 days.
Rules: SKIPPED/BLOCKED/NOT RUN never PASS; synthetic local ≠ authenticated ≠ production; never fake users/auth to pass journeys — protected routes assert fail-closed guard only; every finding = defect row (route/repro/expected/actual/root/severity/fix/regression/evidence/status); screenshots in docs/evidence/qa-system/; skills canonical .agents, mirror .github via `node tools/sync-skills.mjs` (--check drift=0).
Report: implemented/executed/passed/failed/skipped/blocked/pushed/verified separate; ACCEPTED = Mohamed only.
