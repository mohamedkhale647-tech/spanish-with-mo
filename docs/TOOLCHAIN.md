# Toolchain QA — Spanish with Mo (dev-only, zero dependencies)

Goal: less credit, same quality. Read this file once; do not re-read all docs per task.
Reuse existing `tools/check-site.mjs` + `tools/audit-buttons.mjs`; new runner only orchestrates.

## Commands (Node 24, no install, no package.json, no build, no React/Vite)
- `node tools/qa.mjs all` — full static regression (~3s measured 2026-12-28): HTML, JS syntax, Worker static, responsive-static, RTL/LTR static, a11y-static, perf-static, format/external detection.
- Targeted: `node tools/qa.mjs html --files=index.html` · suites: `html|js|worker|responsive|rtl|a11y|perf|format|external`
- Rerun only failures: `node tools/qa.mjs failed`
- Structured evidence: `tools/.qa/last.json` (full) + `tools/.qa/log.jsonl` (one concise line/run, persistent). `.qa` excluded from deploy via `.assetsignore`.
- Report concisely: SUMMARY line + FAIL lines only. SKIPPED ≠ PASS. Static ≠ visual/browser/authenticated verification.

## External tools — evaluated, dev-only, pinned + owner approval before install
| Tool | Verdict |
|---|---|
| Playwright 1.66.1 | Approved dev-only; local Chromium download failed + system Chrome Hatch WebGL-blocked; GitHub App lacks workflows permission (403). Use only via approved Actions/manual upload; targeted manual runs, artifacts, no secrets. |
| ESLint + Prettier | Compatible dev/CI; not installed. Prettier `--check` JS/CSS only, never bulk-format lesson HTML. |
| html-validate | Compatible dev/CI; native html.static covers dup-id/viewport/alt/lang meanwhile. |
| axe-core | Needs browser harness (Playwright); a11y.static is interim only. |
| Lighthouse | Needs Chrome; perf.static bytes/gzip interim, no invented scores. |
| Vitest + @cloudflare/vitest-pool-workers | Compatible dev-only, deferred: adds package.json/build surface; adopt after worker.js split into testable modules + owner approval. No prod DB/fixtures/secrets. |

## Rules
- No paid services, production dependencies, secrets, real fixtures, production DB, deploy, or merge to main from QA work. Keep changes uncommitted unless owner approves.
- GitHub Actions: minimum permissions, manual/targeted runs only (minutes quota), pinned versions; never bypass permission limits — local native runner is the alternative.
- Batch related checks in one run; rerun failed suite only; do not regenerate docs/reports that exist; append evidence to tracker/log instead.
- Observed saving (no invented %): one `qa.mjs all` run replaces separate manual greps/audits across 137 HTML + 26 JS in ~2.6s with structured output; targeted run ~0.17s.

## D32 update 2026-12-30 (supersedes zero-dependency lines above)
Pinned devDependencies installed (Playwright/axe/ESLint/Prettier/Stylelint/html-validate/ts-fsrs prototype); see catalog §O + evidence toolchain-20261230. Playwright/axe INSTALLED NOT RUN (browser download failed, system Chrome WebGL-blocked, 24/24 launch failures, 0 executed). Lighthouse NOT RUN. Commands: npm run qa|lint:js|lint:css|validate:html|test:fsrs|toolchain; test:e2e needs browser. Lint scripts are report generators (exit masked) until legacy errors fixed. Note duplicate D32 IDs in defect register (product batch vs toolchain) — cite D32-toolchain.
