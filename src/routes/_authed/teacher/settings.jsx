import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getSettings, saveSettings, DEMO } from "@/lib/swm";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/teacher/settings")({
  ssr: false,
  head: () => ({ meta: [{ title: "Settings · Spanish with Mo" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const [v, setV] = useState({ whatsapp: "", instagram: "", email: "", communityLink: "" });
  const [msg, setMsg] = useState("");
  useEffect(() => { if (user?.role === "admin") getSettings().then((s) => setV({ whatsapp: s.whatsapp || "", instagram: s.instagram || "", email: s.email || "", communityLink: s.communityLink || "" })); }, [user]);
  if (user?.role !== "admin") return <p className="py-10 text-center">Teacher only.</p>;
  const save = async () => { setMsg(""); try { await saveSettings(v); setMsg("Saved."); } catch { setMsg("Could not save. Settings rules may not be published yet."); } };
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const c = "mt-1 w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-base";
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-brand-muted">These fields are PUBLIC: shown on Home, footer and group pages. If you leave the number empty, the site falls back to the number in src/lib/contact.js. {DEMO && "DEMO: saved in this browser only."}</p>
      <label className="mt-4 block">WhatsApp number (digits only, with country code, no +)<input className={c} value={v.whatsapp} onChange={set("whatsapp")} inputMode="tel" /></label>
      <label className="mt-4 block">Instagram (link or @name)<input className={c} value={v.instagram} onChange={set("instagram")} /></label>
      <label className="mt-4 block">WhatsApp Community Link (https://chat.whatsapp.com/...)<input className={c} value={v.communityLink} onChange={set("communityLink")} /></label>
      <Link to="/teacher/edit-sessions" className="mt-6 block rounded-2xl border-2 border-[#0E3A6E] p-4 text-center text-lg font-semibold text-[#0F2A44]">Edit sessions</Link>
      <button type="button" onClick={save} className="mt-5 rounded-full bg-[#0E3A6E] px-7 py-3 font-semibold text-white">Save</button>
      {msg && <p className="mt-3 text-sm">{msg}</p>}
    </div>);
}
