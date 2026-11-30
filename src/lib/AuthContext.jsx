import { createContext, useContext, useEffect, useState } from "react";
import { auth, getProfile, isTeacher, onAuthStateChanged, signOutNow, accessStatus } from "@/lib/firebase";

let current = { user: null, profile: null, ready: false };
const listeners = new Set();
let readyResolve;
const readyPromise = new Promise((r) => (readyResolve = r));
const emit = () => listeners.forEach((l) => l(current));

const build = async (fu) => {
  if (!fu) { current = { user: null, profile: null, ready: true }; return; }
  const admin = isTeacher(fu);
  let profile = null;
  try { profile = await getProfile(fu.uid); } catch { profile = null; }
  if (profile) {
    const st = await accessStatus(profile);
    if (st !== "ok") {
      try { sessionStorage.setItem("swm_kicked", st); } catch { /* ignore */ }
      await signOutNow();
      current = { user: null, profile: null, ready: true };
      return;
    }
  }
  current = {
    user: { id: fu.uid, email: fu.email || profile?.email, full_name: profile?.name || fu.displayName || fu.email, role: admin ? "admin" : "user" },
    profile,
    ready: true,
  };
};
if (import.meta.env.VITE_PREVIEW) {
  const role = (new URLSearchParams(location.search).get("as")) || "student";
  current = { user: { id: "preview-" + role, email: role === "teacher" ? "preview-teacher@example.test" : "preview-student@example.test", full_name: role === "teacher" ? "Profesor (vista previa)" : "Ahmed (DEMO)", role: role === "teacher" ? "admin" : "user" }, profile: { name: "Ahmed (DEMO)", level: "B1.1", sid: "MO-0000", group: (new URLSearchParams(location.search).get("g")) || "A", status: "active" }, ready: true };
  readyResolve();
} else {
  onAuthStateChanged(auth, async (fu) => {
    await build(fu);
    readyResolve();
    emit();
  });
}

// Code students: re-check the owner's switch every 30 s and send them out if it was turned off.
if (!import.meta.env.VITE_PREVIEW) {
  setInterval(async () => {
    if (!current.profile) return;
    const st = await accessStatus(current.profile);
    if (st !== "ok") {
      try { sessionStorage.setItem("swm_kicked", st); } catch { /* ignore */ }
      await signOutNow();
      window.location.href = "/app/";
    }
  }, 30000);
}

// Sync our state with Firebase when a sign-in just happened and the listener has not caught up yet.
export const syncAuth = async () => {
  const fu = auth.currentUser;
  if (fu && current.user?.id !== fu.uid) { await build(fu); emit(); }
  return current;
};
export const waitForAuth = async () => { await readyPromise; return syncAuth(); };
export const getAuthState = () => current;
export const refreshProfile = async () => {
  await syncAuth();
  if (current.user) { current = { ...current, profile: await getProfile(current.user.id) }; emit(); }
};

const Ctx = createContext(current);
export function AuthProvider({ children }) {
  const [state, setState] = useState(current);
  useEffect(() => { listeners.add(setState); setState(current); return () => listeners.delete(setState); }, []);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}
export function useAuth() {
  const s = useContext(Ctx);
  return { user: s.user, profile: s.profile, isLoadingAuth: !s.ready, logout: async () => { await signOutNow(); window.location.href = "/app/"; } };
}
