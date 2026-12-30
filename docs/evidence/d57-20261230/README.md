# D57 evidence
See DEFECT-REGISTER D57. Browser/Playwright/axe/Lighthouse NOT RUN (WebGL). Production gate separate.

## Production release 2026-12-30
- Preview HEAD 98abdc81d64e49a588c10c62bf7b562eaff8c6ff; deployment 4da9809a-c9e2-49ff-9518-eca04f21fd81, version a698a8cc-89d4-4796-afd8-b092cb59c108 100%, Access 302.
- Main reconciled canonical tree in 9 batches + final worker 61ad86b2f440232ee47e48fd1df5b1a3c6c08390; excluded public/, preview/, node_modules, evidence binaries, mp3 (already in repo). No blind merge, no synthetic worker/data in production.
- Production deployment 89d8dbeb-558e-47b1-9af2-2e90ea3d4d30, version 2ce3fb7e-66fb-41d4-8a57-181415a8d738 100%, 2026-12-30T15:53:53Z. Rollback D29 deployment da94a7bc / version 80f69886.
- Live unauthenticated: / 200 with S07 marker; /app/profesor/, /app/tareas/, S07 routes, S08 source all 401 private no-store (auth gate, no answer leak); /api/health 200.
- Owner authenticated phone measurement NOT RUN; browser/Playwright/axe/Lighthouse NOT RUN.
