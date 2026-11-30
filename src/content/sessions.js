export const LEVELS = [
  { code: "A1", name: "Principiante", subs: ["A1.1", "A1.2", "A1.3"], blurb: "Primeras conversaciones, presente y vocabulario esencial." },
  { code: "A2", name: "Elemental", subs: ["A2.1", "A2.2", "A2.3"], blurb: "Pasado, rutinas y situaciones cotidianas con seguridad." },
  { code: "B1", name: "Intermedio", subs: ["B1.1", "B1.2", "B1.3"], blurb: "Opiniones, hipótesis y decisiones con condicional." },
];
export const SESSIONS_PER_SUB = 9;
export const LEVELS_HEADER = "Cada subnivel tiene 9 sesiones de dos horas. Avanzas cuando puedes usar lo aprendido, no cuando terminas una lista de ejercicios.";
// Existing real B1.1 material only. Every other session is an empty placeholder (no invented topics).
export const EXISTING = {
  // Titles are the h1 of each existing static page. Session 2 has no page, so it stays an empty placeholder.
  "B1.1": {
    // Static pages /es/b11-s1.html and /es/b11-s3.html are untouched but their content does not match these titles, so they are not linked until Mo confirms.
    1: { title: "Presente y hábitos que nos definen" },
    2: { title: "Planes, promesas y futuro" },
    3: { title: "¡Menudo desastre! Entrevista de trabajo" },
    4: { title: "Consejos, opiniones y soluciones", href: "/es/b11-s4.html" },
  },
};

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
    title: "¡Menudo desastre! Entrevista de trabajo",
    grammar: "Indefinido vs Imperfecto",
    status: "new",
    date: "2026-11-25",
  },
  {
    slug: "b11-04",
    level: "B1.1",
    number: 4,
    title: "Consejos, opiniones y soluciones",
    grammar: "Pendiente",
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
