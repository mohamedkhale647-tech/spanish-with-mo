export const setJoin = () => { try { sessionStorage.setItem("swm_join", "1"); } catch { /* ignore */ } };
export const hasJoin = () => { try { return sessionStorage.getItem("swm_join") === "1"; } catch { return false; } };
