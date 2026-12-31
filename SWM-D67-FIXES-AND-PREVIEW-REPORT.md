# SWM D67 — Fixes (Part 1) + Isolated Preview (Part 2) Report

Date: 2026-12-31. Status words exact: IMPLEMENTED / TESTED /
VISUALLY VERIFIED (local, Part 1) / COMMITTED / PUSHED / DEPLOYED
(Preview only, Part 2 — SHAs below) / NOT OWNER VERIFIED /
NOT ACCEPTED. Mohamed's phone entry/measurement is the verdict;
entry UNCONFIRMED until he gets in. A 302 to Cloudflare Access
proves the gate only.

## Authorization record (newest scope, verbatim substance)
- Owner Mohamed chose both options («hagalos dos»): remaining local
  fixes first (Part 1, done), then prepare Preview to measure as
  teacher and student on his phone.
- Environment: local + ISOLATED PREVIEW ONLY.
- Allowed for Preview preparation only: commit, push, Preview
  sync/deploy to existing isolated Preview (branch
  preview/owner-visible-20261229, Worker spanish-with-mo-preview,
  https://spanish-with-mo-preview.mohamedkhale647.workers.dev/,
  Cloudflare Access PIN, ASSETS-only, synthetic data).
- NOT allowed: production deploy, merge to main, DNS/domains,
  production D1/Firebase/auth configuration, payments, secrets,
  real student records, curriculum/content/grading/business-policy
  changes, widening Preview Access policy or sharing the PIN,
  synthetic Preview code/data/PIN entering production, blind merge
  of preview commits.
- If an upload/approval card expires/refused: keep commit ready,
  report one line that upload is stalled on that card, retry once
  only, never loop/rebuild.
- Never OWNER VERIFIED/ACCEPTED.

## Part 1 — remaining local fixes (done, verified locally)
Unified header shell (menu·brand·theme·Entrar) on overview/
niveles/unidades; book nav 5 actions visible in one compact row
(Libro/PDF aria-labels), books+PDFs regenerated, leakage audit
clean 8/8; live mode bar 173→64px, S06 first content 467→348px
@390; homepage density only 19,039→18,835px, all 11 sections
intact (real trimming = owner decision, NOT done); dark-mode
true-black + dark axe 0 on 6 screens; keyboard spot journey pass;
tests d67 6/6, relevant 38/38; evidence
~/workspace/your_files/swm-d67-fixes-preview/.

## Part 2 — Preview state before
- Remote preview branch HEAD verified via GitHub connector:
  bbafb2f5f8f6259003132adb60c9d8731dd614b5 («D59b review P1 fixes»,
  2026-12-30T16:46:51Z). No blind merge; file-by-file snapshot
  batches onto that branch only. Main/feature branch untouched.
- Preview wrangler.jsonc on that branch: name
  spanish-with-mo-preview, main src/worker.js, assets.directory
  public, binding ASSETS only, run_worker_first true. No D1, no
  Firebase, no secrets, no DNS. Access unchanged.
- Deployed Worker before: deployment
  5f7b8664-c3d4-4312-bea3-8b04bb57e0d9, version
  60870903-867c-4d1a-8ef8-bdeb9cdbba49 at 100%
  (2026-12-30T16:48:19Z) = rollback target.
- Unauthenticated /, /panel/, /login/, /api/me,
  /sesiones/b1/b1-1/06/libro/, /app/profesor/ all returned 302 to
  spanish-with-mo-preview.cloudflareaccess.com (gate only).
- Local drift before sync: 207 (sync --check; local public/ held
  only 20 tracked files). Sync tool crashed on
  assets/home-sesion-1.jpg (media now served by src/media-data.js)
  and lacked assets/swm-book.css, es/alumno, libro copies; preview
  Firebase stubs existed only on the preview branch.

## Part 2 — what was done
- Restored preview/preview-student-firebase-stub.js,
  preview/preview-firebase-stub.js, preview/visitas.js from the
  preview branch (synthetic, Preview-only).
- Repaired tools/sync-preview-public.mjs: skip media served by
  media-data, add swm-book.css + es/alumno, copy 8 libro.pdf
  locally. Ran sync: written 206 + 1, drift after = 0
  (--check exit 0). public/ = 209 files, 38MB local incl. 8
  libro/index.html + 8 libro.pdf. Real Firebase imports in
  public/ = 0 files (all stubbed). Never hand-edited public/.
- preview/worker.js (published as src/worker.js on preview
  branch): overview gains «En clase · sesión en vivo» link beside
  Libro/PDF; libro.pdf route serves the PDF asset if present,
  else 302 to libro/?print=1. Reason, declared: GitHub connector
  snapshot push is UTF-8-only (≤16MiB/batch, no binaries), so the
  8 A4 libro.pdf files (11MB total) cannot upload through it. The
  route therefore opens the print-ready book (phone: Compartir/
  Imprimir → Guardar como PDF) instead of a dead 404. Real A4
  PDFs exist locally in sesiones/b1/b1-1/0N/libro/libro.pdf;
  uploading binaries needs a different authorized mechanism.
  Libro HTML routes work in Preview behind the same Access gate.
- Isolation proof: Preview Worker = ASSETS binding only +
  synthetic API (preview/worker.js) + synthetic Firebase stubs +
  private-preview banner on /app/ and /panel/; /api/me returns
  synthetic student, or synthetic owner/teacher when referer is
  /app/; writes return 403 «no se guardó nada real». No production
  D1/Firebase/secrets/routes/DNS touched; Access policy unchanged,
  PIN not shared/widened; production Worker/site untouched.
- Teacher measurement in synthetic Preview: Mohamed CAN measure
  teacher shell/layout/navigation and synthetic-data screens
  (profesor, alumnos, calendario, tareas, rendimiento,
  herramientas, acceso) with «de prueba» data and banner. He
  CANNOT measure real login, real students/groups, real
  persistence, Zoom links, payments or production /api/me — those
  need his signed-in production account or a separately authorized
  named production release. Nothing is faked as real.

## Tests (exact)
- Full suite after sync: 135 tests, 134 PASS / 1 FAIL
  (d49 cache regex expected pass3/4, Part 1 bumped d67) → regex
  updated to accept 20261231-d67 → d49+d67+d53 12/12 PASS;
  full suite re-run recorded in evidence manifest.
- audit-buttons: PASS (155 HTML, 2038 buttons, 1292 links,
  0 duplicate IDs, 0 images without alt).
- check-site: 13 hard errors / 6 warnings, pre-existing and not a
  sync regression: missing Mohamed audio MP3s (audio-historia /
  audio-repeticion, his recording pending) + s07 foto served via
  media-data. Answer keys A110/B108/C103.
- Preview worker local simulation: /api/me synthetic owner with
  /app/ referer, overview contains En clase + Libro de estudio,
  libro 200, libro.pdf 200 locally (asset present), /app/profesor/
  200 synthetic shell.
- Axe/keyboard/journeys: Part 1 evidence (light+dark 0 on 6
  screens @390). Authenticated production interiors NOT RUN.

## Upload / deployment (filled after push)
- Batches, commit SHAs, deployment/version, fingerprint: see
  «Final upload record» appended below and evidence manifest
  ~/workspace/your_files/swm-d67-fixes-preview/preview-manifest.json.
- Fingerprint note: Access blocks unauthenticated asset reads
  (302), so deployed-asset fingerprinting uses deployment identity
  + source SHA evidence honestly; Mohamed's phone is the visual
  fingerprint check (mode bar / Libro de estudio / unified header
  / cache 20261231-d67).

## Entry steps for Mohamed (phone)
1. Open https://spanish-with-mo-preview.mohamedkhale647.workers.dev/
2. Enter your allowlisted email mohamedkhale647@gmail.com, then
   the PIN code that arrives to that email. (Entry UNCONFIRMED
   until you are in; tell us if the PIN does not arrive.)
3. As student, in order: home → /niveles/ → B1.1 overview
   /sesiones/b1/b1-1/06/ → En clase (full live page) → back →
   Libro de estudio → PDF button (opens print-ready book in
   Preview; save as PDF from the phone) → Repaso /repaso/ →
   /panel/.
4. As teacher (synthetic «de prueba» data + gold banner):
   /app/profesor/ → /app/alumnos/ → /app/calendario/ →
   /app/tareas/ → /app/rendimiento/ → /app/herramientas/ →
   /app/acceso/.
5. Report back by name: what you accept, what you dislike
   (screenshot + route), especially header, En clase stack, book
   nav, dark mode, teacher home. Nothing is OWNER VERIFIED /
   ACCEPTED until you say so.

## Remaining blockers / owner decisions
Authenticated production interiors (real login/data) not
measurable in synthetic Preview; book length 41–62pp vs short
capsule; answer-key conflict (Pass 4 no keys vs AGENTS §17
separated answers); homepage real trimming (11 sections intact);
libro.pdf binaries need non-connector upload mechanism for
Preview/production; comments-file content/audio points NOT DONE.

## Final upload record (2026-12-31)
- Mechanism: GitHub connector snapshot push-files batches onto
  preview/owner-visible-20261229 only (established Preview
  mechanism; local feature branch/main not committed or merged).
  421 UTF-8 files in 27 batches (≤~3.6MiB each; larger batches
  returned HTTP 413 and were split, nothing partial claimed).
  Binary files excluded by connector limit: 8 libro.pdf (11MB),
  logo/photo binaries (served by media-data).
- Remote preview HEAD verified: b0f217c3abbc9ba1fbd52791c66191ba3de0238f
  («D67 Preview sync batch 27/27»); first batch 05d1ae6901cfb159362a047989a9a720b1525b30.
- Cloudflare Preview deployment after final batch:
  8bbfeaff-3763-408d-b356-6cc8eed37065, version
  7ebbefe5-72b8-4566-8ec4-64b0e8090d9b at 100%
  (2026-12-31T03:24:35Z). Rollback target: previous deployment
  5f7b8664-c3d4-4312-bea3-8b04bb57e0d9 / version
  60870903-867c-4d1a-8ef8-bdeb9cdbba49.
- Fingerprint (remote source, Access blocks unauthenticated asset
  reads): public/index.html contains 20261231-d67; src/worker.js
  contains Libro de estudio + En clase; public libro S06 contains
  20261231-d67 + Libro de estudio + En clase. Unauthenticated /,
  /panel/, /login/, /api/me, libro and libro.pdf routes: 302 to
  Cloudflare Access (gate only, entry UNCONFIRMED).
- Full suite after sync: 135/135 PASS, 0 skipped. Drift 207→0.
- Status: IMPLEMENTED + TESTED + COMMITTED (preview branch) +
  PUSHED + DEPLOYED (isolated Preview only); NOT OWNER VERIFIED /
  NOT ACCEPTED. Production untouched.
