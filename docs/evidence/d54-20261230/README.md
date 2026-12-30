# D54 — Lesson tools vinculación (2026-12-30)
Status: IMPLEMENTED + LOCALLY TESTED; Preview identity in ledger/report.
OWNER NOT VERIFIED. Production unchanged.
- Focused slice only: extracted-section Presentar/Panel/بالعربي.
- One owner assets/swm-lesson-tools.js loaded by preview + production-candidate workers; duplicated inline state machines removed.
- Presentar: fullscreen promise rejection/unavailable keeps clean screen with honest status; Escape/fullscreen exit restores scroll + focus.
- بالعربي: toggles ls-arabe-on + original S06 con-arabe; snapshots details so manually opened Arabic help stays open after global off.
- Panel: in-session details with current session/step + route/session return, restoring original panelTablero meaning instead of navigating to /panel/.
- No content/answers/auth/Zoom/data/design identity change; section 04 untouched.
- Tests d54 4/4 fake-DOM execution; regression/QA/check-site in report.
- NOT RUN browser/screenshots/axe/Lighthouse/owner PIN/phone/production.
