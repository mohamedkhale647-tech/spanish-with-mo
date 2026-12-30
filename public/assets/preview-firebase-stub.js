// PREVIEW ONLY: tema sin Firebase real (sin sesión; el alumno sintético
// vive en preview-student-firebase-stub.js). Producción no usa este archivo.
export const initializeApp = () => ({});
export const getApps = () => [{}];
export const getApp = () => ({});
export const getAuth = () => ({ currentUser: null });
export const onAuthStateChanged = (auth, cb) => { queueMicrotask(() => cb(null)); return () => {}; };
export const signOut = async () => {};
