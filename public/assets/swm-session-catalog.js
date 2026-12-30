/* D51: single owner for the published B1.1 session catalog.
   Loaded as a classic script by legacy shells and as a side-effect import
   by module consumers. It only publishes immutable catalog data; routing,
   authorization, scheduling and attendance stay with their existing owners. */
(function () {
  "use strict";
  var sessions = [
    { n: 1, t: "Anécdotas", slug: "b11-s01-anecdotas", summary: "Cuenta una anécdota real en pasado: qué te pasó, en qué orden y cómo terminó. Escucha, gramática, vídeo real y conversación para contarlo con tus palabras." },
    { n: 2, t: "Antes y ahora", slug: "b11-s02-antes-y-ahora", summary: "Compara tu vida de antes con la de ahora: hábitos, barrio, trabajo y cambios. Habla de cómo era todo y de cómo es hoy." },
    { n: 3, t: "Metas y sueños", slug: "b11-s03-metas-y-suenos", summary: "Habla de tus metas y sueños: qué quieres conseguir, qué piensas hacer y qué te gustaría lograr en español." },
    { n: 4, t: "¿Qué harías tú?", slug: "b11-s04-harias-tu", summary: "Situaciones imaginarias y decisiones: qué harías tú, qué aconsejarías y por qué. Condicional para opinar y decidir hablando." },
    { n: 5, t: "Una oportunidad inesperada", slug: "b11-s05-oportunidad", summary: "Una oportunidad llega de repente: aceptarla o no, ventajas, riesgos y tu decisión final, contada y defendida en voz alta." },
    { n: 6, t: "Quiero que…", slug: "b11-s06-quiero-que", summary: "Pide, desea y aconseja a otros: quiero que…, te pido que…, es importante que…. El subjuntivo de influencia, paso a paso y hablando." },
    { n: 7, t: "Te recomiendo que…", slug: "b11-s07-te-recomiendo-que", summary: "Recomienda y aconseja como en la vida real: te recomiendo que…, es mejor que…. Consejos para estudiar, trabajar y vivir en español." },
    { n: 8, t: "Mi evaluación B1.1", slug: "b11-s08-evaluacion", summary: "Cierre del nivel: compruebas todo lo aprendido en B1.1 hablando, escuchando, leyendo y escribiendo, con tu nota y tus próximos pasos." }
  ];
  sessions.forEach(function (session) { Object.freeze(session); });
  globalThis.SWM_B11_SESSIONS = Object.freeze(sessions);
})();
