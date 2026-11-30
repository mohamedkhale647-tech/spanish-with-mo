# AGENT DRAFT. Deployment package for the Spanish with Mo platform. NOT deployed. No host chosen. No spend.
Nothing here was executed on a real host. Tested locally only (see tests/).

## Host requirements
- A Linux process host (VPS or similar) with a PERSISTENT disk. Static hosts (surge, GitHub Pages) cannot run it. Free tiers that sleep or wipe disk are unsuitable (see the earlier hosting findings).
- Python 3.10+ (standard library only), SQLite. About 100 MB RAM is enough for a pilot. One process; SQLite is serialized by a lock, fine for small classes.
- A domain name and TLS certificate (Let's Encrypt through the proxy below). Cost depends on the host the owner picks: UNAPPROVED.

## Layout
/opt/swm (this folder) | /var/lib/swm/platform.db and /var/lib/swm/store (private, mode 700, owned by user swm) | /etc/swm/swm.env (mode 600, from ops/env.template)

## First start
1. Create the `swm` user and directories. Copy this folder to /opt/swm.
2. Fill /etc/swm/swm.env from ops/env.template. Keep SWM_SECURE_COOKIE=1 once HTTPS works.
3. `ops/run.sh /etc/swm/swm.env` (or install ops/swm.service) applies migrations and serves on 127.0.0.1:SWM_PORT only.
4. Create the first owner account on the server shell, password from the environment, never from argv:
   `SWM_NEW_PASSWORD='<chosen by owner>' python3 swm_platform.py create-user <username> "<Display name>" owner`
   The owner then creates admins, teachers, students in the app. Nobody should paste passwords into chat.

## TLS through a reverse proxy (the app itself speaks HTTP on localhost)
Caddy (automatic certificates):
    example.invalid {
        reverse_proxy 127.0.0.1:8830
        header Strict-Transport-Security "max-age=31536000"
    }
nginx: proxy_pass http://127.0.0.1:8830; set Host and X-Forwarded-Proto; certificates by certbot; redirect 80 to 443.
Known limit: the app sees the proxy as the client IP; login throttling is per username, so a single user cannot be brute-forced, but there is no per-IP limit yet. Add rate limiting at the proxy.

## Backup and restore (tested)
- Backup: `SWM_DB=... SWM_STORE=... python3 ops/backup.py /var/backups/swm` (consistent SQLite snapshot + proof/submission files + SHA-256 manifest, file mode 600). Run daily from cron, copy off-host, encrypt at rest. Backups contain student data and payment proofs.
- Restore: `python3 ops/restore.py BACKUP.tar.gz /var/lib/swm-restored` (verifies every hash and the DB integrity, refuses a non-empty target). Point SWM_DB/SWM_STORE at it, start the server. Practice a restore before going live.
- No retention schedule is defined: owner decision (PUB-3).

## Not in this package (owner decisions or not built)
Price, bank/payment details (manual transfer, owner confirms by hand), consent text and data retention, email delivery (recovery is admin-issued one-time code, 30 min), MFA, per-IP rate limiting, monitoring/alerts, the placement test (frozen), real content import.
