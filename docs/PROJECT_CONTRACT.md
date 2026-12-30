# Project Contract — Spanish with Mo
- No cosmetic redesign passes. Fix root causes: function, data, search, performance.
- Safe point first: inspect Git state, preserve all work, never discard/reset/delete unreviewed work.
- Work on a dedicated Preview branch. Production deploy authorized after gates per D59 (AGENTS.md §Límites D59; rule 34 direct-publish SUPERSEDED); data/DNS/payments/auth-weakening/D1 schema/Firebase rules/secrets/Surge still need Mohamed's separate explicit approval.
- No Firebase schema/rules/accounts or production data changes without separate approval. Same for Cloudflare Workers/D1 migrations/secrets and GitHub permissions: stop and state exact impact.
- Never claim live/permanent permission without a real commit and build/link verification. Built != pushed != deployed != seen by Mohamed.
- Identity fixed: #0F2744, #FAF8F3, #C99A2E; white/off-white, marine navy, gold accent only, true black night.
- Stages A-G, each with evidence: files, diff summary, routes, real screenshots, tests, console, data, performance, remaining failures.
- Warn before any stage estimated above 5 points of the weekly limit; estimates are never exact.

- Precedence (Phase 0): Mohamed latest > AGENTS.md > DEVELOPMENT-PROTOCOL
  > SKILL.md > domain docs (incl. this file) > trackers > evidence.
  `.agents/skills/**` canonical, `.github/skills/**` generated mirror.
- Owner screenshot defect = regression criterion: defect row + executable
  guard reproducing that route/viewport/state before closure.
