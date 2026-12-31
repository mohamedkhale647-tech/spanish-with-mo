# Pass 3 — Learning Experience Gap Analysis (2026-12-30, local only)

Branch `feature/mobile-redesign-local`, HEAD `0eb5cda`, Pass 1+2 preserved.
Owner verdict carried in: external appearance ~60% satisfactory, internal
learning experience NOT satisfactory. Nothing committed/pushed/deployed/
Preview-synced. Statuses: IMPLEMENTED / TESTED / VISUALLY VERIFIED (local
render) / NOT TESTED / BLOCKED / REQUIRES OWNER REVIEW / ACCEPTED (only
Mohamed). Nothing below is ACCEPTED.

## Research originals found / missing (Phase 1)
FOUND: `~/workspace/user/files/SWM-RESEARCH-TO-IMPLEMENTATION-MASTER-SPEC_1___1.md`
(582 lines, read in full). Repo equivalents: `docs/REVISION-METODOS-LIBROS.md`,
`docs/ORGANIZACION-REFERENCIA-SESIONES.md`, `docs/REQUIREMENTS-REGISTRY.md`.
MISSING from the whole workspace (verified by find): `SWM-PEDAGOGICAL-RESEARCH-FINAL.md`,
`SWM-APPROVED-SOURCE-LIBRARY`, `SWM-PEDAGOGICAL-RESEARCH-ADDENDUM-BATCH3.md`,
`SWM-PLATFORM-COMPARISON.md`, `SWM-UX-RESEARCH-AND-REQUIREMENTS.md`,
`SWM-STUDENT-TEACHER-WORKFLOWS.md`, `SWM-EMPLOYMENT-AND-WORKPLACE-SPANISH-MAP.md`,
`SWM-RESEARCH-DOSSIER-REVISED.md`. The Master Spec §15 cites them as sources;
its claims therefore cannot be traced to originals locally and are treated
per its own §2 labels (mostly PARTIAL evidence). No research was repeated
or invented. Unblocker: owner supplies the missing files.

## Gaps found rendered (390px, before Pass 3) and disposition
| # | Gap | Evidence | Disposition |
|---|---|---|---|
| G1 | All 7 S06 sections stacked in one page | page height 78,874px, s2–s7 display:block | FIXED at source (D64) |
| G2 | Direct section link lands mid-page, header gone | #s4 scrollY 28,150; activa drifted to s3 | FIXED |
| G3 | Student panel blank when auth module fails | /panel/ text length 0, blank cream screenshot | FIXED (boot + honest error) |
| G4 | Session overview: no journey/breadcrumb/sequence | duplicated title, long text, no 7 steps above fold | FIXED |
| G5 | Lesson reading: nested cards, navy slabs, Arabic pill in big empty box, dock covering content | Pass 2 + before screenshots | FIXED composition |
| G6 | Gold competing "next" CTA | swm-session-shell.css | FIXED at source |
| G7 | Speaking-task contract implicit in S06 source | preguntar×1, resumir×0; method lives in Worker strip | PARTIAL: purpose lines now on overview; per-task contract headers REQUIRES OWNER REVIEW (content-adjacent) |
| G8 | Progress = activity clicks, not evidence | swm-activity.js section_complete on Siguiente | NOT DONE: relabelling/rubric is owner policy (Master Spec §7, BLOCKED) |
| G9 | Learner-visible feedback in lesson/task context | teacher feedback exists; student mis-tareas visibility not evidenced | NOT TESTED signed-in; BLOCKED by auth locally |
| G10 | Resume affordance / required key `swm_b11_s06_dashboard_v1` | 0 hits in repo | NOT DONE: persistence change needs owner decision; SWM_KEY untouched per rule |
| G11 | Analytic progress dimensions (§7.1) | no rubric in code | MISSING, BLOCKED owner calibration |
| G12 | Book-based grammar/vocab mapping | editions/contents pages absent; S06 bank 24 documented, 48 source-pending | BLOCKED BY SOURCE MATERIAL |
| G13 | Real-user validation | no usability evidence in repo | MISSING, needs learners |
| G14 | Reusable lesson engine across A1/A2/B1 | B1.1×8 hand-built; others próximamente stubs | PARTIAL: presentation system is reusable; content engine NOT DONE (owner-gated) |
| G15 | Dual session-overview renderers (static swm-pages.js vs Worker lessonPage) | two presentations of same session | PARTIAL: both now share journey composition; single-owner merge NOT DONE |
| G16 | Signed-in student/teacher interiors | no local auth; honest gate/boot states only | NOT TESTED; unblocker owner phone/Preview |

## Mohamed comments file check (point by point)
`workspace/user/files/muse-comentarios-mohamed-b97ca953.json` (B1.1 S06):
1. Four squares format/spacing — IMPROVED (order cards 2-col compact, numbered, spaced); exact block REQUIRES OWNER REVIEW.
2. Words with «más/con/y» add or trim — NOT DONE (content, owner/source).
3. Message exercise question unclear — NOT DONE (content).
4. «¿Te has mudado antes?» stays — RESPECTED, untouched.
5. Other questions reformulate — NOT DONE (content).
6. Level-true phrases/words — NOT DONE (content/source).
7. Lengthen 28s recording — NOT DONE (audio is Mohamed's/team's).
8. Don't waste credit — FOLLOWED (batched, deterministic scripts, no generation).
Work-method note (section by section, wait for review) conflicts with this
task's explicit full Pass 3 order; newest explicit task governed.
