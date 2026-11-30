import { createFileRoute, Link } from "@tanstack/react-router";
import { setJoin } from "@/lib/joinFlag";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_site/join")({
  head: () => ({
    meta: [
      { title: "Pedir acceso · Spanish with Mo" },
      {
        name: "description",
        content: "Solicita acceso al aula de español: grupos pequeños, clases en vivo por Zoom y libro interactivo.",
      },
    ],
  }),
  component: JoinPage,
});

const LEVELS = ["A1", "A2", "B1.1", "B1.2", "No lo sé"];

function JoinPage() {
  const [form, setForm] = useState({ full_name: "", email: "", level: "B1.1", goal: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setError("");
    try {
      await base44.entities.AccessRequest.create({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        level: form.level,
        goal: form.goal.trim(),
        status: "new",
      });
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError("No se pudo enviar la solicitud. Inténtalo otra vez.");
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-20">
      <div>
        <p className="text-[10px] uppercase tracking-[0.28em] text-brand-muted">Acceso al aula</p>
        <h1 className="mt-3 font-display text-4xl leading-[1.08] text-brand-cream sm:text-5xl">
          Grupos pequeños, invitación personal.
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-brand-cream/70">
          Cuéntame tu nivel y qué quieres conseguir. Te escribo con el horario del grupo que mejor
          encaja y activo tu correo para entrar al Student Book.
        </p>

        <ul className="mt-8 space-y-3 text-sm text-brand-cream/80">
          {[
            "Dos horas en vivo por Zoom cada semana.",
            "Libro interactivo con vídeos reales y práctica.",
            "Seguimiento individual desde tu panel.",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-brand-line bg-brand-surface p-6 sm:p-8">
        <p className="text-[10px] uppercase tracking-[0.22em] text-[#8A6D12]">Por ahora</p>
        <h2 className="mt-3 font-display text-2xl text-brand-cream">Mo te da tu código personal</h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-muted">
          Esta página todavía no recibe solicitudes: no se guarda ningún dato. Cuando Mo te dé tu código, entra con él y con tu cuenta de Google.
        </p>
        <Link to="/login" onClick={setJoin} className="mt-6 inline-flex rounded-full bg-brand-amber px-5 py-3 text-sm font-medium text-[#0F2A44]">Ir a entrar</Link>
      </div>
    </div>
  );
}
