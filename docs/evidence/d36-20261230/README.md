# D36 evidence 2026-12-30
- Canonical scheduling: D1 class_sessions. Student /api/my-sessions own-group; legacy Firestore ent_ClassSlot read-merge only, no migration.
- P0 fixed: slotsInfo recursion, ends_at TZ (Cairo 18:30+120=20:30 verified TZ=Africa/Cairo), conflict SQL T/space normalize (sqlite verified), postponed blocking+upcoming, assistant group-by-name guard, naive format validation, POST group/https, /start done/cancelled block.
- Focus token shadow->#8A6A1F, night aria-label, logo no circular crop, assistant nav filter, Herramientas label/icons.
- QA 203 PASS/0 FAIL/3 SKIPPED/5 AVAILABLE. check-site 0 hard, 6 avisos (clip pendings). audit-buttons 284 pages/4020 buttons/1769 links, href="#" 0 in app/public core.
- Playwright/axe/Lighthouse NOT RUN (browser binary). Preview synthetic class added.
- Production unchanged D29 80f69886; exact approval only.
