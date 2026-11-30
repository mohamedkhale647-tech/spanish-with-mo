# Spanish with Mo Platform Core (AGENT DRAFT, local/staging, not deployed)
Run: SWM_DB=/path/p.db python3 swm_platform.py migrate; SWM_NEW_PASSWORD=... python3 swm_platform.py create-user NAME "Display" owner; python3 swm_platform.py (serves 127.0.0.1:8830, UI at /app/).
Stack: Python stdlib + SQLite (no third-party deps). Sessions: HttpOnly SameSite=Strict cookie, token stored hashed. Passwords PBKDF2-SHA256 200k. Roles: student, teacher, admin, owner.
NOT built: TLS (needs a proxy), CORS (same-origin only by design), real email/notifications beyond in-app, owner-specific dashboard (owner uses admin view), password reset, MFA, backups job, rate limit by IP behind proxy, live video, payments (manual proof+confirm only; no price, no bank details exist in code), placement (frozen, no endpoints).
Teachers: any teacher can read lessons of any course (teacher_notes included); assignments/marks/keys are limited to the course teacher or admin.
