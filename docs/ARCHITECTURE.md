# Architecture
- Static HTML/CSS/JS served by Cloudflare Worker; D1 (`spanish-dp`) is source of truth; Firebase is login only.
- One shell: `app/teacher-shell.js` (sidebar, global search, logout) + one contract stylesheet `assets/swm-contract.css`.
- Panel summary: single `/api/teacher-summary` call with real D1 counts; no Firestore collections in the panel, no fake metrics.
- Roles owner/teacher/assistant/student enforced server-side (Worker/D1) and in firestore.rules; assistant never payments/sensitive data/role management.
- Open-source decision (smallest set, no CDN bundle): design tokens Open Props pattern over Tailwind CDN; icons Lucide pattern over Heroicons font; modal native <dialog> (Radix/Headless pattern) over a JS library; search native filter over Fuse.js/MiniSearch (catalog is small); performance native budgets over web-vitals/Lighthouse runtime code. Two candidates were considered per domain; the native/pattern option wins on weight.

## Phase 0 owners (2026-12-30)
- Precedence: AGENTS.md > DEVELOPMENT-PROTOCOL > SKILL > this/domain docs
  > trackers. One authoritative owner per responsibility (routing, shells/
  nav, theme/design tokens `assets/swm-design-system.css`, lesson tools,
  session catalog, API/role gate `assets/swm-api-client.js`, CSS); migrate
  every consumer with regression tests, never add a competing layer.
- Canonical root is source; `public/` is generated Preview output
  (`tools/sync-preview-public.mjs`, drift=0), never hand-edited and never
  shipped as production assets. Synthetic Preview worker/data/PIN never
  enters production. Stale names `assets/swm-design.css`, `assets/swm-v3.*`
  do not exist; do not cite them as owners.
