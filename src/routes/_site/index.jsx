import { createFileRoute, Link } from "@tanstack/react-router";
import { setJoin } from "@/lib/joinFlag";
import TestSoon from "@/components/TestSoon";
import { ArrowRight, ArrowUpRight, Mic, PlayCircle, Sparkles } from "lucide-react";
import ContactButtons from "@/components/ContactButtons";
import SessionCover from "@/components/SessionCover";
import { LEVELS_HEADER, METHOD_STEPS, SESSIONS } from "@/content/sessions";
import LevelCards from "@/components/LevelCards";
import GroupsActive from "@/components/GroupsActive";
import Community from "@/components/Community";
import PricingBoxes from "@/components/PricingBoxes";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Spanish with Mo · Aprende español para decidir y contar tu historia" },
      {
        name: "description",
        content:
          "Academia de español en vivo por Zoom, niveles A1 a B1. Cada sesión incluye un libro interactivo, vídeos auténticos y seguimiento privado del profesor.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const featured = SESSIONS.find((s) => s.status === "new");

  return (
    <div className="bg-brand-ink">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grain opacity-70" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-16 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:px-8 lg:pb-24 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-brand-surface px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-brand-cream/80">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-amber" />
              B1.1 · Sesión 03 disponible
            </span>

            <h1 className="mt-7 font-display text-[2.6rem] leading-[1.05] tracking-[-0.015em] text-brand-cream sm:text-6xl lg:text-[4rem]">
              Habla español para
              <span className="relative mx-2 inline-block">
                <span className="relative z-10 text-[#8A6D12]">decidir</span>
                <span className="absolute inset-x-0 bottom-1 z-0 h-3 bg-brand-amber/20" />
              </span>
              , opinar y contar lo que viviste.
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-brand-muted sm:text-base">
              Un aula en vivo por Zoom con un libro interactivo para cada sesión. Vídeos auténticos,
              gramática que sale de la conversación y un panel privado donde tu profesor sigue tu progreso.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/login"
                onClick={setJoin}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-amber px-6 py-3.5 text-sm font-medium text-[#0F2A44] transition-transform hover:-translate-y-0.5"
                data-testid="hero-reservar"
              >
                Únete · Join
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#metodo"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-line px-6 py-3.5 text-sm font-medium text-brand-cream transition-colors hover:bg-black/5"
              >
                Conocer el método
              </a>
            </div>
            

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-[11px] uppercase tracking-[0.18em] text-brand-muted">
              <span>120 min por sesión</span>
              <span className="h-1 w-1 rounded-full bg-brand-muted/50" />
              <span>9 secciones</span>
              <span className="h-1 w-1 rounded-full bg-brand-muted/50" />
              <span>A1 → B1</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[22rem] lg:max-w-none">
            <div className="absolute -left-3 top-6 z-20 -rotate-3 rounded-full bg-brand-amber px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#0F2A44] shadow-lg">
              Nueva sesión
            </div>
            <SessionCover
              number={featured.number}
              level={featured.level}
              title={featured.title}
              grammar={featured.grammar}
              className="rounded-[1.6rem]"
            />
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-brand-line bg-brand-surface px-4 py-3">
              <div className="flex items-center gap-2.5">
                <PlayCircle className="h-5 w-5 text-[#8A6D12]" />
                <div>
                  <p className="text-xs font-medium text-brand-cream">Vídeo + práctica guiada</p>
                  <p className="text-[11px] text-brand-muted">Easy Spanish · entrevistas reales</p>
                </div>
              </div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-brand-teal">B1.1</span>
            </div>
          </div>
        </div>
      </section>

      <GroupsActive />
      <PricingBoxes />
      <Community />

      <section id="niveles" className="border-y border-brand-line bg-brand-surface/40">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-brand-muted">El recorrido</p>
              <h2 className="mt-3 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
                Tres niveles, una misma forma de aprender
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-brand-muted">{LEVELS_HEADER}</p>
          </div>
          <div className="mt-10"><LevelCards /></div>
        </div>
      </section>

      <section id="metodo" className="bg-brand-ink">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-brand-muted">El método</p>
              <h2 className="mt-3 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
                Cada vídeo se convierte en una clase completa
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-brand-muted">
                No vemos vídeos para rellenar tiempo. Cada escena tiene una tarea de escucha, una frase
                que se convierte en gramática y una producción tuya al final.
              </p>
              <div className="mt-8 flex items-center gap-4 rounded-2xl border border-brand-line bg-brand-surface/70 p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-teal/15">
                  <Mic className="h-5 w-5 text-brand-teal" />
                </span>
                <div>
                  <p className="text-sm font-medium text-brand-cream">Tu voz queda registrada</p>
                  <p className="mt-0.5 text-xs text-brand-muted">
                    Grabas, escuchas y reenvías. El profesor comenta en privado.
                  </p>
                </div>
              </div>
            </div>

            <ol className="space-y-1">
              {METHOD_STEPS.map((step) => (
                <li
                  key={step.step}
                  className="group flex items-start gap-5 border-b border-brand-line py-5 last:border-0"
                >
                  <span className="mt-1 font-mono text-[11px] tracking-widest text-[#8A6D12]">
                    {step.step}
                  </span>
                  <div>
                    <p className="font-display text-xl text-brand-cream">{step.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

    </div>
  );
}
