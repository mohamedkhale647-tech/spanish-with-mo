// DRAFT placement bank. Questions written by an AI, NOT reviewed by Mo or any teacher. Needs his review before real use.
// Tiers 1..9 = A1.1 to B1.3. Correct answer is the FIRST option in this file; the test shuffles.
export const TIERS = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3"];
const T = (...rows) => rows.map(([q, ...o]) => ({ q, o }));
export const BANK = {
1: T(["___ María. ¿Y tú?","Me llamo","Te llamas","Se llama","Nos llamamos"],["Yo ___ de Egipto.","soy","es","son","eres"],["¿Cómo ___?","te llamas","llamas te","se llama","me llamo"],["Buenos ___, ¿cómo estás?","días","noche","tardes","mañana"],["Yo ___ 20 años.","tengo","soy","estoy","he"],["Esto es ___ libro.","un","una","los","las"]),
2: T(["¿Dónde ___ la biblioteca?","está","es","son","estoy"],["Mi hermano ___ en El Cairo.","vive","vivo","viven","vivir"],["Hoy ___ lunes.","es","está","son","estoy"],["Me gusta ___ fútbol.","el","la","los","un"],["Nosotros ___ españoles.","somos","estamos","son","es"],["¿___ hermanos tienes?","Cuántos","Qué","Cuál","Dónde"]),
3: T(["Ella ___ en una oficina.","trabaja","trabajo","trabajan","trabajar"],["Nosotros ___ pizza los viernes.","comemos","como","comen","comer"],["¿A qué hora ___ tú?","te levantas","me levanto","se levanta","levantas"],["Hay ___ libros en la mesa.","unos","un","una","el"],["Mi casa está al lado ___ parque.","del","de","a","en"]),
4: T(["Ayer yo ___ mucho.","estudié","estudio","estudiar","estudiaré"],["Mañana ___ a la playa.","voy","fui","iba","ir"],["Cuando era niño, ___ mucho.","jugaba","juego","jugué","jugar"],["Tengo que ___ mañana temprano.","levantarme","me levanto","levantar","levantado"],["¿___ has estado en España?","Alguna vez","Siempre","Nunca vez","Cada vez"]),
5: T(["Si tengo tiempo, ___ a verte.","iré","fui","iba","ir"],["Llevo una hora ___ por ti.","esperando","esperar","espero","esperado"],["No me ___ nada de eso.","dijiste","dices","decir","dirás"],["Voy a ___ el examen mañana.","hacer","hago","hice","haciendo"],["Hace frío, ___ la ventana.","cierra","cerrar","cierras","cerrado"],["Me duele ___ cabeza.","la","el","una","los"]),
6: T(["De niño, ___ al pueblo cada verano.","iba","fui","voy","iré"],["¿Has ___ ya la cena?","hecho","hacido","hacer","hice"],["Tengo más libros ___ tú.","que","de","como","a"],["No hay ___ en la nevera.","nada","algo","nadie","ninguno"],["Voy a ___ una pregunta.","hacerte","hacer te","te hacer","hago"]),
7: T(["Me dijo que ___ cuando llegara.","me llamaría","me llama","me llamo","llamar"],["Si ___ más dinero, viajaría.","tuviera","tengo","tendré","tenía"],["Llevo dos años ___ español.","estudiando","estudiar","estudio","estudiado"],["No es que no ___, es que no puedo.","quiera","quiero","querré","quería"],["Busco a alguien que ___ español.","hable","habla","hablar","hablado"],["Te dije que no ___ eso.","hicieras","haces","hacer","has hecho"]),
8: T(["Por mucho que ___, no lo consigo.","lo intente","lo intento","intentar","intenta"],["Cuando ___, te aviso.","termine","termino","terminaré","terminar"],["Me alegro de que ___ venido.","hayas","has","habías","haber"],["Es importante que ___ a tiempo.","llegues","llegas","llegar","llegarás"],["No creo que ___ mañana.","llueva","llueve","llover","lloverá"]),
9: T(["Mientras ___ el semáforo, vimos el accidente.","esperábamos","esperamos","esperaremos","esperar"],["Es una persona ___ todos admiran.","a quien","quien","donde","cuyo"],["No he visto a Pedro ___ el lunes.","desde","de","por","hasta"],["Me gustaría que ___ más tiempo libre.","tuviéramos","tenemos","tendremos","tener"],["El informe ___ por el director ayer.","fue enviado","ha enviado","envió","enviando"]),
10: T(["Habría venido si me ___ avisado.","hubieras","has","habrías","hubiera sido"],["No es que ___, es que no me apetece.","no pueda","no puedo","no poder","poder"],["Por más que ___, no cambió.","insistiera","insiste","insistir","insistirá"],["Me pidió que le ___ el informe.","enviara","envía","enviar","enviado"],["Dudo que ___ la verdad.","diga","dice","dirá","decir"]),
11: T(["Espero que para entonces ya ___ el proyecto.","hayan terminado","han terminado","terminan","terminarían"],["Si no ___ llegado tarde, lo habríamos visto.","hubiéramos","hemos","habríamos","haber"],["No conozco a nadie que ___ eso.","sepa hacer","sabe hacer","saber hacer","sabrá"],["Te habría llamado de ___ que tenías el teléfono.","haber sabido","saber","sabido","sabiendo"]),
12: T(["Ojalá ___ más tiempo ayer.","hubiera tenido","tuve","tenía","he tenido"],["Se comportó como si no ___ nada.","hubiera pasado","ha pasado","pasó","pasará"],["Fue el director quien ___ la decisión.","tomó","tomé","tomaron","tomar"],["Por muy cansado que ___, siempre sonríe.","esté","está","estar","estará"],["Me sorprendió que no ___ nadie.","hubiera","había","hay","habrá"]),
};
export const BANK_SIZE = Object.values(BANK).reduce((n, a) => n + a.length, 0);
export const PER_TIER = [1,1,1,1,2,1,1,2,1,1,2,1]; // 15 questions
export const MAX_SKIP_STREAK = 3;
export function buildTest() {
  const shuf = (a) => [...a].sort(() => Math.random() - 0.5);
  const out = [];
  for (let t = 1; t <= 12; t++) shuf(BANK[t]).slice(0, PER_TIER[t - 1]).forEach((x) => {
    const opts = shuf(x.o.map((text, i) => ({ text, ok: i === 0 })));
    out.push({ tier: t, q: x.q, o: opts.map((o) => o.text), a: opts.findIndex((o) => o.ok) });
  });
  return out;
}
// score /100 over all asked questions (unasked count as not correct). level = highest tier passed (>=2 of 3 correct) with no earlier failed tier.
// score /100 = correct / asked(15). level = highest sublevel t where >= 70% of the answers up to t are correct (unanswered count as wrong).
export function grade(test, answers) {
  const correct = answers.filter((x) => x.correct).length;
  const score = Math.round((correct / test.length) * 100);
  let level = 0;
  for (let t = 1; t <= 12; t++) {
    const asked = test.filter((q) => q.tier <= t).length;
    const ok = answers.filter((x) => x.tier <= t && x.correct).length;
    if (ok / asked >= 0.7) level = t;
  }
  return { score, level: level ? TIERS[level - 1] : "A1.1", wrong: answers.filter((x) => !x.correct && !x.skipped).map((x) => `${TIERS[x.tier - 1]}: ${x.q}`), skipped: answers.filter((x) => x.skipped).length };
}
