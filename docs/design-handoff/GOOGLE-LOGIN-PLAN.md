# Plan: real "Sign in with Google" for Spanish with Mo (PLAN ONLY, nothing built or deployed)

Status today: the live site is static (surge.sh). The ui-* pages are clickable demos. There is NO login, NO accounts, NO database. Anything saved in the demo stays in the visitor's own browser.

## Why the static site cannot do real Google login
A Google sign-in returns a signed token. A server must check that token and then keep a session and the user's role. A static page can show the button, but it cannot prove who the person is, so anyone could fake it. Real login needs a backend.

## What is needed (any option)
1. A Google Cloud project and an OAuth consent screen (owner's Google account). Free.
2. An OAuth Client ID (Web). Authorized origins: the final HTTPS address of the site (surge address or the real domain).
3. A backend or hosted auth service that verifies the token, stores users and roles (owner, teacher, student), and protects pages and data. This is the part that is not authorised yet (hosting/server).
4. An allow-list or invite step: who may enter as student, teacher, owner. "Anyone with a Gmail" can sign in only if registration is open. Recommended: owner approves each new email, or students join with an invite code, because student work and feedback are private.
5. A short privacy notice (what is stored: email, name, work submitted) and consent, before real student data is used. No real student data is used today.
6. Google app status: while "Testing", up to 100 listed test users can sign in and Google shows an "unverified app" warning. A public app for any Gmail user needs Google's verification (a privacy policy page and a domain). Check Google's current rules before launch.

## Options (check current free-tier limits at the time, I did not verify them)
A. Firebase Authentication (Google sign-in) plus Firestore, with the site on Firebase Hosting. Least code, free starter plan, one vendor. Rules in Firestore enforce who sees what.
B. Supabase Auth (Google provider) plus Postgres, free starter plan. Good if SQL and row-level rules are preferred. Closest to the existing SQL design in platform/.
C. Our own platform/ backend (Python + SQLite, already built experimentally) on a free or cheap host, with Google token verification added. Most work, full control, needs a host (not authorised) and TLS.
Recommendation: A or B for speed. Keep the current static pages as the front end and call the service for login, submissions and feedback.

## Steps once hosting/backend is approved
1. Owner creates the Google Cloud project and OAuth client (needs the owner's own sign-in, I cannot do this for him).
2. Pick A, B or C. Create the project, enable the Google provider, add the site origin.
3. Add roles table: owner, teacher, student; first user = owner (his email).
4. Add a login button to the ui-login screen (the design is already there) and a session check on student and teacher pages.
5. Store homework, feedback, attendance on the server instead of localStorage.
6. Test with 2 or 3 test accounts. No real student data until the privacy notice is in place and the owner approves.

## Not authorised yet (needs the owner's explicit yes)
Server or hosting purchase or signup, deploying any backend, domain/DNS work, payments, using real student data.
