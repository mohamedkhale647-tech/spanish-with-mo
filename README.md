# Spanish with Mo

Source of the Spanish with Mo web app (React + Vite, Firebase Auth/Firestore). Live site: https://spanishwithmo.surge.sh

- `src/`, `public/`: app source (matches live build pl49).
- `database/schema.sql`: planned SQL model. The live site is static plus Firestore, so this is not connected to anything yet.
- `.env.example`: placeholder only. No secrets, student data or answer keys are in this repo.
- `src/lib/answerKeys.js`: emptied on purpose, grading keys are kept private.

Build: `npm install && npm run build`.
