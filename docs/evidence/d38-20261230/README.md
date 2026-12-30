# D38 evidence — D36 baseline remaining (2026-12-30)
Status: IMPLEMENTED + TESTED local. Preview publish + version below
in final report. OWNER VERIFIED/ACCEPTED: no (Mohamed PIN/phone).
Production: untouched (D29). Preview synthetic != production D1 proof.

## Baseline verified preserved (D36/D37)
Canonical D1 class_sessions, GET /api/my-sessions + Zoom settings,
Cairo naive ends_at/conflict normalize, assistant destination guard,
teacher-shell kind=teacher, real progress (no fake 40%), role nav,
focus dark-gold, logo, lesson-only dock, D37 baked nav/no observer/
900 breakpoint/sticky Salir. Guards html.d36-scheduling +
html.d37-shell PASS in QA run.

## Fixes
Acceso D1 canonical; Rendimiento D1+legacy merge; Tareas drafts;
Alumnos assistant tabs; bell/pending; upcoming datetime;
previous-session + tasks submissions canGroup; audio dynamic staff.
Teacher cross-group conflict: owner decision, not enforced.

## Tests
QA all 205 PASS / 0 FAIL / 3 SKIPPED / 5 AVAILABLE (after sync).
check-site 0 hard / 72 links 0 broken / 6 clip warnings.
audit-buttons 284 pages 4020 buttons 1769 links, alt missing 0,
duplicate IDs 0. sync-preview-public drift=0 after write.
ESLint subset (student/qa/src/preview): 0 errors, 35 warnings legacy.
ts-fsrs prototype node --test: 1 pass.
Playwright 1.66.1 binary present, browser NOT RUN (no browser
binary in subagent env); axe NOT RUN; Lighthouse NOT INSTALLED/NOT RUN.
