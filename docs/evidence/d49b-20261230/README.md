# D49B — Learning flow, textbook presentation, session material PDF

Date: 2026-12-30. Status: IMPLEMENTED + LOCALLY TESTED; Preview deployment
identity recorded in final report/ledger after push. OWNER NOT VERIFIED.

## Skills/tools actually used
- Project skills read/applied: design, UX, mobile-RTL, a11y-performance,
  learning, proofreading, OSS-license, engineering, regression-release.
- GitHub + Cloudflare connectors verified connected; Preview HEAD and
  ASSETS-only deployment checked by platform specialist.
- Browser research: shadcn/Radix token+behaviour patterns (MIT, pattern
  only), USWDS/GOV.UK measure/structure, Lucide existing inline pattern,
  Jitsi/LiveKit/BigBlueButton classroom comparison. No code/dependency
  copied or installed; vanilla stack preserved.
- Existing dev tools: node:test, QA, sync-preview-public. Playwright/axe/
  Lighthouse/screenshots NOT RUN (Chromium WebGL launch policy from D49).

## Implemented
- Lesson overview is now a 7-step learning-flow infographic with exact
  minutes 15+30+15+20+25+10+5=120 and speaking purpose per step.
- Homepage method cards show the same minutes and 120-minute flow.
- Textbook presentation layer in the single design-system owner: 74ch
  reading measure, callouts/examples, highlight, flow/time chips,
  session-material action, print rules. No lesson content rewritten.
- `assets/swm-session-material.js` is the single owner for
  “Descargar material de la sesión”: rendered same-origin canonical lesson
  -> remove hidden answers/teacher notes/controls/Arabic -> real A4 PDF
  with title, objectives, 7 sections, reading/grammar/vocabulary/
  exercises text, photo captions/credits, page numbers. No external
  service; student data does not leave the browser.
- Preview sync includes the new asset; production candidate worker has
  the same overview/material contract locally, not deployed.

## Honest limits
- This is printable session material, not yet the full visual e-book
  standard: photos and Arabic support remain online (WinAnsi PDF font),
  captions/credits retained. No generated image/face.
- S06 clips 5–8, S06 bank 24→48, S07 reading/audio/usos, S08 bank,
  image mismatch allowlist, extraction Presentar/Panel/بالعربي/Libro are
  concurrent D48-closure/source decisions; not invented here.
- Live classroom: Zoom retained. Recommended companion architecture is
  present per-group + quick error capture + Paso 0 aggregate; Jitsi/
  LiveKit self-hosting rejected for now (server/cost/operations), no paid
  service, no Zoom removal.
- Error analysis: existing mistakes/feedback/Whisper candidate preserved;
  no paid AI, no external student-text processing added. Whisper policy
  and present singleton remain owner/schema decisions.

## Tests
- `tests/d49b-learning-experience.test.mjs`: 4/4 PASS.
- D49 design: 3/3 PASS.
- D40–D49B node regression: 37/38 PASS; D47 content inventory FAIL during
  concurrent S08 edit by D48-closure agent, not caused by D49B files.
- QA/check-site/audit/sync results recorded in final report.
