import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Mic, PlayCircle, Sparkles } from "lucide-react";
import SessionCover from "@/components/SessionCover";
import { LEVELS, METHOD_STEPS, SESSIONS } from "@/content/sessions";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Spanish with Mo · Aprende español para decidir y contar tu historia" },
      {
        name: "description",
        content:
          "Academia de español en vivo por Zoom, niveles A1 a B2. Cada sesión incluye un libro interactivo, vídeos auténticos y seguimiento privado del profesor.",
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
                <span className="relative z-10 text-brand-amber">decidir</span>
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
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-amber px-6 py-3.5 text-sm font-medium text-brand-ink transition-transform hover:-translate-y-0.5"
              >
                Entrar a mi clase
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#metodo"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-line px-6 py-3.5 text-sm font-medium text-brand-cream transition-colors hover:bg-white/5"
              >
                Conocer el método
              </a>
              <a
                href="https://us05web.zoom.us/j/86912833622?pwd=VOQaQWpV4R7xSZfl3PwGH41Ce8oyiT.1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2d8cff] px-6 py-3.5 text-sm font-medium text-white"
              >
                Abrir Zoom
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-[11px] uppercase tracking-[0.18em] text-brand-muted">
              <span>120 min por sesión</span>
              <span className="h-1 w-1 rounded-full bg-brand-muted/50" />
              <span>9 secciones</span>
              <span className="h-1 w-1 rounded-full bg-brand-muted/50" />
              <span>A1 → B2</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[22rem] lg:max-w-none">
            <div className="absolute -left-3 top-6 z-20 -rotate-3 rounded-full bg-brand-amber px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-brand-ink shadow-lg">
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
                <PlayCircle className="h-5 w-5 text-brand-amber" />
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

      <section id="niveles" className="border-y border-brand-line bg-brand-surface/40">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-brand-muted">El recorrido</p>
              <h2 className="mt-3 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
                Cuatro niveles, una misma forma de aprender
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-brand-muted">
              Cada nivel tiene doce sesiones de dos horas. Avanzas cuando puedes usar lo aprendido,
              no cuando terminas una lista de ejercicios.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEVELS.map((level) => {
              const active = level.code === "B1.1";
              return (
                <div
                  key={level.code}
                  className={`group relative overflow-hidden rounded-2xl border p-6 transition-all hover:-translate-y-1 ${
                    active
                      ? "border-brand-amber/40 bg-brand-amber/10"
                      : "border-brand-line bg-brand-surface/60 hover:border-brand-line/80"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`font-display text-4xl leading-none ${active ? "text-brand-amber" : "text-brand-cream/70"}`}>
                      {level.code}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-brand-muted">
                      {level.sessions} sesiones
                    </span>
                  </div>
                  <p className="mt-6 text-sm font-medium text-brand-cream">{level.name}</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-brand-muted">{level.blurb}</p>
                  {active && (
                    <span className="mt-5 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-brand-amber">
                      En curso <ArrowUpRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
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
                  <span className="mt-1 font-mono text-[11px] tracking-widest text-brand-amber">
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

      <section id="sesiones" className="border-y border-brand-line bg-brand-surface/30">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-brand-teal">B1.1 · Intermedio</p>
              <h2 className="mt-3 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
                Decisiones, oportunidades y arrepentimientos
              </h2>
            </div>
            <Link
              to="/login"
              className="hidden shrink-0 items-center gap-1.5 text-sm text-brand-amber hover:underline sm:inline-flex"
            >
              Ver mis sesiones <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SESSIONS.map((session) => (
              <div key={session.slug} className="group">
                <div className="relative">
                  <SessionCover
                    number={session.number}
                    level={session.level}
                    title={session.title}
                    grammar={session.grammar}
                    compact
                    className={session.status === "soon" ? "opacity-40" : ""}
                  />
                  {session.status === "new" && (
                    <span className="absolute -top-2 left-3 rounded-full bg-brand-amber px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-brand-ink">
                      Nueva sesión
                    </span>
                  )}
                  {session.status === "soon" && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-brand-ink/70 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-brand-cream/80 backdrop-blur">
                      Próximamente
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm font-medium text-brand-cream">{session.title}</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-brand-muted">
                  Sesión {String(session.number).padStart(2, "0")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 lg:px-8 lg:py-20">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[1.75rem] border border-brand-line bg-brand-surface px-7 py-14 text-brand-cream sm:px-12 lg:py-16">
          <svg
            className="pointer-events-none absolute -bottom-24 -right-16 h-[26rem] w-[26rem] opacity-40"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            {[50, 74, 98].map((r) => (
              <circle key={r} cx="100" cy="100" r={r} fill="none" stroke=" #E2A651" strokeOpacity="0.3" />
            ))}
          </svg>
          <div className="relative max-w-xl">
            <Sparkles className="h-6 w-6 text-brand-amber" />
            <h2 className="mt-5 font-display text-3xl leading-tight sm:text-4xl">
              El acceso es por invitación
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-brand-muted">
              Las clases son grupos pequeños. Pide acceso con tu correo, cuéntanos tu nivel y Mo te
              añade al aula con tu cuenta.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/join"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-amber px-6 py-3.5 text-sm font-medium text-brand-ink transition-transform hover:-translate-y-0.5"
              >
                Pedir acceso <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full border border-brand-line px-6 py-3.5 text-sm font-medium text-brand-cream transition-colors hover:bg-white/5"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
