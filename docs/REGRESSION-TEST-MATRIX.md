# Regression Test Matrix — Spanish with Mo (canonical, D40 2026-12-30)

One row per guard/test. Type: F=functional (executes code), S=static guard,
B=browser. NOT RUN / SKIPPED never counts as PASS. Update same batch as fix.

| ID | Defect | Type | Command | Covers | Last result |
|---|---|---|---|---|---|
| qa all | all | S+F | `node tools/qa.mjs all` | guards incl. below | 211 PASS/0 FAIL/3 SKIPPED/5 AVAILABLE (D44) |
| html.d36-scheduling | D36 | S | qa | canonical D1, no recursion anti-pattern, Cairo ends_at, conflict SQL | PASS |
| html.d37-shell | D37 | S | qa | baked nav, no MutationObserver, 900 breakpoint, sticky Salir | PASS |
| html.d38-baseline | D38 | S | qa | acceso/rendimiento D1, drafts, role tabs, bell/pending, upcoming datetime, assistant leaks | PASS |
| html.d39-sessions-workspace | D39 | S | qa | Sesiones workspace statuses/complete/attendance, owner ops map | PASS |
| html.d40-protocol | D40 | S | qa | protocol docs exist + pointers + search/deep-link/synthetic strings | PASS D40 |
| html.d41-security-groups | D41 | S | qa | canGroup fail-closed, no oracle, nested filter strings | PASS D41 |
| html.d42-footer-theme | D42 | S | qa | theme dropdown, SWM_OFFER, route footer, responsive CSS | PASS D42 |
| d42 footer/theme | D42 | F | `node --test tests/d42-footer-theme.test.mjs` | dropdown/keyboard/offer/breakpoints contracts | PASS 3/3 D42 |
| d41 security groups | D41 | F | `node --test tests/d41-security-groups.test.mjs` | signed JWT + mock D1: owner/teacher/assistant assigned/cross/unauth/student/invalid assignments, both endpoints, no leak | PASS 7/7 D41 |
| d40 preview sessions | D40 | F | `node --test tests/d40-preview-sessions.test.mjs` | preview worker fetch: 5 synthetic sessions, 5 statuses, writes 403 saved:false | PASS D40 |
| check-site | — | S | `node tools/check-site.mjs` | links/tags/clips | 0 hard, 72 links 0 broken, 6 clip warnings |
| audit-buttons | — | S | `node tools/audit-buttons.mjs` | buttons/links/alt/duplicate IDs | 284 pages/4020 buttons/1769 links |
| sync-preview-public | — | S | `node tools/sync-preview-public.mjs --check` | public/ drift | drift=0 required |
| sync-skills | — | S | `node tools/sync-skills.mjs --check` | .agents→.github mirror | drift=0 required |
| eslint subset | — | S | `npx eslint <owned files>` | dupe keys/redeclare | 0 errors owned subset |
| playwright/axe | — | B | `npm run test:e2e` | journeys + a11y | NOT RUN (no browser binary in agent env) |
| lighthouse | — | B | — | performance | NOT RUN (not installed) |
| html.d43-architecture-parity | D43 | S | qa | canonical nav/parity/assistant session guard | PASS D43 |
| d43 architecture parity | D43 | F | `node --test tests/d43-architecture-parity.test.mjs` | nav 14 parity + session guards | PASS 2/2 D43 |
| html.d44-mobile-nav-drawer | D44 | S | qa | single mobile-nav/drawer owner | PASS D44 |
| d44 mobile nav drawer | D44 | F | `node --test tests/d44-mobile-nav-drawer.test.mjs` | mobile parity + drawer open/escape/inert/scrim | PASS 2/2 D44 |
| html.d45-redesign-integrity | D45 | S | qa | catalog active/drawer, worker integrity, registry | PASS D45 |
| d45 redesign integrity | D45 | F | `node --test tests/d45-redesign-integrity.test.mjs` | active/drawer/present/feedback/resubmit/registry | PASS 3/3 D45 |
| html.d46-access-session-attendance | D46 | S | qa | preview contract, attendance, drawer, logout | PASS D46 |
| d46 access/session/attendance | D46 | F | `node --test tests/d46-access-session-attendance.test.mjs` | logout missing/expired/valid, my-attendance, batch guards, already_live, preview contract | PASS 6/6 D46 |
| owner PIN/phone | — | B | Mohamed | real rendered Preview/production | NOT RUN until Mohamed measures |

Historical defects checked every batch: D15/D17/D18 OPEN decisions;
D29 production gate; D36 scheduling/Zoom/progress; D37 shell;
D38 acceso/rendimiento/drafts/roles/bell/upcoming/leaks; D39 sessions.
| html.d47-educational-preservation | D47 | S | qa | entry/exit, edu strip, parity doc | PASS D47 |
| d47 educational preservation | D47 | F | `node --test tests/d47-educational-preservation.test.mjs` | student/teacher states, 8 lessons sections/alt/credit, workers | PASS 5/5 D47 |

| D48 zoom window | F | node --test tests/d48-session-zoom-window.test.mjs | 3/3 PASS 2026-12-30 |

| html.d49-design-system | D49 | S | qa | canonical tokens/type/logo/import/sync | PASS D49 |
| d49 design system | D49 | F | `node --test tests/d49-design-system.test.mjs` | tokens/contrast/route coverage 74+72/sync/identity | PASS 3/3 D49 |
| browser screenshots/axe | D49 | B | Playwright | desktop/mobile/RTL/dark | NOT RUN WebGL launch policy |
| html.d49b-learning-experience | D49B | S | qa | flow/PDF owner/sync | PASS D49B |
| d49b learning experience | D49B | F | `node --test tests/d49b-learning-experience.test.mjs` | 120-min flow, answer exclusion, A4 PDF accents/pages, sync | PASS 5/5 D49B |
| d49 closure | D49C | F | `node --test tests/d49-closure.test.mjs` | S06 24 bank, highlights, extraction controls, S08 text cards | PASS 5/5 D49C |
| D50 action queue/shell | tests/d50-overnight-action-queue.test.mjs + html.d50-overnight-action-queue | node --test + qa all | 5/5; QA 219/0/3/5 | browser/owner NOT RUN |

| D52 public footer/offer | tests/d52-public-footer-offer.test.mjs + html.d52-public-footer-offer | node --test + qa all | 5/5 | browser/owner NOT RUN |
| html.d51-session-catalog | D51 | S | qa | single catalog owner + six consumers + preview sync | PASS D51 |
| d51 session catalog | D51 | F | `node --test tests/d51-session-catalog.test.mjs` | exact parity/frozen/consumers/store copies | PASS 3/3 D51 |
| D53 Preview route parity | tests/d53-preview-route-parity.test.mjs + html.d53-preview-route-parity | node --test + qa all | 3/3; root/public 144/144 | browser/owner NOT RUN |
| D54 lesson tools | tests/d54-lesson-tools.test.mjs + html.d54-lesson-tools | node --test + qa all | 5/5 | browser/owner NOT RUN |
| D55 API vinculación | tests/d55-api-vinculacion.test.mjs + html.d55-api-vinculacion | node --test + qa all | 5/5; D40-D55 66/66; QA 224/0/3/5 | browser/owner NOT RUN |
| html.d56-lesson-shell-owner | D56 | S | qa | generated block parity both workers + S6 24 + S8 mark | PASS D56 |
| d56 lesson shell owner | D56 | F | node --test tests/d56-lesson-shell-owner.test.mjs | sync drift, overview/section fetch, content fixes | 3/3 PASS D56 |

| D57 | node --test tests/d57-urgent-s07.test.mjs + QA html.d57-urgent-s07 | PDF Modelo=0 all sessions; S08 strip; notification link | see evidence/d57 |
| D58 shell/home/lesson | tests/d58-shell-home-lesson.test.mjs | node --test | 4/4 PASS 2026-12-30 | browser NOT RUN |
| D59 baseline/shell/media | tests/d59-baseline-shell-media.test.mjs | node --test | 5/5 PASS 2026-12-30 | browser NOT RUN |

## Phase 0 screenshot-defect criteria (2026-12-30)
Every owner screenshot becomes a regression criterion before closure:
defect row (exact route, viewport, role, expected, actual, root cause) +
executable guard reproducing that state (functional/browser where
possible, static only if functional cannot run, then NOT RUN stated).
Checklist per screenshot fix: same route+viewport re-measured, menus
closed by default, no badge/toast covering controls, real API state
(no false zero), 390px no clipping/overflow, day + true-black night,
keyboard/focus, historical defects in scope not returned. D58/D59 rows
above are the model; a local-only view never closes a screenshot defect.
| D60 teacher/student | tests/d60-teacher + d60-student | node --test | nav label precedence, cards, logo bytes, S08 111 Arabic | PASS local; browser NOT RUN |
| D62 teacher-shell dedup | tests/d62-teacher-shell-dedup.test.mjs | node --test | 3/3 PASS 2026-12-30, winner map 920/920 identical | browser NOT RUN |
| D63 visual pass 2 | tests/d63-visual-pass2.test.mjs | node --test | Pass 1 layer replaced, no navy slabs/gold CTAs, injection order, no scroll-to-bottom, pass2 cache last | 7/7 PASS 2026-12-30; axe 0 violations 5 ref pages 390; browser screenshots 102 |
| D64 learning experience pass 3 | tests/d64-learning-experience.test.mjs | node --test | no stacked sections, journey overview, boot state, navy next, pass3 cache last | 7/7 PASS 2026-12-30; full 107/116 (9 Preview-sync pre-existing); axe 0 on 8 routes; 51 screenshots overflow 0; signed-in NOT TESTED |
| D65 two modes pass 4 | tests/d65-two-modes.test.mjs | node --test | mode entry no auto-redirect, live focus/method/timers, 8 books no leakage + real PDF, print CSS, libro B1.1 gate | 6/6 PASS 2026-12-31; full 113/122 (9 Preview-sync pre-existing); axe 0 on 4 routes; 33 screenshots overflow 0; signed-in NOT TESTED |
| D66 mobile+teacher review | tests/d66-mobile-teacher.test.mjs + tools/mobile-teacher-qa.mjs | node --test + Playwright/axe | dock in-flow, pill dedup, contrast, book header, guard identity, teacher hierarchy, boot | 7/7 PASS 2026-12-31; full 119/129 (10 Preview public/ pre-existing class); axe 0/9 routes; 104 screenshots overflow 0; authenticated BLOCKED |
| D67 remaining fixes part 1 | tests/d67-remaining-fixes.test.mjs + tools/d67-qa.mjs | node --test + Playwright/axe | shell pattern, book 5 actions visible, live compact stack, home density/no removal, dark contrast, keyboard, cache d67 | 6/6 PASS 2026-12-31; full 125/135 (10 Preview public/ pre-existing); axe light+dark 0/6 routes @390; journey+keyboard PASS; 63 screenshots overflow 0; authenticated BLOCKED |
| D67 Part 2 Preview sync | tests/d53-preview-route-parity + full suite + sync --check | node --test + node tools/sync-preview-public.mjs --check | public indexes = root indexes, drift=0, no real Firebase in public, libro routes present | 135/135 PASS 2026-12-31 after sync; drift 207→0; check-site 13 hard pre-existing |
