# 002 - B1 page and 8-tile session page (9:49 to 9:50 PM)
Objective: apply the owner's wireframe direction: headline "Learn Spanish. Build Your Future.", a B1 sessions page, a session page of numbered tiles.
Branch: tiles-v1 (local, not pushed). Commit f3aca75.
Files changed: academy/home.py (headline, programs block, level_page and b1_page functions), academy/b11.py (tiles), academy/build.py (writes en/b1.html).
Commands (dir: /downloads/swm-project/academy): `git checkout -b tiles-v1`; `python3 build.py`; `python3 tests/test_academy.py` (OK); a browser script with Playwright at 1440 and 390 widths (overflow 0, tile opens from the sidebar, a saved answer survives reload, no console errors).
Deploy: same as 001 with a backup first (/downloads/live-prev-20261127-2150.tar.gz). Result: Success.
Undo: publish the backup folder, or `git checkout design-v1` and rebuild.
Screenshots: /downloads/proof/LIVE2-*.png.
Learns: a page is built by a Python function from data, so another level reuses level_page().
