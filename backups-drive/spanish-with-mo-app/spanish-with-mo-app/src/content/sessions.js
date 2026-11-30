export const LEVELS = [
  {
    code: "A1",
    name: "Principiante",
    sessions: 12,
    blurb: "Primeras conversaciones, presente y vocabulario esencial.",
  },
  {
    code: "A2",
    name: "Elemental",
    sessions: 12,
    blurb: "Pasado, rutinas y situaciones cotidianas con seguridad.",
  },
  {
    code: "B1.1",
    name: "Intermedio",
    sessions: 12,
    blurb: "Opiniones, hipótesis y decisiones con condicional.",
  },
  {
    code: "B2",
    name: "Avanzado",
    sessions: 12,
    blurb: "Argumentación, matices y discurso extenso.",
  },
];

export const SESSIONS = [
  {
    slug: "b11-01",
    level: "B1.1",
    number: 1,
    title: "Presente y hábitos que nos definen",
    grammar: "Presente · perífrasis",
    status: "published",
    date: "2026-11-11",
  },
  {
    slug: "b11-02",
    level: "B1.1",
    number: 2,
    title: "Planes, promesas y futuro",
    grammar: "Futuro simple · ir a + infinitivo",
    status: "published",
    date: "2026-11-18",
  },
  {
    slug: "b11-03",
    level: "B1.1",
    number: 3,
    title: "Decisiones, oportunidades y arrepentimientos",
    grammar: "Condicional simple + compuesto",
    status: "new",
    date: "2026-11-25",
  },
  {
    slug: "b11-04",
    level: "B1.1",
    number: 4,
    title: "¿Qué habrías hecho tú?",
    grammar: "Pluscuamperfecto de subjuntivo",
    status: "soon",
    date: "2026-12-02",
  },
];

export const METHOD_STEPS = [
  { step: "01", title: "Vídeo", text: "Material auténtico: entrevistas, humor e historias breves." },
  { step: "02", title: "Escucha", text: "Comprensión general y después detalles concretos." },
  { step: "03", title: "Frase", text: "Una frase real del vídeo se convierte en la regla." },
  { step: "04", title: "Test", text: "Práctica guiada con corrección inmediata." },
  { step: "05", title: "Comunicación", text: "Hablas tú: decisión, consejo y experiencia propia." },
];

export const getSession = (slug) => SESSIONS.find((s) => s.slug === slug);
