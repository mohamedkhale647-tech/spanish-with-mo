# Development Operating Protocol — Spanish with Mo (permanent, 2026-12-30)

Owner order D40. This is the single workflow authority. It does not replace
product rules in `AGENTS.md` / `docs/SKILL.md` / `docs/panel-contract.md`;
precedence (Phase 0, 2026-12-30): Mohamed latest explicit decision >
AGENTS.md > this protocol > docs/SKILL.md > domain docs (panel-contract,
DESIGN_SYSTEM, ARCHITECTURE, DATA_CONTRACTS, ROUTES_AND_NAVIGATION,
PROJECT_CONTRACT) > trackers/registers (REQUIREMENTS, BRIEF, DEFECT,
LESSONS, REGRESSION, LEDGER, RECURSOS) > evidence reports. Trackers never
authorize what a higher level forbids. `.agents/skills/*` is the only
editable skill copy; `.github/skills/*` is a generated mirror
(`node tools/sync-skills.mjs`, `--check` drift=0), never hand-edited.
Missing docs named in older text (CORE-PRODUCT-SKILL, CAPABILITY-MATRIX,
PROFESSIONAL-SPEC) do not exist; never cite them as governing until created
and approved. `docs/CHANGE-LEDGER.md` is derived from DEFECT-REGISTER +
BRIEF-EXECUTION-TRACKER (satisfies RECURSOS-GITHUB Keep-a-Changelog rule:
never a competing third log; ledger entries only point to defect/evidence).

## Before any plan, implementation, summary or final output
1. Read in full, current: AGENTS.md, this protocol, docs/SKILL.md, applicable `.agents/skills/*/SKILL.md`, domain contract of the touched surface,
   docs/DEFECT-REGISTER.md, docs/LESSONS-LEARNED.md,
   docs/REGRESSION-TEST-MATRIX.md, docs/CHANGE-LEDGER.md,
   docs/RECURSOS-GITHUB.md, relevant specs/panel contract, relevant
   previous implementation + evidence reports.
2. Inspect actual Git branch, HEAD, working tree, deployment identity
   (deployment + version IDs), relevant source. Local tree may lack `.git`:
   verify HEAD via GitHub connector, deployment via Cloudflare connector.
   Push ≠ deployment; Access 302 ≠ application works.
3. Identify existing defects for the task; do not repeat a completed
   investigation unnecessarily; do not reintroduce a fixed defect.
4. Inspect/apply relevant installed skills, plugins, agents, OSS tools,
   testing capabilities. Verify availability before claiming use.
   OSS gate (RECURSOS): ≥2 alternatives, licence/maintenance/security/
   compatibility, record before implementing; owner approval for any
   production dependency, framework/build change, paid service.

## Defect prevention (mandatory fields)
Every defect: unique permanent ID (never reuse; D32/D33 duplicates are
historical, cite with suffix), exact route + component, reproduction,
expected, actual, root cause, severity + priority, fix, regression test,
test evidence, current status. Status vocabulary: OPEN, FOUND,
IN PROGRESS, IMPLEMENTED, TESTED, FIXED-LOCAL, FIXED-PREVIEW, DEPLOYED,
VERIFIED, OWNER VERIFIED, ACCEPTED, BLOCKED, NOT RUN, SUPERSEDED.
Only Mohamed marks OWNER VERIFIED / ACCEPTED.
Reappearance: link original ID, explain why previous fix/test failed,
strengthen the test, no misleading duplicate record.

## Documentation updates (same batch, never deferred)
After every implementation task update: DEFECT-REGISTER.md,
LESSONS-LEARNED.md, REGRESSION-TEST-MATRIX.md, CHANGE-LEDGER.md, and
relevant skill/contract when a new permanent rule is discovered.
Evidence README links defect ID + guard ID + ledger entry + commit/deployment.

## Regression gate
Before declaring complete: run relevant existing + new regression tests;
test affected routes/dependents; permissions + persistence; navigation +
responsive; console errors + broken internal links; confirm fixed defects
have not returned. Static text check is insufficient when a functional test
can run (node:test / worker fetch harness / browser). Unrunnable test =
NOT RUN, never PASS; SKIPPED ≠ PASS; installed ≠ run.

## No false certainty / execution
Never claim 100% correctness without evidence. Objective: zero known
unresolved critical defects in released scope, zero reproduced regressions
in executed suite, explicit untested areas, no unsupported mobile/browser/
production claims. Investigate → decide → implement → test → fix →
document → deliver; do not stop after a report; continue safe authorized
work. Production boundary (D59, 2026-12-30): production deploy is
authorized AFTER the gates (scoped regression + QA pass, diff reviewed,
rollback identified, served version verified) without re-asking for that
authorized deploy; AGENTS rule 34 direct-publish is SUPERSEDED. Still
separate explicit owner approval, exact impact first: production/student
data, DNS, payments, weakening auth/Access/roles, D1 schema/migrations,
Firebase rules, secrets, external/paid services, messaging, purchases,
dead-file deletion batches, live Surge site. Synthetic Preview
worker/data/PIN never enters production; reconcile file-by-file.
Real API only (Worker/D1): no fake metrics, no false zero on API failure
(honest error + retry), writes blocked offline. Mobile first 390px, no
horizontal scroll/clipping, touch >=44px, closed drawer inert.
Auth/privacy server-enforced: student own data only, teacher data never
on student screen, assistant assigned groups only (no payments/sensitive/
roles), visitor public only. Owner screenshot defect = regression
criterion: defect row (route/viewport/expected/actual) + executable guard
reproducing that exact state before closure.

## Final output must state
What changed; what now works; what was tested; what was not tested;
historical defects checked; regression tests added; whether any old defect
reappeared; exact commit + deployment identity; whether target website
serves the new version. Statuses exact: IMPLEMENTED ≠ TESTED ≠ PUSHED ≠
DEPLOYED ≠ VERIFIED ≠ OWNER VERIFIED ≠ ACCEPTED.
