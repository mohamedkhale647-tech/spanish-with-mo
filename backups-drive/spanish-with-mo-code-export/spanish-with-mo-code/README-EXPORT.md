# Spanish with Mo: code export

Snapshot of the project code (no git history, no secrets, no teacher guides or answer keys).
Taken 28 Nov 2026 from the working copy (branch tiles-v1, local commit 7c3e742 plus one uncommitted file, platform/swm_platform.py).

## What is in it
- academy/: the static student site generator. Python only, no packages to install.
  - build.py writes the site to academy/dist/ in ar, en and es. Page code lives in home.py, b11.py, b11s3.py, b11s3_hints.py, v2pages.py (the Zoom-class pages) and demo_panel.py (dashboard demo).
  - data/: strings.json (all visible text), lesson JSON files, brand.json, sessions_v2.json (stage data for the new pages).
  - src/: lesson sources and SVG assets. src/legacy-a2b1-old-drafts-english: old drafts, not for publishing.
  - tests/: test suite.
- platform/: experimental backend (accounts, roles, assignments, attendance). Python + SQLite. Never deployed. platform/migrations/009_calendar.sql and the calendar code in swm_platform.py are untested.
- preview_run.py, docs/, README.md and STRUCTURE.md (Arabic overview), PROJECT_STATUS.md (older status, numbers are out of date).

## Run locally (Python 3.10+)
    cd academy
    python3 build.py
    python3 -m http.server 8000 --directory dist
Then open http://localhost:8000/es/b11-s4.html (Session 04), /es/b11-s1-zoom.html (Session 01), /es/docente-demo.html and /es/docente-s1.html (teacher presentations), /en/home-v2.html (new home), /es/panel-v2.html (dashboard demo).
Tests: cd academy && python3 -m unittest discover -s tests. Some tests read private files that were removed from this export (a teacher guide and an answer key), so those tests will fail here. That is expected.

## Live vs demo (static site at https://spanishwithmo.surge.sh)
- Live static pages: B1.1 Session 3 (es/b11-s3.html), Session 4 (es/b11-s4.html), Session 1 Zoom version (es/b11-s1-zoom.html), teacher presentations (docente-demo, docente-s1), home-v2, and the older pages.
- Demo only: the dashboard (panel-demo, panel-v2) uses synthetic data. Student answers save only in the browser (localStorage). No server, no database, no login, no auto-grading.
- Not live: the whole platform/ backend.
- Videos are plain link cards. Titles of the YouTube links were checked, content was not. No audio.
- Content is not academically reviewed. Session 04 and Session 01 text comes from the owner's ChatGPT prototypes, copied as given. Teacher scripts and keys are intentionally absent.
- Prices stated by the owner: A1 900, A2 1,000, B1 1,200. None are shown on the new pages.

## Deploying the static site
Upload the contents of academy/dist (plus CNAME, robots.txt, index.html if you use the same host) to any static host. The current host is surge.sh. Credentials are not in this export.
