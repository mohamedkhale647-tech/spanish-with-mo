// V7.1 content: ONLY what the owner supplied (4 questions, 2 verified videos). Nothing invented.
// bank_total declared 270 (3 models x 90) but the supplied JSON holds 4 questions, all model A. Missing slots stay "na".
export const SKILLS = ["Lectura", "Auditiva", "Escritura", "Habla", "Interacción"];
export const BANK = [
  { id: "A-A1.1-L-001", model: "A", level: "A1.1", skill: "Lectura", question_ES: "¿Qué quiere el hombre?", question_help_AR: "الراجل عايز ايه؟", options_ES: ["Un café con leche", "Un té", "Un agua", "No sé"], correct: 0, explanation_ES: "Dice: Quiero un café con leche", explanation_help_AR: "قال: عايز قهوة باللبن", difficulty_provisional: 1, cefr_descriptor: "A1: Can understand very short, simple texts", gap_if_wrong: "A1.1 Sesión 4 - Vocabulario café" },
  { id: "A-A1.1-L-002", model: "A", level: "A1.1", skill: "Lectura", question_ES: "Lee: 'Hola, me llamo Carlos. Tengo 20 años.' ¿Cuántos años tiene Carlos?", question_help_AR: "كارلوس عنده كام سنة؟", options_ES: ["20 años", "30 años", "10 años", "No sé"], correct: 0, explanation_ES: "Dice: Tengo 20 años", explanation_help_AR: "قال: عندي 20 سنة", difficulty_provisional: 1, cefr_descriptor: "A1: Can understand very short, simple texts", gap_if_wrong: "A1.1 Sesión 1 - Saludos / Números" },
  { id: "A-A2.1-G-001", model: "A", level: "A2.1", skill: "Interacción", question_ES: "- ¿Quedamos mañana? - ...", question_help_AR: "هنتقابل بكرة؟ - ترد تقول ايه؟", options_ES: ["¡Claro! ¿A qué hora?", "Yo soy 20 años", "Me gusta el café", "No sé"], correct: 0, explanation_ES: "Respuesta natural para quedar: ¡Claro! ¿A qué hora?", explanation_help_AR: "الرد الطبيعي: أكيد! الساعة كام؟", difficulty_provisional: 2, cefr_descriptor: "A2: Can interact in simple routine tasks", gap_if_wrong: "A2.1 Sesión 2 - Quedar / Planes" },
  { id: "A-B1.1-G-001", model: "A", level: "B1.1", skill: "Interacción", question_ES: "- Si tuvieras dinero, ¿qué harías? - ...", question_help_AR: "لو معاك فلوس هتعمل ايه؟", options_ES: ["Viajaría a España", "Viajo a España", "Voy a España", "No sé"], correct: 0, explanation_ES: "Si + imperfecto subjuntivo + condicional: Si tuviera, viajaría", explanation_help_AR: "لو + ماضي + كنت هسافر", difficulty_provisional: 3, cefr_descriptor: "B1: Can express hypothetical situations", gap_if_wrong: "B1.1 Sesión 1 - Condicional / Si + subjuntivo" },
];
export const VIDEOS = [
  { id: "v0cpihfj1xs", title: "José Mota - Espacio vital", level: "A1", verified: true, embed: "https://www.youtube-nocookie.com/embed/v0cpihfj1xs", questions: [
    { type: "Comprensión", q: "¿Qué hace el hombre?", o: ["Invade el espacio vital", "Duerme", "Come", "No sé"], c: 0 },
    { type: "Significado", q: "¿Qué significa 'espacio vital'?", o: ["Tu espacio personal", "Tu casa", "Tu coche", "No sé"], c: 0 },
    { type: "Qué se dijo", q: "Escribe la frase que escuchaste", text: true },
  ] },
  { id: "1jCOJNiFlmg", title: "El camino del pequeño guerrero", level: "C1", verified: true, embed: "https://www.youtube-nocookie.com/embed/1jCOJNiFlmg", questions: [
    { type: "Comprensión", q: "¿Qué aprende Marc?", o: ["Qué es el coraje de verdad", "A cocinar", "A dormir", "No sé"], c: 0 },
    { type: "Significado", q: "¿Qué significa 'coraje de verdad'?", o: ["Valentía real", "Miedo", "Tristeza", "No sé"], c: 0 },
    { type: "Qué se dijo", q: "¿Dijo que Jake es marine?", o: ["Sí", "No", "No sé"], c: 0 },
  ] },
  { id: null, title: "Vengadores Doomsday - PENDIENTE", level: "B1", verified: false, questions: [] },
  { id: null, title: "Plex / Sánchez y Feijóo - PENDIENTE", level: "C1", verified: false, questions: [] },
];
