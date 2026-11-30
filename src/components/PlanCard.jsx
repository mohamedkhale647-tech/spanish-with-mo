import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { getMyPlan } from "@/lib/plan";
const fmt = (d) => (d ? `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}` : "—");
export default function PlanCard() {
  const { profile } = useAuth();
  const [p, setP] = useState(undefined);
  useEffect(() => { getMyPlan(profile).then(setP); }, [profile]);
  return (
    <section data-testid="plan-card" className="rounded-3xl border border-brand-line bg-white p-5 sm:p-6">
      <h3 className="font-display text-lg text-brand-cream">Mi plan</h3>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-brand-muted">Grupo</dt><dd>{profile?.group || "—"}</dd></div>
        <div className="flex justify-between"><dt className="text-brand-muted">Nivel</dt><dd>{profile?.level || "—"}</dd></div>
        <div className="flex justify-between"><dt className="text-brand-muted">Vence</dt><dd>{fmt(p?.expiryDate)}</dd></div>
      </dl>
    </section>
  );
}
