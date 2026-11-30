SPANISH WITH MO: LOGIN GUIDE FOR VS CODE (beginner, local editing only)

A. Open the project
1. Install Node.js (LTS) from nodejs.org and Visual Studio Code from code.visualstudio.com.
2. Unzip spanish-with-mo-app.zip somewhere simple, for example C:\spanish-with-mo-app.
3. VS Code: File > Open Folder > choose the spanish-with-mo-app folder.
4. VS Code: Terminal > New Terminal. Type: npm install   (wait until done, once only).
5. Type: npm run dev   and open the address it prints, but add the path: http://localhost:5173/app/#/login
   (the /app/ part is required.) Stop it with Ctrl+C.
6. Keys: the file src/lib/firebase.js has three lines that say PASTE_FROM_FIREBASE_CONSOLE. Fill them from Firebase console > Project settings (gear) > General > Your apps > Web app > SDK setup and configuration. Without them login cannot work.
7. For Google login on localhost, Firebase console > Authentication > Settings > Authorized domains must also list localhost.
8. This is local only. Nothing here publishes anything. Do not paste keys into chats.

B. Folder layout (only what matters)
1. index.html : the single page the app loads into.
2. package.json : list of libraries and the commands (npm run dev, npm run build).
3. vite.config.js : tool settings. base "/app/" means the site lives under /app/.
4. src/main.jsx : starts the app.
5. src/routes/ : one file per page. login.jsx is the login page. _authed.jsx protects the pages after login. _authed/ holds dashboard, sessions, calendar, teacher pages.
6. src/components/auth/ : LoginPage.jsx (the login screen), AuthGate.jsx (sends not-signed-in people to /login), NoAccess.jsx (the "no tienes acceso" screen).
7. src/lib/firebase.js : ALL Firebase login and database calls.
8. src/lib/AuthContext.jsx : remembers who is signed in and their student profile for the whole app.
9. src/content/ : lesson text (session03.js).

C. The login files in detail
File src/components/auth/LoginPage.jsx
1. Line 18, useEffect: runs when the page opens. If the address is an email link, it finishes the email sign-in.
2. Line 22, finishLink: completes sign-in from the emailed link.
3. Line 28, sendLink: sends the email link (button 2).
4. Line 37, after: runs after any successful sign-in. It claims the code if one was typed, loads the profile, sends the teacher to /teacher, students to /dashboard, and looks the student up by email if there is no profile yet. The message "no tiene un código registrado" comes from here.
5. Line 58, go: used by button 1 (code) and button 3 (Google). It checks the code format (4 to 8 digits), opens the Google popup, then calls after.
6. Line 81: the form for button 1, "Entrar con mi código". onSubmit calls go(true).
7. Line 88: the form for button 2, "Enviarme un enlace de acceso". onSubmit calls sendLink (or finishLink when the page was opened from the emailed link).
8. Line 94: button 3, "Continuar con Google". onClick calls go(false).
9. The buttons are disabled while "busy" is true (the disabled={busy} on each button). That is the greyed-out look. busy returns to false at the end of go, or after 6 seconds.
File src/lib/firebase.js
1. Line 17, signInGoogle: opens the Google popup. A second click while a popup is open is ignored on purpose.
2. Line 24, findCodeByEmail: looks for a code that carries the signed-in email (needs the published rules).
3. Line 33, claimCode: links a code to the signed-in person and creates the student profile.
4. Line 45, getProfile: reads the student profile.
5. Line 14-15, TEACHER and isTeacher: the one teacher account is spanishwithmo.egy@gmail.com. Only that Google account opens the teacher area.
6. Lines 48-50, sendEmailLink, isEmailLink, finishEmailLink: the email-link sign-in. The link returns to https://spanishwithmo.surge.sh/app/ , so a local test of this button sends you to the live site.
File src/lib/AuthContext.jsx
1. Line 34, refreshProfile: reloads the profile after sign-in.
2. waitForAuth (line 32) is what the page guard waits for.
File src/components/auth/AuthGate.jsx
1. requireSignedIn: if nobody is signed in, go to /login.

D. How to check a button
1. Open http://localhost:5173/app/#/login in Chrome, press F12, Console tab. Click a button and read any red text.
2. Add console.log("clicked") as the first line inside go (LoginPage.jsx line 58) to see that the click arrives.
3. Google sign-in showing the message about no registered code means login worked; the person just has no code on the list.
4. Email button message "no está activado" means Email link is not enabled in Firebase console (Authentication > Sign-in method).

E. Do not
1. Do not publish Firestore rules from here. Do not run npm run build and upload without telling Mo's assistant.
2. Do not add prices, student data or keys to any file you share.
