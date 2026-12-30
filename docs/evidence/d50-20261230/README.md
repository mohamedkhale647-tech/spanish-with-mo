# D50 — Overnight action queue + shell coherence (2026-12-30)
Status: IMPLEMENTED + LOCALLY TESTED; Preview commits 237ed9a3+bbc64511; Deployment 5a0738b9-4b19-4d0a-b2c9-0aa843fe4364; Version 212ac874-2dcb-4419-b38e-106d3d45cdae 100% 2026-12-30T06:16:00Z; unauthenticated Access 302.
OWNER NOT VERIFIED. Production unchanged.
- Research patterns adapted vanilla: Babbel/Busuu one next step, Khan/Coursera hierarchy/resume, USWDS measure/focus. Canonical navy/cream/gold; alternate palette + Build Your Future rejected; no React/Tailwind.
- Student: earliest-due pending task named with due/overdue, deep link #tarea-id, written due shown, load failure honest unknown.
- Teacher: real review_queue total + oldest FIFO (assistant gidFilter), imported reviewed excluded, Profesor CTA + per-item links, Tareas ?submission= deep link clearing filters, pending sort FIFO.
- Shell: global search stays header; local page search moved to contextual content toolbar preserving element/handlers; footer/journey connected in design-system owner.
- Preview synthetic: 2 labelled tasks different due dates + review_queue; writes 403.
- Tests: d50 4/4; D48-D50 node 18/18; QA 219/0/3/5; sync drift=0.
- NOT RUN: Playwright/axe/Lighthouse/screenshots (Chromium WebGL policy), owner PIN/phone, production D1/Firebase.
- Pending: legacy session-task counting owner decision, live-class priority ordering, S06/S07/S08 sources, image allowlists S03-S05, D15/D17/D18.
