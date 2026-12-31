# Change Ledger — Spanish with Mo (derived, D40 2026-12-30)

Derived index only: source of truth is DEFECT-REGISTER + evidence +
BRIEF-EXECUTION-TRACKER. Never a competing log; each row points there.
Newest first. SUPERSEDED (D59/D61): production deploy authorized after gates; see AGENTS.md.

| Date | Batch | Commit (Preview branch unless noted) | Deployment/Version | Defect/Evidence |
|---|---|---|---|---|
| 2026-12-30 | D46 access/session/attendance | 66c3ae06 + a29fffbf + fb3533c6 | 35b778ac / 864b4906 100% | D46, evidence/d46-20261230 |
| 2026-12-30 | D47 educational preservation | 20f7c0ccc973037e86cbd76f50d14d93afcbda2f | 1793ad5a / 3758e3a1 100% (then D46 66c3ae06 / a7884391 / 30fbcb0a) | D47, evidence/d47-20261230 |
| 2026-12-30 | D45 redesign integrity + registry | 5777ebe5b001dc97795dd1f87f183b3c9150c0b7 | 3cd6ec33 / e7bd8c02 100% | D45, evidence/d45-20261230 |
| 2026-12-30 | D44 mobile-nav/drawer single owner | 8abb165ccb06d8a0fd0343f37b48175d4e7b635e | e61b6cb7 / 3a5ac26b 100% | D44, evidence/d44-20261230 |
| 2026-12-30 | D42 footer/theme redesign | 28072182d60b3e466f3ad03e70bdff9465e526d5 | f0a3bddd / a16657c7 100% | D42, evidence/d42-20261230 |
| 2026-12-30 | D43 rearchitecture parity/nav/session guards | pending Preview push | pending | D43, evidence/d43-20261230 |
| 2026-12-30 | D41 security P0 assistant groups | 5a88e1281b42028846c615ae0cc5dea9de47759f | ebf0c3ad / b4c8c235 100% | D41, evidence/d41-20261230 |
| 2026-12-30 | D40 protocol + D39 closure | 3b98d582a35024209036cbfbcfa6705c31d65c3d | a1865d82 / 91d243db 100% | D40, evidence/d40-20261230 |
| 2026-12-30 | D39 sessions workspace | 46b97a5adb140250cc2043b9c7e8e372adad0c60 | be90d582 / 4849fb44 100% | D39, evidence/d39-20261230 |
| 2026-12-30 | D38 baseline defects | 25143ed4 + 6c035dbd | c6370bb8 / 45fe9124 100% | D38, evidence/d38-20261230 |
| 2026-12-30 | D37 shell coherence | 8123363c67afdd13bd3fb1dff917be975035c86d | (see evidence) | D37, evidence/d37-20261230 |
| 2026-12-30 | D36 real functionality | 89cbb736 + 9797de55 | b1dc40bf / 57d72727 100% | D36, evidence/d36-20261230 |
| 2026-12-30 | D29 production lessons gate | main b1c9b5de42e1f62f95724582bf67b2e43333a899 | da94a7bc / 80f69886 100% | D29 |
| 2026-12-30 | D48 session Zoom window | b3400b9d + 124e0c96 | 36f61817 / 91de8092 100% | D48, evidence/d48-20261230 |
| D49 | 2026-12-30 | design system/visual identity | assets/swm-design-system.css + type/theme imports + public sync + docs/tests | Preview a1638870a0746298cfd9d77f89879a16555ab741 | Deployment f85f0c15-2343-4e97-883d-a9b23608aae7, Version bf1d16b2-c7c7-40b5-8aa4-d024d054235e 100%, 2026-12-30T05:53:16Z | node D40-D49 34/34; QA 216/0/3/5; check-site 0 hard/72 links; audit 284/4026/1783; sync drift=0; browser/axe/screenshots NOT RUN WebGL policy | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |

| D49B | 2026-12-30 | learning flow + textbook + session material PDF | preview/worker.js + assets/swm-session-material.js + design/home/sync/docs/tests | Preview commit recorded in final report | deployment/version recorded in final report | d49b 4/4; D49 3/3; browser NOT RUN | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| D49C | 2026-12-30 | D48 closure bank/highlights/controls/S08 text cards | ee97ad49 + c7310419 + 8f6ade4f + 9d319d88 + 1c60b9da + 58fd1eec + a5a6c5af | Deployment 281cbf6d-9765-41cf-aaf3-1c28469c7866, Version e38a00f1-d473-42d3-b038-df67e0df2a8a 100%, 2026-12-30T06:07:26Z | node D40-D49C 42/42; QA 218/0/3/5; check-site 0 hard/72 links; sync drift=0; browser NOT RUN WebGL | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| D50 | 2026-12-30 | overnight action queue + shell coherence | 237ed9a3 + bbc64511 | Deployment 5a0738b9 Version 212ac874 100% 2026-12-30T06:16:00Z | d50 4/4; QA 219/0/3/5 | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |

| D52 | 2026-12-30 | public footer coverage + privacidad Preview sync + approved-offer guard | 373c594eee50620f0e067dd88aab85d88b68f259 | Deployment 06abac59-12b0-4401-96e4-5c4b55b5a819, Version c666c7af-1941-4e14-b459-ff435fa72a7b 100%, 2026-12-30T06:18:21Z | d52 4/4 | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| D53 | 2026-12-30 | Preview route parity 144/144 | 4c16a45bf11b53f9092c8f10d977e334f59bd32c | Deployment cfbc9d3e-f88a-4c0d-8ec2-94458cf61b10, Version 2c9cd596-b5b6-4052-be56-a5c77786fefe 100%, 2026-12-30T06:20:28Z | d53 3/3; QA 222/0/3/5 | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| 2026-12-30 | D51 | preview/owner-visible-20261229 | 9ce4858b8ec372c5980c91d4e6554652670d03a1 + 5044284d9e4553eb0aad7ba163d462471d63be5a | Deployment 06abac59-12b0-4401-96e4-5c4b55b5a819 / Version c666c7af-1941-4e14-b459-ff435fa72a7b 100% | single frozen B1.1 catalog owner, six browser consumers migrated | IMPLEMENTED+TESTED+PUSHED+PREVIEW DEPLOYED; browser/owner/production NOT RUN |
| D54 | 2026-12-30 | lesson tools single owner + Presentar/Arabic/Panel semantics | bc5c33612854772eb4588f6f2fd5f146928a9514 | deployment 9967586b-5a72-4cd1-9019-6def599f6cc9 version f71f9ecd-457b-475c-b1c0-b79b2a2ecc1c 100% | d54 4/4 | IMPLEMENTED+TESTED; NOT OWNER VERIFIED; production unchanged |

## D55 — 2026-12-30 — Section 27 vinculación API/role single owner
- Commit preview/owner-visible-20261229: 8c8175a9752d3273020a9c412ab8178968a9244e.
- Preview deployment ffbb401f-c0fc-4ecf-92db-fb0b2a3907d4, Version e7fd3509-2e00-4509-a845-b4d304066817 100%, 2026-12-30T06:29:06Z, bindings ASSETS only. Unauthenticated 302 Cloudflare Access.
- Production unchanged D29 deployment da94a7bc-f8e7-4ebc-9f07-7c49a0215469 / Version 80f69886-1e71-4181-b048-738530d8f1ee.
- Tests D55 5/5, D40-D55 66/66, QA 224/0/3/5. Browser/owner NOT RUN.

## D56 — 2026-12-30 — Restructure: server lesson-shell single owner
- Commits 8656168b..f6bbf263 (17 files, 5 pushes, 413 split) on preview/owner-visible-20261229; deployment f1a2b6b2, Version 90 cc85f347 100% 2026-12-30T15:32:28Z, ASSETS only, Access 302, rollback v89 4c4455c3. Preview only, production unchanged. Owner PIN/visual NOT VERIFIED.
- Tests D56 3/3, D40-D56 69/69, QA 225/0/3/5, check-site 0 hard/72 links. Browser/owner NOT RUN.

| D57 | 2026-12-30 | urgent S07/PDF/tasks/notifications/S08 strip/skills | pending push | pending | d57 test + QA guard | IMPLEMENTED+TESTED local |
| D58 | 2026-12-30 | teacher shell menus/badge/solicitudes + homepage hierarchy + lesson layout | main b11897b2 / preview 48c57707 | prod 3f4f6cb4 v cddfe617 100% | d58 4/4, D40-D58 78/78, QA html 212/0, live markers | DEPLOYED, NOT OWNER VERIFIED |
| D59 | 2026-12-30 | media 404 + cache + false zero + shell fallback | main 0f33c1d2ebb7b992129ee2c5a050e4dacafa1cdc / preview c871b79fa28d0d446d826e6fb7a72e0125903e20 | prod 61ed3fb2 v 95cfe7d5 100%; preview fb5b2619 v c51c469b 100% | d59 5/5, D40-D59 83/83, QA 212/0, live logo/photos 200 | DEPLOYED, NOT OWNER VERIFIED |

| 2026-12-30 | PHASE0-DOCS instruction precedence/D59 boundary | pending parent commit | no deployment (docs only) | PHASE0-DOCS in DEFECT-REGISTER; path validation + sync-skills drift=0; NOT OWNER VERIFIED |
| D60 | 2026-12-30 | Phase0 5458d9c1 + profesor nav/alumnos/lesson/logo 2ccbdccc | prod 86b3c395 v 1ef04bf8 100% 17:07:20Z; rollback 6ea8a631 v f3fb5b01 | D60, evidence/d60-20261230 | DEPLOYED, NOT OWNER VERIFIED |
| D61 | 2026-12-30 | one nav owner + auth identity + actividad partial | main->production (see evidence/d61) | D61 | DEPLOYING, NOT OWNER VERIFIED |
| D62 | 2026-12-30 | teacher-shell.css dead-declaration dedup 274->244 lines, !important 227->190, cache d62 | main->production (see evidence/d62) | D62 | DEPLOYING, NOT OWNER VERIFIED |
| D63 | 2026-12-30 | Visual Redesign Pass 2 (local only, branch feature/mobile-redesign-local): editorial composition replaces Pass 1 layer; source fixes auth/ia/theme/session-shell/pages; CSS injection order; no scroll-to-bottom; cache 20261230-pass2 | UNCOMMITTED local; no push/merge/deploy/Preview sync | d63 7/7; axe 0 on 5 ref; 102 screenshots | IMPLEMENTED+TESTED+VISUALLY VERIFIED local; NOT OWNER VERIFIED/ACCEPTED |
| D64 | 2026-12-30 | Pass 3 core learning experience (local only, branch feature/mobile-redesign-local): de-stack lesson sections at source, section opens at top, session journey overview, ebook reading composition, student boot/error state, navy next CTA; cache 20261230-pass3 | UNCOMMITTED local; no push/merge/deploy/Preview sync | d64 7/7; full 107/116 (9 Preview public/ pre-existing); axe 0/8 routes; clicks PASS; 51 screenshots | IMPLEMENTED+TESTED+VISUALLY VERIFIED local; NOT OWNER VERIFIED/ACCEPTED |
| D65 | 2026-12-31 | Pass 4 two distinct modes (local only, branch feature/mobile-redesign-local): En clase mode bar/focus/conversation timers; Libro de estudio extractor + book CSS + A4 PDF for 8 B1.1; overview two-mode entry; worker libro links + B1.1 gate; cache 20261231-pass4 | UNCOMMITTED local; no push/merge/deploy/Preview sync | d65 6/6; full 113/122 (9 Preview public/ pre-existing); axe 0/4 routes; clicks PASS; 33 screenshots + PDF renders | IMPLEMENTED+TESTED+VISUALLY VERIFIED local; NOT OWNER VERIFIED/ACCEPTED |
| D66 | 2026-12-31 | Full mobile site review + teacher interface refinement (local only, branch feature/mobile-redesign-local): home menu/header fix, contrast axe-clean, repaso dock in-flow + legacy pill dedup, book header 152→112px, bottom-nav padding, student boot 4.5s, teacher guard identity/destination, summary-first teacher home, de-carded context search; cache 20261231-d66 | UNCOMMITTED local; no push/merge/deploy/Preview sync | d66 7/7; full 119/129 (10 Preview public/); axe 0/9; journey PASS; 104 screenshots | IMPLEMENTED+TESTED+VISUALLY VERIFIED local; authenticated BLOCKED; NOT OWNER VERIFIED/ACCEPTED |
| D67 | 2026-12-31 | Remaining local fixes Part 1 (local only, branch feature/mobile-redesign-local): one shell pattern menu/brand/theme/account (pages+ia+theme slot), book 5 actions visible compact labels + 8 books/PDFs regenerated leakage none, live mode bar 173→64px + step strip slim + actions wrap, homepage density 19039→18835px no sections removed, dark axe contrast fixes, keyboard journey; cache 20261231-d67 | UNCOMMITTED local; no push/merge/deploy/Preview sync (Part 2 separate) | d67 6/6; full 125/135 (10 Preview public/); axe light+dark 0/6; journey+keyboard PASS; 63 screenshots | IMPLEMENTED+TESTED+VISUALLY VERIFIED local; authenticated BLOCKED; NOT OWNER VERIFIED/ACCEPTED |
| D67 Part 2 | 2026-12-31 | Isolated Preview preparation: sync-preview-public repaired (media-data skip, swm-book.css, es/alumno, libro PDF local copy), drift 207→0, public/ 209 files, Firebase real in public 0, preview worker En-clase link + libro.pdf print fallback, stubs restored from preview branch | preview/owner-visible-20261229 batches (see SWM-D67-FIXES-AND-PREVIEW-REPORT.md) | full suite after sync 134/135→135/135 after d49 cache-regex update; audit-buttons PASS; check-site 13 hard pre-existing audio/foto | PREVIEW ONLY; production untouched; NOT OWNER VERIFIED/ACCEPTED; entry UNCONFIRMED |
