# Requirements Registry — Spanish with Mo (D45, 2026-12-30)

Canonical index, not a competing log. Sources of truth remain AGENTS.md,
DEVELOPMENT-PROTOCOL, BRIEF-EXECUTION-TRACKER, DEFECT-REGISTER,
FUNCTIONALITY-PARITY-MATRIX and evidence. Legacy IDs are never renumbered.
Fields: ID/aliases, request, source, role/surface, status, expected/data/
permission/design (in source row), defect/parity link, test, verification.
Only Mohamed marks OWNER VERIFIED/ACCEPTED; all rows below NOT RUN for owner.

## Recovered counts (honest, overlapping sources)
- Brief: 225 distinct IDs (193 IN PROGRESS, 22 IMPLEMENTED,
  8 NOT STARTED, 2 NEEDS OWNER DECISION in tracker; 0 VERIFIED).
- Launch: 136 total; 26 IDs referenced (3.1-3.8, 4.1-4.10,
  15.1/15.2/15.3/15.4/15.6/15.8/15.9/15.12), 110 UNRECOVERED;
  aggregate 125 IN PROGRESS + 9 TESTED + 2 IMPLEMENTED. 282 source UNRECOVERED.
- AGENTS 56 numbered rules; parity 16 functions; defects D01-D44
  (D32/D33 historical duplicates, D41 section missing in register);
  E1-E32; regression guards in REGRESSION-TEST-MATRIX.
- No single distinct total is claimed: sources overlap semantically.
- UNRECOVERED/missing in repo: launch rows above, Documento Maestro,
  ESCALA-SESIONES, ESCUCHA-PLANTILLA, design-final spec,
  CORE-PRODUCT-SKILL, CAPABILITY-MATRIX, PROFESSIONAL-SPEC,
  SWM-PRODUCT-AND-ENGINEERING-SPEC branch draft, revalidation skill,
  Mohamed comments file, clip minutes/phrases, S06 clips 5-8,
  Vocabulario ELE B1 link, rollo audio. Never invent these.

## Conflicts (newest Mohamed decision governs)
- REJECTED: «Build Your Future» (docs/SKILL.md old hero line SUPERSEDED);
  current «Learn Spanish. Habla desde la primera sesión.» PROVISIONAL.
- B1 honesty: marketing hasta B1; only B1.1 8 sessions published;
  A1/A2/B1.2/B1.3 próximamente; B2 exists internally, not advertised;
  12 sublevels A1.1-B2.3, no C1/C2; 8x120=16h is not full-B1 equivalence.
- Publishing (Phase 0/D59): branch + Preview + production deploy authorized
  after gates governs over old direct-to-main rule 34 (SUPERSEDED);
  data/DNS/payments/auth-weakening/schema/Firebase/secrets still separate
  explicit approval. Precedence: Mohamed > AGENTS > PROTOCOL > SKILL >
  domain docs > trackers (this registry never authorizes). Palette is surface-specific (D17 open).
  Student password superseded by email-link/code; D15/D18 open.

## Brief requirements (traceable index)
| ID | Source | Request | Implementation status | Test/verification |
|---|---|---|---|---|
| B0-01 | §0.1 | Read project rules/skills before work | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B0-02 | §0.2 | Inspect repo + deployed Preview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-03 | §0.3 | Study both references deeply | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-04 | §0.4 | Study listed OSS, extract compatible patterns | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-05 | §0.5 | Compare references vs SWM | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-06 | §0.6 | Identify missing/weak with evidence | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-07 | §0.7 | Coherent professional visual direction | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-08 | §0.8 | Implement selected improvements | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-09 | §0.9 | Real-browser test | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-10 | §0.10 | Publish verified safe batch to isolated Preview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-11 | §0.11 | Update skills/defects | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-12 | §0.12 | Screenshots/diffs/tests/owner path | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-13 | §0.1P | Hierarchy + obvious next actions | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-14 | §0.1P | Consistent type/spacing/color/icon/border/radius/interactions | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-15 | §0.1P | Intentional layouts, no arbitrary card grids | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-16 | §0.1P | Meaningful visual storytelling/images | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-17 | §0.1P | Clear purpose/prioritization | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-18 | §0.1P | Predictable navigation/interactions | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-19 | §0.1P | Mobile + RTL quality | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-20 | §0.1P | Contrast/keyboard/labels/focus/touch | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-21 | §0.1P | Honest unavailable/demo states | IN PROGRESS | tracker evidence; owner NOT RUN |
| B0-22 | §0.1P | No fake metrics/students/reviews/success/capabilities | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-01 | §1 | Keep HTML/CSS/JS Worker Assets D1 Firebase, no framework migration | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-02 | §1 | Allowed read/improve/refactor traced | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-03 | §1 | Dev QA deps only justified | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-04 | §1 | Tests/skills/docs/defects | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-05 | §1 | Reversible preview branch | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-06 | §1 | Deploy verified isolated Preview only | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-07 | §1 | No production/main/DNS/prod CF/Firebase/D1 | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B1-08 | §1 | No real student records | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-09 | §1 | No payment activation/policy change; cuota demo | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B1-10 | §1 | No student messaging activation | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B1-11 | §1 | No weaken auth/Access/rate/cross-site | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-12 | §1 | No fake testimonials/qualifications/numbers/outcomes/availability | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-13 | §1 | No copy third-party code/assets/text/photos/layout | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-14 | §1 | No lesson content/session invention in redesign | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-15 | §1 | Publish each verified fix, never untested | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-16 | §1 | Verify Worker/account/env/bindings/routes/secrets pre-deploy | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-17 | §1 | Rollback + deployed version recorded | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-18 | §1 | Stop if isolation unproven | IN PROGRESS | tracker evidence; owner NOT RUN |
| B1-19 | §1 | VERIFIED evidence; ACCEPTED Mohamed only | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-01 | §2.1 | Read AGENTS | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B2-02 | §2.1 | Read docs/SKILL | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B2-03 | §2.1 | Read revalidation skill or report absent/equivalent | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-04 | §2.1 | Read UX skill | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B2-05 | §2.1 | Read panel-contract | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B2-06 | §2.1 | Read spec Draft not policy | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B2-07 | §2.1 | Read handoff/decision/correction/defect/tracker | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-08 | §2.1 | Verify branch/file state | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-09 | §2.2A | Skill product/architecture/safety/status/approval | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-10 | §2.2B | Skill UX identity/tokens/images/mobile RTL/a11y/screenshots | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-11 | §2.2C | Skill revalidation matrix/Playwright axe Lighthouse/no skipped pass | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-12 | §2.2D | Skill competitor/OSS research + license + implementation | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-13 | §2.2E | Defect lessons selector/honeypot/Arabic header/login/302/HTTP/skipped/artifacts | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-14 | §2.3 | Rule update evidence/conflict/correct file/regression/log/approval status | IN PROGRESS | tracker evidence; owner NOT RUN |
| B2-15 | §2.3 | AGENTS instructs read authoritative skills first | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-01 | §3.1 | Legacy inline CSS/conflicting palette root index | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-02 | §3.2 | --gold blue suspicion | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-03 | §3.3 | Overlap contract/design/theme/pages styles | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-04 | §3.4 | Broad dark selectors | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-05 | §3.5 | Duplicate assets/ vs public/assets | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-06 | §3.6 | Served assets directory | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-07 | §3.7 | Defect register path branch match | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-08 | §3.8 | CSS overrides vs root cause | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-09 | §3 | Per CSS/JS/HTML path/SHA/reference/loaded/responsibility/conflicts/routes/fix/test | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-10 | §3 | Trace wrangler + Assets | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-11 | §3 | Trace link/script/import/dynamic refs | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-12 | §3 | Duplicate tokens/selectors/components | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-13 | §3 | Cascade/specificity | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-14 | §3 | Breakpoints/RTL overrides | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-15 | §3 | Dark global effects | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-16 | §3 | Font loading/fallback/network | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-17 | §3 | Image dimensions/source/crop/loading | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-18 | §3 | Console/failed/broken links | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-19 | §3.1F | Source-of-truth asset map | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-20 | §3.1F | Fix tokens | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B3-21 | §3.1F | Stylesheet order/ownership | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-22 | §3.1F | Scope dark mode | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-23 | §3.1F | Preserve lesson identity | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-24 | §3.1F | Verify header/nav/buttons/fields/dialogs/shell | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-25 | §3.1F | Visual/interaction regression | IN PROGRESS | tracker evidence; owner NOT RUN |
| B3-26 | §3.1F | Publish coherent batch Preview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-01 | §4.1 | Ahmed homepage/value | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-02 | §4.1 | Ahmed teacher/credibility | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-03 | §4.1 | Ahmed levels/pathway | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-04 | §4.1 | Ahmed group/private | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-05 | §4.1 | Ahmed material previews | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-06 | §4.1 | Ahmed speaking/feedback | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-07 | §4.1 | Ahmed format/schedule/recordings/support | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-08 | §4.1 | Ahmed enrollment/contact | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-09 | §4.1 | Ahmed FAQ/policies | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-10 | §4.1 | Ahmed testimonials/results verifiable | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-11 | §4.1 | Ahmed CTA/nav | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-12 | §4.1 | Ahmed mobile/visual | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-13 | §4.2 | Watazawwado profile composition | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-14 | §4.2 | Watazawwado bio/qualifications | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-15 | §4.2 | Watazawwado subject/course | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-16 | §4.2 | Watazawwado media/imagery | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-17 | §4.2 | Watazawwado approach | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-18 | §4.2 | Watazawwado journey | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-19 | §4.2 | Watazawwado first session/assessment | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-20 | §4.2 | Watazawwado progress communication | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-21 | §4.2 | Watazawwado FAQ/policies/trust | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-22 | §4.2 | Watazawwado nav/mobile | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-23 | §4.3 | Matrix feature/reference/evidence/SWM/gap/adaptation/files/test | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-24 | §4.3 | Gap labels + P0-P3 | IN PROGRESS | tracker evidence; owner NOT RUN |
| B4-25 | §4.4 | Adopt ideas not protected expression | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-01 | §5.1 | Open edX dashboard/nav/progression/progress/discovery/activity/feedback | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-02 | §5.1 | Moodle course/activity/completion/progress/resources/states/orientation/a11y | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-03 | §5.2 | shadcn composition/forms/dialog/nav/tabs/feedback/spacing/type/states | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-04 | §5.2 | Radix keyboard/focus/dialog/menu/semantics | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-05 | §5.2 | Lucide icons stroke/labels/license | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-06 | §5.3 | Playwright routes/screenshots/journeys/interactions/console/visual | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-07 | §5.3 | axe contrast/semantics/labels/landmarks | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-08 | §5.3 | Lighthouse perf/a11y/best/SEO raw+env | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-09 | §5.3 | mobile-agent-testers docs/permissions/security/runtime/plugin | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-10 | §5.4 | OSS register URL/license/module/pattern/compat/decision/reason/code/test | IN PROGRESS | tracker evidence; owner NOT RUN |
| B5-11 | §5.4 | Verify current LICENSE, smallest dev toolset, no runtime dep unjustified | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-01 | §6.1 | Public homepage | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-02 | §6.1 | Teacher profile/intro | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B6-03 | §6.1 | Teaching philosophy | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-04 | §6.1 | Pathway A1 A2 B1 approved future | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-05 | §6.1 | Format/group size | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B6-06 | §6.1 | What student receives | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-07 | §6.1 | Sample lesson/material | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B6-08 | §6.1 | Placement explanation | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-09 | §6.1 | Enrollment/next steps | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-10 | §6.1 | FAQ | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B6-11 | §6.1 | Policies/contact/support | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-12 | §6.1 | Authentic testimonials authorized only | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-13 | §6.1 | Confirmed vs planned distinction | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-14 | §6.2 | Student home next action | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-15 | §6.2 | Upcoming class/schedule | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-16 | §6.2 | Course/level overview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-17 | §6.2 | Session list/completion | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-18 | §6.2 | Lesson entry/return | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-19 | §6.2 | Real progress only | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-20 | §6.2 | Review/repaso | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-21 | §6.2 | Vocabulary review | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-22 | §6.2 | Listening/speaking practice | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-23 | §6.2 | Assignments/status real | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-24 | §6.2 | Notifications real | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-25 | §6.2 | Teacher feedback real | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-26 | §6.2 | Help/support | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-27 | §6.2 | Profile/settings | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-28 | §6.2 | Empty/loading/error/unavailable | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-29 | §6.3 | Preserve 7 lesson sections, no content invention | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-30 | §6.4 | Teacher student/course/session management | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-31 | §6.4 | Attendance/participation | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-32 | §6.4 | Teacher material/private guide separation | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-33 | §6.4 | Progress visibility | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-34 | §6.4 | Teacher notifications | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-35 | §6.4 | Finance/admin | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-36 | §6.4 | Manual approval/access | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-37 | §6.4 | Audit/safe data | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-38 | §6.5 | Enumerate/test every link/button/tab/menu/form/search/filter/dialog/toggle/progress/download/external | IN PROGRESS | tracker evidence; owner NOT RUN |
| B6-39 | §6.5 | No pretend success unavailable backend | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-01 | §7.1 | Editorial identity cream/navy/blue/gold/green semantic/contrast | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-02 | §7.1 | Hierarchy/whitespace/borders/shadows/icons/images | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-03 | §7.1 | Candidate palette verify contract, no override owner | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-04 | §7.1 | Typography verify loading/consistency, no arbitrary fonts | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-05 | §7.2 | Homepage header/nav | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-06 | §7.2 | Value proposition | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B7-07 | §7.2 | Primary/secondary CTA | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-08 | §7.2 | Authentic imagery/editorial composition | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-09 | §7.2 | Teacher intro/verified identity | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-10 | §7.2 | Pathway levels meaning | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B7-11 | §7.2 | Sample learning experience | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B7-12 | §7.2 | Method explanation | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-13 | §7.2 | What received | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-14 | §7.2 | Enrollment steps | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-15 | §7.2 | FAQ/trust/policy | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B7-16 | §7.3 | Student not equal card dashboard | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-17 | §7.3 | Titles/one action/hierarchy/context nav/progress/metadata/editorial/states/images | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-18 | §7.4 | Image source/purpose/authentic/license/resolution/crop/mobile/size | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-19 | §7.4 | Remove generic/repetitive/blurry/fake/noise images | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-20 | §7.5 | 390/768/1024/1440 | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-21 | §7.5 | Arabic RTL + Spanish LTR | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-22 | §7.5 | No overflow/clipping, touch44, wrapping, compact header | IN PROGRESS | tracker evidence; owner NOT RUN |
| B7-23 | §7.5 | Nav understandable, image crop, dialogs fit, focus, dark colors | IN PROGRESS | tracker evidence; owner NOT RUN |
| B8-01 | §8B0 | Baseline skills/branch/deployment/files/screenshots/inventory/registers | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B8-02 | §8B1 | Design foundation tokens/cascade/assets/dark/shared/regression/before-after/Preview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B8-03 | §8B2 | Public homepage/hero/imagery/teacher/pathway/sample/enrollment/FAQ/verified claims/Preview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B8-04 | §8B3 | Student home/nav/discovery/progress/review/lesson entry/preserve behavior/Preview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B8-05 | §8B4 | Controls/keyboard/axe/Lighthouse/Playwright/mobile RTL/Preview | IN PROGRESS | tracker evidence; owner NOT RUN |
| B8-06 | §8 | No lesson-content production | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-01 | §9 | scripts/revalidate_project.py | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-02 | §9 | JS syntax | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-03 | §9 | Playwright E2E | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-04 | §9 | axe scans | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-05 | §9 | Lighthouse | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-06 | §9 | Existing tests | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-07 | §9 | Missing tool stated, no pass/skip critical | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-08 | §9 | Batch SHA/diff/files/before-after/raw/browser/viewports/routes/console/network/Preview/version/rollback/isolation | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-09 | §9 | Screenshots home 390/768/1024/1440 | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-10 | §9 | Screenshots login mobile/desktop | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-11 | §9 | Screenshots student mobile/desktop | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-12 | §9 | Screenshots sessions mobile/desktop | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-13 | §9 | Screenshots lesson mobile/desktop | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-14 | §9 | Screenshots RTL/LTR/light/dark | IN PROGRESS | tracker evidence; owner NOT RUN |
| B9-15 | §9 | No HTTP200 visual pass/control claim/skipped pass/local=preview/summary=raw | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-01 | §10 | Existing defect register no duplicates | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-02 | §10 | D01-D14 verify | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-03 | §10 | D15 owner decision | NEEDS OWNER DECISION | tracker evidence; owner NOT RUN |
| B10-04 | §10 | D16 PIN verify | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-05 | §10 | D17 token cleanup | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-06 | §10 | D18 owner decision | NEEDS OWNER DECISION | tracker evidence; owner NOT RUN |
| B10-07 | §10 | D19 verify | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-08 | §10 | D20 verify | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-09 | §10 | Evidence+regression before close | IN PROGRESS | tracker evidence; owner NOT RUN |
| B10-10 | §10 | Tracker 136 vs 282 source exact | IN PROGRESS | tracker evidence; owner NOT RUN |
| B11-01 | §11A | Report baseline branch/SHA/architecture/skills/asset map/screenshots | NOT STARTED | tracker evidence; owner NOT RUN |
| B11-02 | §11B | Report competitor matrix/gaps/good/not copy/URLs | NOT STARTED | tracker evidence; owner NOT RUN |
| B11-03 | §11C | Report OSS license/patterns/decisions/tools proof | NOT STARTED | tracker evidence; owner NOT RUN |
| B11-04 | §11D | Report implementation/files/images/design/function/regression | NOT STARTED | tracker evidence; owner NOT RUN |
| B11-05 | §11E | Report raw/screenshots/a11y/Lighthouse/mobile RTL themes/warnings/skipped | NOT STARTED | tracker evidence; owner NOT RUN |
| B11-06 | §11F | Report Preview/version/rollback/isolation/production untouched | NOT STARTED | tracker evidence; owner NOT RUN |
| B11-07 | §11G | Report skills/rules/defects/decisions | NOT STARTED | tracker evidence; owner NOT RUN |
| B11-08 | §11H | Report P0-P3 blockers/next | NOT STARTED | tracker evidence; owner NOT RUN |
| B12-01 | §12 | Start now, no repeat context | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B12-02 | §12 | No restart Task1 | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B12-03 | §12 | No Task2/lesson production | IMPLEMENTED | tracker evidence; owner NOT RUN |
| B12-04 | §12 | Current branch/state | IN PROGRESS | tracker evidence; owner NOT RUN |
| B12-05 | §12 | Skills/contracts then code/Preview/references/OSS/matrix/Batch1 visible | IN PROGRESS | tracker evidence; owner NOT RUN |
| B12-06 | §12 | Preview branch, tested + isolation before publish | IN PROGRESS | tracker evidence; owner NOT RUN |
## Launch requirements
26 referenced IDs above: title UNRECOVERED, category only.
110 remaining + 282 source: UNRECOVERED placeholder, no invented titles.
Section 16/Facebook-community/student messaging: NEEDS OWNER DECISION.

| D73 recovery | Mohamed 2026-12-31 | audit/libraries/native motion | IMPLEMENTED+TESTED local | design-system D73 + tests/d73 | release isolated candidate | owner Android/authenticated |
