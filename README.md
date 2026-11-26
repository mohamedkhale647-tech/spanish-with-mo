# Spanish with Mo (DRAFT, private)
- platform/: Python 3 standard library + SQLite backend and plain JS UI (roles: student, teacher, admin, owner). Run: see platform/README-PLATFORM.md and platform/DEPLOY.md.
- academy/: static builder for the public/student site in Arabic, English and Spanish. `python3 academy/build.py` writes academy/dist/ (not committed).
- preview_run.py: local preview and screenshots using a throwaway synthetic database.
- Tests: `python3 platform/tests/test_platform.py`, `python3 platform/tests/test_attendance.py`, `python3 -m unittest discover academy/tests` (from academy/).
Status: all lesson content is DRAFT_NOT_APPROVED. No real student data, no answer keys, no credentials in this repo. Placement is frozen; assessment is score-only.
