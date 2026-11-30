import { useEffect, useState } from "react";
import { getSettings } from "@/lib/swm";
import { useT } from "@/lib/i18n";
import { getWhatsAppUrl } from "@/lib/contact";

export function useContact() {
  const [s, setS] = useState(null);
  useEffect(() => { getSettings().then(setS); }, []);
  return s;
}
// Three separate channels, each opens its own app. WhatsApp shows only when the owner has set his number in Studio > Settings (never hardcoded).
const GREEN = "inline-flex items-center justify-center rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#0F2A44] hover:brightness-95";
// Separate "ask" button. Never used for Reservar.
export function AskWhatsApp({ label, msg = "Hola Mo, tengo una pregunta antes de reservar", className = "" }) {
  const s = useContact(); const { t } = useT();
  const wa = s ? getWhatsAppUrl(msg, s.whatsapp) : null;
  if (!wa) return null;
  return <a href={wa} target="_blank" rel="noreferrer" className={GREEN + " " + className} data-testid="ask-wa">{label || t("Preguntar por WhatsApp")}</a>;
}
export default function ContactButtons({ className = "", waLabel }) {
  const s = useContact(); const { t } = useT();
  if (!s) return null;
  const wa = getWhatsAppUrl(undefined, s.whatsapp) || "";
  const ig = /^https?:\/\//.test(s.instagram || "") ? s.instagram : s.instagram ? "https://instagram.com/" + s.instagram.replace(/^@/, "") : "";
  const mail = s.email ? `mailto:${s.email}?subject=${encodeURIComponent("Spanish with Mo")}` : "";
  const b = "inline-flex items-center justify-center rounded-full border border-[#0F2A44]/30 px-5 py-2.5 text-sm font-semibold text-[#0F2A44] hover:bg-[#0F2A44]/5";
  return (
    <div className={"flex flex-wrap gap-2 " + className} data-testid="contact-buttons">
      {mail && <a href={mail} className={b}>Email</a>}
      {wa && <a href={wa} target="_blank" rel="noreferrer" className={GREEN} data-testid="wa-btn">{waLabel || "WhatsApp"}</a>}
      {ig && <a href={ig} target="_blank" rel="noreferrer" className={b}>Instagram</a>}
    </div>
  );
}
