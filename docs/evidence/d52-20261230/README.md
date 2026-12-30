# D52 — Public footer coverage + approved-offer guard (2026-12-30)
Status: IMPLEMENTED + LOCALLY TESTED; Preview identity in ledger/report.
OWNER NOT VERIFIED. Production unchanged.
- Scope deliberately narrow: one coherent public-footer slice, no redesign/content expansion.
- Defect: shared footer owner assets/swm-theme.js excluded /niveles/, /unidades/, /privacidad/; footer linked /privacidad/ but Preview sync omitted it, so Preview link 404ed.
- Fix: footer gate includes those three public routes (lesson/app/login still excluded); sync DESTINATIONS includes privacidad; public/privacidad generated.
- Conflicts resolved, none published: prices 900/1000/1200 contradict no-prices/WhatsApp owner rule; group max 6 unverified; 96 sessions A1.1-B1.3 arithmetically/substantively false (9 sublevels, only B1.1 8 published; internal model 12 A1.1-B2.3, B2 unadvertised, marketing hasta B1).
- Regression: tests/d52-public-footer-offer.test.mjs executes footer gate predicate, checks every internal footer href exists root+public, guards approved offer/no invented claims in homepage+footer+IA public copy. QA guard html.d52-public-footer-offer.
- NOT RUN: browser/Playwright/axe/Lighthouse/screenshots, owner PIN/phone, production.
