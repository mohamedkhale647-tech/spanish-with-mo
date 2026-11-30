import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { watchGroups, bookSeat, seatsLeft } from "@/lib/seats";
import ContactButtons from "@/components/ContactButtons";
import Community from "@/components/Community";
import { useT } from "@/lib/i18n";
import { priceLabel } from "@/lib/priceLabel";
import { fmtDate, groupWhen } from "@/lib/dates";

export const Route = createFileRoute("/_site/g/$gid")({ head: () => ({ meta: [{ title: "Grupo · Spanish with Mo" }] }), component: Page });

const readTest = () => { try { return JSON.parse(localStorage.getItem("swm_test_done")); } catch { return null; } };
function Page() {
  const { gid } = Route.useParams(); const { t, lang } = useT();
  const [gs, setGs] = useState(null); const [booked, setBooked] = useState(""); const [err, setErr] = useState("");
  const test = readTest();
  useEffect(() => watchGroups(setGs), []);
  if (!gs) return <p className="py-16 text-center text-brand-muted">…</p>;
  const g = gs.find((x) => x.id === gid);
  if (!g) return <div className="py-16 text-center"><p className="text-brand-muted">{t("Grupo no encontrado.")}</p><Link to="/" className="underline">{t("Volver")}</Link></div>;
  const left = seatsLeft(g);
  const match = test && test.sub && g.level === test.sub;
  const book = async () => { setErr(""); try { await bookSeat(g.id, { name: test.name, email: test.email, level: test.sub }); setBooked(g.id); } catch (e) { setErr(e.message === "full" ? t("Ese grupo se acaba de llenar.") : e.message === "already" ? t("Ya tienes un lugar reservado.") : t("No se pudo reservar ahora.")); } };
  return (
    <div className="mx-auto max-w-xl px-5 py-12" data-testid="group-page">
      <Link to="/" className="text-sm text-brand-muted underline">← {t("Volver")}</Link>
      <div className="mt-3 rounded-2xl border border-brand-line bg-white p-6 shadow-sm">
        <p className="font-display text-4xl text-brand-cream">{g.level}</p>
        <p className="mt-3 text-lg text-brand-cream">{t("Empieza")}: {fmtDate(g.startDate, lang)}</p>
        <p className="text-base text-brand-muted">{groupWhen(g, lang)}</p>
        <p className={`mt-2 text-lg font-semibold ${left <= 2 ? "text-[#B3261E]" : "text-[#1F6B5E]"}`}>{left > 0 ? (left === 1 ? t("Queda 1 lugar") : t("Quedan {n} lugares", { n: left })) : t("Completo")}</p>
        <p className="mt-1 text-sm text-brand-muted">{priceLabel(g.level, t)}</p>
        <div className="mt-5 border-t border-brand-line pt-5" data-testid="booking-area">
          {booked ? <p className="font-semibold text-[#1F6B5E]">{t("Lugar reservado. Mo te escribe.")}</p>
            : left < 1 ? <p className="text-brand-muted">{t("Pronto abriremos otro grupo.")}</p>
            : !test ? (<><p className="text-base text-brand-cream">{t("Para reservar, primero haz la prueba de nivel.")}</p><Link to="/placement" search={{ g: g.id }} className="mt-3 inline-flex rounded-full bg-brand-amber px-6 py-3 text-base font-semibold text-[#0F2A44]" data-testid="do-test">{t("Hacer la prueba de nivel")}</Link></>)
            : match ? <button type="button" onClick={book} className="rounded-full bg-brand-amber px-6 py-3 text-base font-semibold text-[#0F2A44]" data-testid="book-btn">{t("Reservar mi lugar")}</button>
            : <p className="text-base text-brand-cream" data-testid="mismatch">{t("Tu nivel es {a}; este grupo es {b}. Habla con Mo para elegir el grupo correcto.", { a: test.sub, b: g.level })}</p>}
          {err && <p role="alert" className="mt-2 text-sm text-[#B3261E]">{err}</p>}
        </div>
        <p className="mt-4 text-xs text-brand-muted">{t("El pago se coordina por WhatsApp. No se paga en esta página.")}</p>
        <ContactButtons className="mt-4" />
      </div>
      <Community compact />
    </div>);
}
