// Adaptive placement bank v2. Written by the build team in CEFR style (own items, nothing copied from Cervantes/DELE/SIELE).
// UNREVIEWED by a Spanish teacher. Type: voc, syn, cor, gra, lis. a = index of the right option.
export const TIER_LIST = ["A1", "A2", "B1"];
export const MAX_FAILS = 3;
const LIS = {
  A1: "Hola, me llamo Laura. Tengo veinticinco años y vivo en Madrid. Trabajo en un banco.",
  A2: "El sábado pasado fui al mercado con mi hermana. Compramos frutas y pan. Después comimos en un restaurante pequeño y volvimos a casa a las seis.",
  B1: "Hace dos años me mudé a Valencia por trabajo. Al principio me costó adaptarme, pero ahora me encanta la ciudad. Si pudiera, no volvería a vivir en un sitio más grande.",
};
export const BANK = {
  A1: [
    { t: "voc", q: "¿Cuál es una fruta?", o: ["manzana", "mesa", "camisa"], a: 0 },
    { t: "voc", q: "Bebo café en una ___.", o: ["silla", "taza", "puerta"], a: 1 },
    { t: "syn", q: "Alegre = ?", o: ["Triste", "Enojado", "Feliz"], a: 2 },
    { t: "cor", q: "¿Cuál es la frase correcta?", o: ["Yo soy 20 años", "Yo tengo 20 años", "Yo estoy 20 años"], a: 1 },
    { t: "gra", q: "Ella ___ en El Cairo.", o: ["vive", "vivo", "viven"], a: 0 },
    { t: "gra", q: "Nosotros ___ estudiantes.", o: ["es", "soy", "somos"], a: 2 },
    { t: "lis", s: LIS.A1, q: "¿Cuántos años tiene Laura?", o: ["treinta", "veinticinco", "veinte"], a: 1 },
    { t: "lis", s: LIS.A1, q: "¿Dónde vive Laura?", o: ["Madrid", "Barcelona", "Sevilla"], a: 0 },
  ],
  A2: [
    { t: "voc", q: "Para viajar en avión necesitas un ___.", o: ["plato", "billete", "cuaderno"], a: 1 },
    { t: "voc", q: "Cuando me duele la cabeza, tomo una ___.", o: ["pastilla", "maleta", "llave"], a: 0 },
    { t: "syn", q: "Rápido = ?", o: ["lento", "pesado", "veloz"], a: 2 },
    { t: "cor", q: "¿Cuál es la frase correcta?", o: ["Ayer voy al cine con mis amigos", "Ayer iré al cine con mis amigos", "Ayer fui al cine con mis amigos"], a: 2 },
    { t: "gra", q: "Cuando era niño, ___ en el campo.", o: ["vivía", "viví", "viviré"], a: 0 },
    { t: "gra", q: "Mañana ___ a mi abuela.", o: ["visité", "voy a visitar", "visitaba"], a: 1 },
    { t: "lis", s: LIS.A2, q: "¿Con quién fue al mercado?", o: ["con un amigo", "con su madre", "con su hermana"], a: 2 },
    { t: "lis", s: LIS.A2, q: "¿A qué hora volvieron a casa?", o: ["a las seis", "a las ocho", "a las tres"], a: 0 },
  ],
  B1: [
    { t: "voc", q: "Una persona que habla poco es ___.", o: ["ruidosa", "callada", "generosa"], a: 1 },
    { t: "voc", q: "Me gustaría ___ un trabajo en el extranjero.", o: ["perder", "olvidar", "conseguir"], a: 2 },
    { t: "syn", q: "Imprescindible = ?", o: ["necesario", "opcional", "raro"], a: 0 },
    { t: "cor", q: "¿Cuál es la frase correcta?", o: ["Si tendría más tiempo, viajaría más", "Si tuviera más tiempo, viajaría más", "Si tengo más tiempo, viajaría más"], a: 1 },
    { t: "gra", q: "Es importante que tú ___ a tiempo.", o: ["llegas", "llegarás", "llegues"], a: 2 },
    { t: "gra", q: "Si hubiera estudiado más, ___ el examen.", o: ["aprobaría", "habría aprobado", "aprobé"], a: 1 },
    { t: "lis", s: LIS.B1, q: "¿Por qué se mudó a Valencia?", o: ["por trabajo", "por estudios", "por su familia"], a: 0 },
    { t: "lis", s: LIS.B1, q: "¿Qué piensa ahora de la ciudad?", o: ["no le gusta", "le encanta", "le da igual"], a: 1 },
  ],
};
export const TYPE_LABEL = { voc: "Vocabulario", syn: "Sinónimos", cor: "Corrección", gra: "Gramática", lis: "Comprensión auditiva" };
// tiers: [{tier, c (correct), n (answered), fails, passed}]
export function placeSub(tiers) {
  const g = (t) => tiers.find((x) => x.tier === t);
  const a1 = g("A1"), a2 = g("A2"), b1 = g("B1");
  if (!a1?.passed) return a1 && a1.c <= 2 ? "A1.1" : "A1.2";
  if (!a2?.passed) return a2 && a2.c <= 1 ? "A1.3" : "A2.1";
  if (!b1?.passed) return b1 && b1.c <= 1 ? "A2.3" : "B1.1";
  return b1.c >= 8 ? "B1.3" : b1.c === 7 ? "B1.2" : "B1.1";
}
