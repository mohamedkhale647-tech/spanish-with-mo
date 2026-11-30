# 003 - Fix clipped notice box on mobile (9:51 PM)
Problem: on a 390 px screen the Zoom notice text overflowed its box (seen in a live screenshot).
Fix: in academy/b11.py the CSS rule for .pending now has display:block; height:auto. Commit 24102e1.
Commands: `python3 build.py`, `python3 tests/test_academy.py` (OK), deploy as in 001. Live re-check: overflow 0 at 390. Screenshot: /downloads/proof/LIVE2-ses-m.png.
Undo: revert the commit and redeploy.
