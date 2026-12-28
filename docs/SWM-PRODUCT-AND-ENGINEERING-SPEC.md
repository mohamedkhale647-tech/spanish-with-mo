# Spanish with Mo — Product & Engineering Specification

**Document ID:** SWM-PES-001  
**Status:** Draft for owner review — not an implementation approval  
**Created:** 2026-12-28  
**Repository:** `mohamedkhale647-tech/spanish-with-mo`

## 1. Purpose

This document translates Mohamed's product intent into requirements that an AI coding agent can inspect, implement in small changes, and verify.

It is a working product-and-engineering reference. It does **not** replace or silently override:
- `/AGENTS.md`
- `/docs/SKILL.md`
- `/.agents/skills/spanish-with-mo-revalidation/SKILL.md`
- `/.github/skills/spanish-with-mo-ux/SKILL.md`
- `/docs/panel-contract.md`
- session-specific source documents and owner-approved decisions.

Before implementation, read those files and report any conflict. The most recent explicit decision from Mohamed takes precedence, but an agent must not guess which of two conflicting historical decisions is newer or silently choose between them.

## 2. Product vision

Spanish with Mo is a Spanish-learning platform and teaching operation for Arabic-speaking learners, primarily Egyptian Arabic speakers. It supports:
1. Public discovery of the academy and its learning offer.
2. Secure student access to their own learning space.
3. Live teaching and independent lesson review.
4. Teacher operations: students, groups, attendance, learning activity, assignments, and assessment.
5. Owner-level administration and oversight.

The website is not merely a marketing site, a static collection of lessons, or a generic admin dashboard. The product must connect the learner experience, the teaching workflow, and the underlying records.

### Product principles

- Preserve Mohamed's teaching method, course content, business decisions, and brand identity. The coding agent must not invent or rewrite them.
- Build for real learner and teacher tasks, not decorative interface elements.
- Prefer clear, calm, editorial layouts over crowded dashboard-like screens.
- Mobile use is essential; desktop must remain complete and usable.
- Real data and honest states are mandatory. Never display invented metrics or fake success.
- Keep the existing technical architecture unless a documented audit demonstrates a concrete need and Mohamed separately approves a migration.
- Implement one coherent task at a time, then verify it before expanding scope.

## 3. Existing technical constraints

The repository currently uses a combination of:
- HTML, CSS, and JavaScript pages/assets.
- Cloudflare Workers and Static Assets.
- Cloudflare D1 for application records and business data.
- Firebase Authentication for identity, with Firebase services/rules where already used.

**Do not assume this project is React/Vite or replace its architecture.** Inspect the current repository and deployment configuration before making technical decisions.

### Data and identity boundaries

Use the current repository contracts as the authority. In particular, `docs/panel-contract.md` states that D1 is the source of truth for application roles, levels, groups, and related operational records, while Firebase is used for authentication. Verify the current implementation against that contract before changing it.

Never:
- expose one student's private information to another student;
- trust a role or group supplied only by browser state;
- rely on hiding a button as the only authorization check;
- place secrets, private keys, passwords, or student records in source code, prompts, logs, or public assets;
- change Firebase rules, D1 schema/migrations, Cloudflare bindings/secrets, DNS, or production configuration without describing the exact impact and obtaining separate approval.

## 4. Product areas and expected behavior

These are product-level expectations. Existing detailed contracts and session documents define more specific behavior and take precedence where applicable.

### 4.1 Public website

The public area should:
- explain the academy and its learning offer accurately;
- present only levels, sessions, prices, schedules, and claims that Mohamed has approved;
- provide clear routes to the appropriate next action;
- work in Arabic/Spanish language modes as already specified by the project;
- avoid invented testimonials, employment guarantees, accreditation claims, outcomes, or availability.

Every public CTA must have a real destination or action. A decorative or dead button is a defect.

### 4.2 Login and access

The login experience must:
- clearly distinguish learner access from staff access according to the current login contract;
- show progress while an authentication action is running;
- show understandable success, failure, timeout, and retry states;
- prevent duplicate submissions;
- return each authenticated person to the correct authorized area;
- preserve server-side authorization and existing secure session behavior.

Do not redesign or alter authentication flows as part of an unrelated visual task.

### 4.3 Student area

A student should be able to find, without unnecessary navigation:
- their own level and group;
- the current or assigned session;
- lesson materials and review resources;
- assignments and submission status;
- relevant learning progress and feedback;
- attendance or notifications when those features are implemented and backed by real data.

Rules:
- show only records the authenticated student is authorized to see;
- distinguish loading, empty, error, unavailable, and success states;
- do not show fake progress, placeholder grades, or fabricated attendance;
- actions such as opening a lesson, submitting work, or updating a profile must have a visible and verifiable result;
- student-facing screens must not reveal private teacher notes or administrative controls.

### 4.4 Teacher area

The teacher should be able to perform the teaching workflow:
- find and inspect students;
- view groups and assigned learners;
- record or review attendance where supported;
- manage assignments and review submissions where supported;
- open the correct lesson/session materials;
- understand genuine activity and follow-up needs.

Rules:
- search must query the intended real records and render the returned results;
- filters must change the displayed dataset, not merely their selected appearance;
- student details must show the selected student's actual record;
- writes must validate input, prevent accidental duplicates where relevant, persist to the approved source of truth, and report success or failure;
- a failed API request must never be disguised as a valid zero count or empty dataset;
- expensive or secondary data should load only when the relevant view is opened, where the current architecture permits it.

### 4.5 Owner and administration

Owner-only functions must be protected on the server as well as in the interface. The owner must be able to understand:
- current operational state;
- students and groups;
- access/role assignments;
- relevant content and session status;
- genuine system errors or blocked actions.

Do not invent financial, enrollment, performance, or business analytics. A metric is allowed only when its definition, source, time range, and calculation are known.

### 4.6 Lessons and learning content

Lesson content is governed by the existing teaching rules and source materials, especially `AGENTS.md`, `docs/SKILL.md`, and the approved session references.

The coding agent must not:
- invent lesson content, answers, translations, recordings, video timestamps, or source-book material;
- expose teacher-only notes in the student experience;
- change Mohamed's fixed wording without permission;
- treat a lesson as complete because its HTML exists.

A lesson is functionally complete only when its navigation, activities, media behavior, answer disclosure, responsive layout, and student/teacher separation have been checked against the applicable lesson contract.

## 5. Interaction contract — every control must mean something

For every button, link, tab, menu item, input, filter, toggle, and form, document and verify:

1. **Purpose:** what user goal does it serve?
2. **Precondition:** who can use it and when?
3. **Action:** what exactly happens after interaction?
4. **Data:** what source is read or written?
5. **Feedback:** what does the user see while processing and afterward?
6. **Failure:** what happens if validation, network, authentication, or persistence fails?
7. **Accessibility:** can it be used by keyboard and assistive technology?
8. **Test:** what reproducible test proves it works?

A control is defective if it is decorative, has no handler/destination, changes only its own appearance without changing the intended state, silently fails, or reports success before persistence succeeds.

### Required UI states

Where applicable, implement and test:
- initial/loading;
- loaded with data;
- empty/no results;
- validation error;
- permission denied;
- network/server error;
- saving/submitting;
- success;
- retry/recovery.

Do not collapse distinct states into a blank page, a spinner that never ends, a false zero, or an unexplained disabled control.

## 6. Design system and visual consistency

Use the latest owner-approved design decisions already recorded in the repository. Do not introduce a new palette, typography system, icon family, component library, or page layout merely because it is fashionable.

The current panel contract records a working panel baseline:
- navy `#0F2744`;
- warm off-white `#FAF8F3`;
- gold accent `#C99A2E`;
- consistent navigation and header patterns;
- inline SVG icons rather than emoji icons;
- native accessible dialog patterns where suitable;
- CSS tokens and existing project assets rather than large CDN frameworks.

Some older project documents contain different historical color values and design descriptions. **Do not silently propagate one panel-specific palette to every public and lesson page.** Before a global design-system change, identify the conflicting source decisions and ask Mohamed to resolve any unresolved brand-level conflict.

### Design requirements

- Clear hierarchy: page title, short explanation when needed, primary action, then supporting content.
- Consistent spacing, typography, borders, radii, controls, and feedback across related screens.
- One obvious primary action per major task area.
- Avoid repeated headers, duplicated navigation, stacked competing CSS overrides, decorative clutter, and excessive cards.
- Keep the original logo intact; do not redraw, crop, or replace it.
- Use icons consistently and meaningfully; icons must not replace necessary text labels.
- Day and night modes must both remain readable and complete.
- Preserve approved wording and the Spanish with Mo identity.

### Responsive baseline

At minimum, inspect:
- narrow mobile: 390 CSS pixels;
- tablet: 768 CSS pixels;
- desktop: 1440 CSS pixels.

Required behavior:
- no unintended horizontal page scrolling;
- no clipped text, controls, dialogs, navigation, or media;
- grids and columns reflow naturally;
- controls remain comfortably tappable (target at least 44 × 44 CSS pixels where practical);
- text remains readable without forcing zoom;
- sticky/fixed elements never cover essential content.

## 7. Accessibility, performance, and security

### Accessibility

Check:
- semantic HTML and correct button/link usage;
- keyboard navigation and visible focus;
- labels and accessible names for controls;
- useful alternative text for meaningful images;
- contrast, including day/night and disabled/error states;
- reduced-motion preferences;
- dialogs, menus, tabs, and forms with appropriate semantics and focus behavior.

### Performance

Measure before optimizing. For each relevant page, record:
- navigation and API request counts;
- transferred page/resource size;
- largest contentful paint (LCP);
- cumulative layout shift (CLS);
- interaction responsiveness (INP where available; otherwise clearly label the proxy);
- JavaScript/CSS/font/image cost;
- slow or duplicate API calls.

Do not claim a performance improvement from source-file size alone. Compare the same routes, device settings, cache conditions, and test environment before and after.

### Security and privacy

- Enforce authorization in the Worker/API/data layer.
- Validate and normalize untrusted input on the server.
- Avoid unsafe HTML injection; prefer safe DOM APIs such as `textContent`.
- Do not leak stack traces, secrets, tokens, student records, or internal notes.
- Keep logs useful but free of personal/student data and credentials.
- Treat authentication, role, payment, student-record, and schema changes as high-risk and separately approved.

## 8. Engineering workflow for AI agents

Use this workflow for every implementation task.

### Step 1 — Read and inspect

Before editing:
- read `AGENTS.md`;
- read the relevant existing Skills and product contracts;
- inspect the current branch, working tree, recent commits, and affected files;
- trace the actual page → JavaScript → Worker/API → data source flow;
- identify dependencies and existing reusable components.

Never assume a feature works because a file, route, API name, or button exists.

### Step 2 — Define the task

Write a small task brief containing:
- user-visible outcome;
- exact requirements;
- explicit non-goals;
- affected routes/components/data flows;
- expected files to change;
- acceptance criteria;
- verification tests;
- risks and approvals required.

If a requirement is ambiguous or conflicts with an existing owner decision, mark it `BLOCKED — OWNER CLARIFICATION`; do not invent an answer.

### Step 3 — Plan a minimal change

- Use a dedicated non-`main` branch.
- Preserve unrelated and uncommitted work.
- Make the smallest coherent change.
- Avoid broad redesigns or unrelated refactors.
- Do not add dependencies until compatibility, license, maintenance, bundle/runtime impact, and actual need are documented.
- Do not change production services or external settings.

### Step 4 — Implement

- Follow existing patterns where they are sound.
- Reuse existing components, utilities, styles, and plugins.
- Keep one source of truth for each state/data concern.
- Handle all relevant UI states.
- Keep code understandable and avoid duplicate layers or parallel implementations.
- Update the relevant existing contract only when the task changes an approved rule; do not create competing instruction files.

### Step 5 — Verify

Run the checks relevant to the changed area, including existing project validators. At minimum:
- run `python3 scripts/revalidate_project.py` when available in the working environment;
- run `node tools/check-site.mjs`;
- run `node tools/audit-buttons.mjs` when applicable;
- run `git diff --check`;
- inspect the full diff;
- run real browser tests for changed user journeys;
- test mobile and desktop;
- inspect browser console and network/API failures;
- verify persistence and authorization using safe test data, never real student data.

A static check is not a substitute for browser behavior. A passing build is not proof of correct product behavior.

### Step 6 — Report with evidence

For each requirement, report one status:
- `NOT STARTED`
- `IN PROGRESS`
- `IMPLEMENTED` — code exists, not yet proven;
- `TESTED` — named test ran and passed;
- `VERIFIED` — behavior independently inspected with evidence;
- `BLOCKED` — reason and owner decision needed;
- `NOT APPLICABLE` — explain why.

Never use `VERIFIED` without evidence. Never claim a task is complete because the agent says it is complete.

The delivery report must include:
1. outcome in plain language;
2. branch and base commit;
3. exact changed files;
4. requirement-to-test traceability;
5. commands/tests actually run and their real outputs;
6. browser/device dimensions and tested journeys;
7. console/network errors or their absence, with evidence;
8. what was not tested;
9. unresolved risks and owner decisions;
10. commit SHA and whether anything was deployed (deployment is not implied by a commit).

## 9. Acceptance criteria and traceability

Every task must include a table like this before implementation:

| Requirement ID | User-visible requirement | Implementation area | Acceptance test | Status |
|---|---|---|---|---|
| SWM-REQ-001 | Describe one specific behavior | Exact page/component/API | Reproducible test | NOT STARTED |

Rules:
- IDs remain stable when wording is refined.
- Split compound requirements into independently testable rows.
- One requirement may have multiple tests.
- One test may cover multiple requirements only when the mapping is explicit.
- Do not mark a requirement passed because a related file changed.
- A defect is not closed until its regression test passes.

### Defect register

For each confirmed defect, record:
- stable ID (for example `SWM-DEF-001`);
- route/component/API;
- reproduction steps;
- expected versus actual behavior;
- severity and user impact;
- confirmed root cause (or `UNKNOWN`);
- fix commit;
- regression test;
- status and evidence.

Do not duplicate the same defect under different names. Do not invent defects to make an audit look comprehensive. Keep suspected risks separate from confirmed defects.

## 10. Open-source tools and dependencies

Evaluate tools against a demonstrated project need, not popularity.

For each proposed tool, record:
- exact problem it solves;
- compatibility with the current HTML/CSS/JS + Worker architecture;
- license;
- maintenance/activity and security posture;
- dependency and bundle/runtime impact;
- how it will be run (local, CI, or production);
- alternative using existing project tools;
- adoption decision: `ADOPT`, `ADAPT`, `STUDY ONLY`, or `REJECT`.

Candidate categories include:
- browser end-to-end and regression testing;
- accessibility auditing;
- performance auditing;
- component/design documentation;
- HTML/JavaScript validation;
- security verification.

Do not install or deploy a library just to demonstrate that it was considered. Do not copy external repositories wholesale into this project.

## 11. Scope and approval boundaries

This specification does not authorize:
- production deployment;
- merging to `main`;
- changes to DNS, Cloudflare dashboard settings, Worker bindings, secrets, D1 production schema/data, Firebase Auth, Firestore rules, or external payment providers;
- creating, deleting, or modifying student accounts or records;
- changing approved course content, prices, business claims, or the brand identity;
- destructive cleanup or removal of existing functionality.

For any such change, stop and present the exact proposed change, affected service/data, risk, rollback plan, and required owner action. Obtain separate explicit approval.

## 12. First implementation priorities

These are sequencing recommendations, not permission to start all tasks at once:

1. Establish the real deployed/source-control state and identify the actual current baseline.
2. Confirm authentication, server-side authorization, and the D1/Firebase source-of-truth boundaries.
3. Verify the teacher/student core journeys and correct misleading error/empty states.
4. Establish shared design and interaction patterns without breaking existing approved pages.
5. Verify the session template against the approved B1.1 reference.
6. Continue building approved sessions one at a time; do not indefinitely block educational production on unrelated engineering work.

A new task must be selected and approved after the current task is reviewed. Do not run overlapping implementation tasks that touch the same files or system boundaries.

## 13. Agent acknowledgement protocol

When asked to read this document, do not begin implementation. Return:
1. a concise summary of the product and architecture as actually found in the repository;
2. the existing instruction/contract files read;
3. conflicts, contradictions, and missing decisions;
4. a requirement traceability table for the proposed next task;
5. what the agent can verify in its current environment and what it cannot access;
6. explicit confirmation that no files, production data, or external services were changed.

Wait for Mohamed's approval before starting the next implementation task.
