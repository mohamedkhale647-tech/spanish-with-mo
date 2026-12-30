# D42 evidence — homepage footer / theme menu
Root cause: JS-injected footer erased homepage footer; CSS in 3 layers;
offer hard-coded; theme was toggle only.
Changed: index.html data-offer, assets/swm-theme.js SWM_OFFER + dropdown
+ route footer, assets/swm-theme.css D42 layer, public/ synced,
tools/qa.mjs guard, tests/d42-footer-theme.test.mjs, registers.
Tests: node test 3/3; QA 209/0/3/5; check-site 0 hard 72 links 0 broken
6 clip warnings; audit-buttons 284/4024/1779 alt0 dup0; sync drift0;
ESLint owned 0 errors 7 legacy warnings.
NOT RUN: Playwright/axe/Lighthouse/screenshots before-after (no browser
binary; install needs owner approval), owner PIN/phone measurement.
Status: IMPLEMENTED+TESTED local; Preview commit/deployment in ledger.
