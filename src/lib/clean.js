// Never show a raw link (and never a Zoom password) in the page text.
export const stripUrls = (t) => String(t || "").replace(/https?:\/\/\S+/gi, "").replace(/\S*pwd=\S*/gi, "").replace(/\s{2,}/g, " ").trim();
export const isZoom = (u) => /^https:\/\/([a-z0-9-]+\.)?zoom\.us\//i.test(String(u || ""));
export const hasUrl = (t) => /https?:\/\/|pwd=/i.test(String(t || ""));
