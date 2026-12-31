# Lessons Learned — Spanish with Mo (canonical, one document)

Status rule: only Mohamed marks APPROVED/ACCEPTED. Agent lessons are
PROVISIONAL until he measures. Every future task/prompt MUST start by
reading this file + AGENTS.md + docs/SKILL.md + applicable
.agents/skills/*/SKILL.md + docs/DEFECT-REGISTER.md +
docs/RECURSOS-GITHUB.md, and must state that inheritance explicitly.
A repeated documented mistake requires explaining why prevention
failed and fixing the prevention (regression test/guard), not just
the symptom.

## Owner complaints (permanent)
- Site looks unchanged despite reports; old/new pages coexist;
  colors/type/numbers/spacing/buttons inconsistent; direction reversed;
  navigation confusing; lesson = long scroll, hash switching not pages;
  teacher dashboard duplicated/overlapping; search/sidebar crowded;
  generic dashboard feel, weak identity; reports without visible change.
- Delivery: Egyptian Arabic, complete copyable report automatically,
  IMPLEMENTED≠TESTED≠PUSHED≠DEPLOYED≠VERIFIED≠ACCEPTED, his phone is
  the gate, warn >5 credit points, no manual technical steps for him.

## Confirmed defects & root causes (see DEFECT-REGISTER D15-D33)
- Preview serves public/, root edits invisible (D26); teacher absent
  from public/ = 404 in Preview (D28); hash router hid 6 sections in
  one document, generic shells disconnected from es/clase content (D27).
- Production gate must classify canonicalPath before ASSETS.fetch;
  raw-path classification bypassed by //, %65, %2f, index.html (D30).
  Owner provider password|google.com only; assistant = assigned
  groups, never pagos. public/ must stay internal in production (D29).
- IA injected late (FOUC), double-load, leaked into teacher nav
  11→13 (D32/D33); aria-current and .on are one state.
- Content copy errors: S08 answers copied from S07 8/8, S07 reading
  26 words vs questions, S06 keys A/A (Mohamed decision, model),
  option handler data-ok vs data-opcion made 210 buttons always red.
- 04 rule: book text + questions + word bank only; no goal strip
  inside 04 (D31 reversal after independent review).
- CSS: 1471 !important, 298 selectors in >1 file, 6 .btn systems,
  dead fonts.css 1.43MB; consolidate one component at a time,
  preserve winning values, never add a competing layer / fourth shell.

## Approved decisions (do not reinvent)
- Vanilla HTML/CSS/JS + Cloudflare Worker/Assets + D1 + Firebase.
  No React/Vite/Tailwind/framework migration, no paid service.
- Palette #0F2744/#FAF8F3/#C99A2E (session palette preserved per
  surface, D17 OPEN); Newsreader/Archivo + Tajawal/IBM Plex Arabic;
  original logo; gold accent, dark-gold #8A6A1F for text/focus.
- 12 sublevels A1.1-B2.3, only 8 B1.1 sessions active, 7 sections
  Escucha/Gramática/Vídeo/Vocabulario y lectura/Conversación/
  Práctica/Cierre as independent URLs; conversation =
  preguntar·escuchar y resumir·responder; Arabic behind «بالعربي».
- No invented content/prices/progress/KPIs; cuota = Demo por
  confirmar; teacher guide never on student screen; real data only,
  honest unavailable/empty, writes confirm before «guardado ✓».
- Branch/preview first; production only with explicit approval for
  the exact release; never synthetic Preview API/data in production;
  never replace prod worker/wrangler with Preview versions.

## Rejected approaches
Blind Preview merge; cosmetic CSS layer on conflicts; hash-only
sections; fake progress/chatbot; Anki/H5P/Moodle/Open edX as
platforms/dependencies (patterns adapted native); bulk Prettier
format; deleting old files without proving unused; claiming
Playwright/axe/Lighthouse passed when NOT RUN/SKIPPED.

## Tools/plugins actually used (verified, not listed-only)
GitHub + Cloudflare connectors (commits/deployments/ASSETS-only
checks), Chromium CDP local synthetic renders, node QA guards
(tools/qa.mjs), check-site, audit-buttons, sync-preview-public
drift=0, sync-skills drift=0. Dev-only pinned: Playwright 1.66.1,
@axe-core/playwright 4.14.1, ESLint 10.17.0, Prettier 3.10.3,
Stylelint 18.3.0, html-validate 11.30.0, ts-fsrs 6.0.1 prototype
(catalog docs/RECURSOS-GITHUB.md §O). Browser binary unavailable in
subagent env: Playwright/axe NOT RUN there. swm-plugins.js used only
by es/test-nivel.html via swm-placement.js; timer/recorder/adaptive
NOT integrated in lessons. No student data to external services.

## Reference mapping (observed 2026-12-30, text fetch only)
- watazawwado.academy teacher page: subjects + credentials bullets +
  experience counts + first-lesson-free line, link to all teachers.
  Supports: concise teacher identity block with verifiable facts only.
  Unique to Mo: no copied claims; his credentials/counts only if he
  provides them; no free-lesson promise without his decision.
- spanishwithahmed.com: hero promise + group size, 20s intro video,
  Arabic method story, testimonials, included list, PDF materials,
  A1-B2 path 8 sessions/sublevel, plans/prices, 3-step start, FAQ.
  Supports: clear next action, path visualization, included/what-you-
  get, FAQ. Unique to Mo: no prices/discounts/recordings/WhatsApp
  support claims (his policy: ask on WhatsApp, no on-site prices,
  live not recorded), B2 not advertised, no invented testimonials.

## Unresolved / owner decisions
D15 Comunidad vs Conversación; D17 tokens/layers; D18 auth-mode
oracle; S06 model keys; S07 reading/questions; cuota; Whisper
student-audio policy; D1 review_state schema; production release
approval for D30+D31+D32+D33 candidate; his PIN/phone measurement.

## Regression prevention
QA guards html.mandatory/critical2/d31-product, worker.d30-security-
gate, sync drift=0, skills sync drift=0, check-site, audit-buttons.
New defect => record here + DEFECT-REGISTER + relevant skill +
guard/test where possible, same batch.

- D32 completion: current lesson pill must scroll into view on mobile; gold focus outline 2.58:1 fails, use navy. Prettier legacy count changes as owned files are formatted (37->33); never bulk-format protected worker. Playwright installed != run without browser binary.
- D36: one canonical scheduling source (D1 class_sessions); legacy
  Firestore read-merge only, never silent migration. Naive Cairo wall
  times need naive arithmetic (Date.UTC components), never
  Date.parse+toISOString (TZ shift made ends==starts in Cairo).
  SQLite datetime() space format vs stored T breaks string compare:
  normalize replace(x,'T',' ') in conflict SQL. String-presence QA
  guards pass infinite recursion: guard the anti-pattern explicitly.
  Postponed-with-date is still upcoming everywhere or nowhere.
- D37: nav ownership in shells, never late mutation/observer; one shell
  breakpoint (900) for drawer+bottom-nav; sticky Salir; collapsed rail
  must keep logout; route inventory docs/evidence/d37-20261230/.
- D38: a form writing a non-authoritative store is a fake control even
  if it saves; canonical write path or honest link. Assistant GET
  endpoints need canGroup individually — non-GET guard does not cover
  reads by id. Upcoming = datetime with end, never calendar day.
  Drafts are user data: capture/restore across every render.
- D39: name nav by operation (Sesiones workspace), not by widget
  (Calendario) or content (catalog); one destination per operation.

- D40: protocol is repo memory: DEVELOPMENT-PROTOCOL + REGRESSION-TEST-
  MATRIX + CHANGE-LEDGER (derived, never competing log) updated same batch
  as DEFECT+LESSONS; defect fields complete or it is not registered;
  functional test beats static guard when executable; NOT RUN honest.
  Session status transitions are a server contract (done is terminal,
  cancelled reactivates only to scheduled); attendance deep-link must carry
  session_id or context is lost; Preview synthetic must cover every status
  filter or owner cannot measure the workspace.

- D41: authorization helpers fail closed (`canGroup(null)` must be
  false); assistant reads by id must not distinguish nonexistent from
  cross-group (existence oracle); filtering by parent resource group is
  not enough — nested rows (submission's student) need their own group
  filter. Functional JWT+mock-D1 tests beat static guards for RBAC.

## D42 footer/theme (2026-12-30)
- Footer público lo inyecta swm-theme.js y borra el HTML: cambiar solo
  index.html no cambia lo servido. Oferta pública = SWM_OFFER único;
  no repetir «hasta B1» fijo en footer/hero. Tema: un solo swm_theme,
  menú accesible, nunca segundo sistema.

## D43 architecture parity (2026-12-30)
- Duplicated NAV arrays drift silently; one data module imported by both
  shells + parity test beats two baked copies. Guards must follow the new
  owner or they false-FAIL. Zoom host validation must be identical in
  POST/PATCH/start/settings. Assistant write guard must resolve every
  resource id in body (session_id), not only student_id.

## D44 mobile nav/drawer (2026-12-30)
- Unifying nav data is not unifying nav behaviour: markup + drawer state
  machine must move to the same owner, with a functional test executing
  open/close/Escape/inert, not only static includes.

## D45 redesign/registry (2026-12-30)
- Registry is an index over existing trackers, never a competing log;
  UNRECOVERED stays explicit. Build Your Future rejected; B1.1-only honesty.
- Redesign slice must fix placement/active state and dead controls together;
  parent-resource authorization is insufficient for nested submission ids.

- D47: leave page ≠ close Zoom ≠ end session; state-aware controls + confirm end. Presentation strips must not enter section 04. Image pool rotation (580 slots/244 unique) teaches wrong associations; fallback is not a fix for mismatch.

## D46 access/attendance/logout (2026-12-30)
- Preview must honour the same client contract as production or the owner
  cannot enter through the normal door; synthetic ≠ narrower shape.
- Clearing your own cookie needs no auth; gating it behind Bearer made
  logout impossible for every client that had already signed out.
- Assistant guard must resolve ids nested in items[], not only top-level.
- Attendance: one canonical writer (D1 batch, validate-all then batch),
  legacy Firestore read-only fallback labelled, never invent today's session.

- D48: hiding Zoom in UI is not security; every endpoint returning the URL must enforce the same entry window, including settings and legacy merges.

- D49: redesign through one imported token/component owner reaching every real route family; do not add another page sheet or restore rejected palette/tagline. Browser binary existing ≠ launchable; WebGL policy failure means screenshots NOT RUN, never visual PASS.
- D49B: a PDF button is not material; generate from rendered canonical lesson, strip .resp/.pv-respuesta/teacher/hidden before bytes, test secret exclusion + A4/page numbers. WinAnsi cannot carry Arabic/photos honestly—label online remainder instead of silent glyph loss.
- D49C: extraction must carry the original header controls or re-home them in the shell with existing destinations/owners; stripping theme silently deletes Presentar/Panel/بالعربي/Libro/PDF. Default-deny images: caption text card beats a duplicated/mismatched photo; never keep credit without the photo.
- D50: a count is not a next action. Student/teacher queues must name the earliest-due/oldest item and deep-link to it; latest-N slices must never be presented as totals. Local page search belongs in content context, global search alone in header.

- D52: a shared component is not shared until its route gate and Preview sync manifest both cover every public destination; test footer hrefs against root+public, and guard commercial claims against owner-approved offer before publishing numbers.
- D51: catalog data needs one owner like nav behaviour; classic+module consumers can share a frozen global contract if load order is explicit, versioned and tested. A QA guard must move to the new owner in the same batch or it protects the deleted copy.
- D53: route parity must be measured as canonical index inventory versus generated Preview inventory, not by checking only linked destinations; allowlists silently strand auth/redirect/noindex routes and make owner measurement impossible.
- D54: restoring a control is not restoring its semantics. Extracted lesson tools need one behaviour owner shared by Preview/production candidate, original in-session Panel meaning, fullscreen rejection fallback, and preservation of manually opened Arabic details.
- D55: vinculación means one transport/role owner with all consumers migrated, while page adapters preserve messages and role sets; unconfirmed identity (null) must stay distinct from confirmed outside-role (false). String guards must move to the new owner in the same batch. Audit counts must exclude generated public/ and node_modules or they measure duplicates, not the product.

## D56 restructure order (2026-12-30, PROVISIONAL)
- Design→sessions→content order confirmed by Mohamed; execute in that
  order, small viewable Preview batches, no cosmetic layer.
- Browser catalog owner (D51) does not stop server drift: generate
  worker copies from the same owner with a drift check, or they diverge
  (S1 title). Count headings must follow reachable content (12→24).

- D57: answer exclusion must key on summary label, not only CSS class; test sanitizer on all real sessions, not synthetic HTML. Assessment HTML is not secure by hiding.
- D58: loading theme JS without theme CSS renders menus raw/open; every
  shell page must load both, and closed-by-default menu rules belong in
  the design system. Absent count key at zero reads as unknown — default
  counts server-side. Internal version badges never overlay Salir.
- D59 (PROVISIONAL): Preview-visible is not production-visible when
  Preview embeds base64 and production serves root assets; verify the
  binary route on the live URL. Changing shared JS/CSS without
  bumping its version URL leaves the owner on the old build. A rule
  in a stylesheet no page loads fixes nothing. Swallowing a DB error
  into [] paints a false zero; null + errors is the honest shape.

- Phase 0 docs (2026-12-30, PROVISIONAL): contradictory instructions are
  a defect class. Rule 34 direct-publish vs branch/D59 gates, duplicate
  .agents/.github skills hand-edited, stale paths (swm-design.css,
  swm-v3.*, missing CORE-PRODUCT docs, logo path), old Build Your Future
  line under its own rejection — each made agents follow the wrong rule.
  Prevention: one precedence chain (Mohamed > AGENTS > PROTOCOL > SKILL >
  domain > trackers), supersede in place with date, canonical skill copy
  + generated mirror drift=0, path-existence validation in the batch.

## D60 lesson (PROVISIONAL)
String concatenation binds tighter than `||`: an unparenthesised fallback in innerHTML silently ate every nav label while static HTML looked correct. Screenshot defect = executable guard reproducing rendered JS output, not static markup presence.

## D63 lesson (PROVISIONAL)
Passing responsive/technical tests is not design quality: an appended
override layer keeps the old composition and reads as patching. Redesign
composition in the authoritative layer, remove proven-duplicate legacy
rules at source, and verify CSS injection order — a stylesheet injected
after the design system silently defeats it. A fixed-position menu inside
a backdrop-filter header is trapped by that header as containing block.

## D64 lesson (PROVISIONAL)
A "libro" display rule that stacks every lesson section silently defeats the one-section model, the section router and Anterior/Siguiente at once — measure rendered page height and visible-section count, not just overflow. A shell page whose only content comes from a module import renders blank forever when that import fails: every data shell needs a static boot state with an honest error/retry. Native fragment jumps undo programmatic scroll-to-top on direct section links; handle the section-hash case explicitly. External appearance approval (~60%) is not learning-experience acceptance.

## D65 lesson (PROVISIONAL)
Classroom and study book are different products from one source: generate the book from the canonical lesson with an audited extractor (answers/teacher/controls stripped, Arabic kept as review material), never hand-duplicate and never ship a text dump as a "PDF book". An extractor that renders the live page will also extract live chrome (focus strips, mode bars) unless explicitly dropped — audit the generated artefact, not the intention. Uncredited «Foto: Pexels» figures must be dropped from the book, not shown without author. Owner rejection of a VISUALLY VERIFIED pass means the acceptance criterion was the product shape, not the polish.

## D66 lesson (PROVISIONAL)
Adding a new mode/entry beside the legacy pill and fixed dock duplicates
navigation and overlaps content: replace the old entry in the same batch
and state where each fundamental now lives. A header control injected
with insertBefore must verify parentage, or it throws and silently never
renders. Pale gold (#E9D9AE) is only readable on navy; on light surfaces
dark gold (#6E5410) is the text colour. Teacher mobile hierarchy is
summary-first: quick-nav menus before content make a dashboard a menu.
Guard/static-layout screenshots are not authenticated evidence — label
the blocker exactly (Firebase session + /api/me) and never fake data.

## D67 lesson (PROVISIONAL)
Two shell owners need one header contract plus an insertion slot for
injected controls (theme), or each owner invents its own bar and the
injected control lands wherever the host search finds first. Compact
labels with full aria-labels beat horizontal scroll for a fixed
5-action nav: every action visible at the same sticky height.
`:where()` contributes zero specificity — a later wrap/contrast rule
written with `:where()` silently loses to an earlier explicit
nowrap/muted rule; dark fixes need explicit selectors and an axe
dark run, because true-black body says nothing about pale-gold,
dark-gold or muted text on black, or white text kept on light
lesson/book boxes. Density compression without content removal
buys only ~200px on a 19,000px homepage; say so plainly instead of
trimming sections the owner has not decided on.
- PROVISIONAL (D67): Preview sync drift is a number to report before/after (207→0); a sync tool that crashes on media now served by the Worker silently freezes Preview at an old release. Connector snapshot pushes are UTF-8-only ≤16MiB: binary PDFs need a declared fallback route or a different authorized mechanism, never a dead download button.
