import { useEffect } from "react";
// Close a popup on outside tap, Escape, and when the page changes. Pass the open flag, the close function and a CSS selector of the popup's own wrapper.
export default function useDismiss(isOpen, close, selector) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const down = (e) => { const t = e.target; if (t && t.closest && t.closest(selector)) return; close(); };
    const key = (e) => { if (e.key === "Escape") close(); };
    const hash = () => close();
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    window.addEventListener("hashchange", hash);
    window.addEventListener("popstate", hash);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key); window.removeEventListener("hashchange", hash); window.removeEventListener("popstate", hash); };
  }, [isOpen, close, selector]);
}
