// B1.1 Sesion 04 - STUDENT BOOK. Text copied from the owner's message of 29 Nov 2026, 02:05 (spelling kept exactly as he wrote it).
// Contains NO answer keys and NO teacher guide. Those live only in Firestore ent_TeacherGuide (teacher-only).
export const S04 = {
  slug: "b11-04",
  level: "B1.1",
  number: "Sesion 04",
  title: "Decisiones, oportunidades y arrepentimientos",
  minutes: 120,
};

const L = (k) => ["A", "B", "C", "D"][k];
const mcq = (id, prompt, opts) => ({ type: "mcq", id, prompt, options: opts.map((t, i) => ({ k: L(i), t })) });

export const S04_SECTIONS = [
  {
    key: "empieza",
    n: 1,
    label: "Empieza aqui",
    screens: [
      {
        title: "Una decision puede cambiarlo todo.",
        blocks: [
          { type: "p", text: "A veces tenemos que tomar decisiones importantes: aceptar un trabajo, estudiar en otro pais, cambiar de ciudad o aprovechar una oportunidad. Pero que pasa cuando imaginamos otras posibilidades?" },
          { type: "open", id: "s4_e1", prompts: [
            "Has tenido alguna oportunidad importante en tu vida?",
            "Alguna vez has rechazado una oportunidad y despues te has arrepentido?",
            "Si pudieras cambiar una decision de tu pasado, cual cambiarias?",
            "Si manana recibieras una oferta para trabajar en Espana, que harias?",
          ] },
        ],
      },
      {
        title: "Elige tu respuesta",
        blocks: [
          { type: "mcqset", id: "s4_e2", questions: [
            { q: "Si recibieras una oferta de trabajo en Madrid, que harias?", options: ["La aceptaria inmediatamente.", "Lo pensaria antes de decidir.", "La rechazaria.", "Dependeria de las condiciones."] },
            { q: "Que es mas importante para ti?", options: ["Ganar mas dinero.", "Tener mas tiempo libre.", "Aprender y desarrollarme profesionalmente.", "Estar cerca de mi familia."] },
            { q: "Que frase expresa arrepentimiento?", options: ["Me gustaria viajar a Espana.", "Viajaria si tuviera dinero.", "Me habria gustado estudiar en el extranjero.", "Voy a viajar el proximo ano."] },
          ] },
        ],
      },
      {
        title: "Completa",
        blocks: [
          { type: "open", id: "s4_e3", prompts: [
            "Una oportunidad que me gustaria aprovechar es...",
            "Si pudiera cambiar algo de mi vida, cambiaria...",
            "Una decision que habria tomado de otra manera es...",
          ] },
        ],
      },
    ],
  },
  {
    key: "descubre",
    n: 2,
    label: "Descubre",
    screens: [
      {
        title: "UNA OPORTUNIDAD EN MADRID",
        blocks: [
          { type: "reading", lines: [
            "Lucia y Marta son amigas y trabajan en una empresa de marketing en El Cairo.",
            "Un lunes por la manana reciben un correo electronico de su empresa.",
            "La compania ha abierto un programa de desarrollo profesional en Madrid. Durante tres meses, algunos empleados podran trabajar con un equipo internacional, mejorar sus competencias y participar en varios proyectos.",
            "Lucia esta emocionada.",
            "-Me encantaria participar. Siempre he querido trabajar en un entorno internacional. Si tuviera la oportunidad, me iria a Madrid sin pensarlo demasiado.",
            "Marta, en cambio, tiene dudas.",
            "-A mi tambien me gustaria ir, pero ahora mismo tengo muchas responsabilidades familiares. Ademas, tendria que organizar mis gastos y buscar alojamiento.",
            "Lucia le responde:",
            "-Yo que tu, no descartaria la oportunidad. Podrias hablar con tu familia y preguntar si la empresa ofrece ayuda economica.",
            "Marta empieza a imaginar otras posibilidades.",
            "-Si tuviera mas tiempo para organizarme, aceptaria la oferta. Pero el plazo para presentar la solicitud termina esta semana.",
            "Al final, Marta decide no participar.",
            "Tres meses despues, descubre que las personas seleccionadas han trabajado en proyectos importantes y han conseguido nuevas oportunidades profesionales.",
            "Marta piensa:",
            "-Si hubiera presentado la solicitud, quiza habria conseguido una experiencia increible. Me habria gustado intentarlo, aunque no hubiera conseguido el puesto.",
            "Lucia le dice:",
            "-No puedes cambiar el pasado, pero puedes prepararte para la proxima oportunidad.",
            "Marta sonrie:",
            "-Tienes razon. La proxima vez no dejare pasar una oportunidad sin pensarlo bien.",
          ] },
        ],
      },
      {
        title: "Comprension",
        blocks: [
          { type: "mcqset", id: "s4_d1", questions: [
            { q: "Que oportunidad reciben?", options: ["Beca en Mexico.", "Programa profesional en Madrid.", "Trabajo permanente en Londres.", "Curso en linea."] },
            { q: "Por que Marta tiene dudas?", options: ["No le interesa extranjero.", "No habla espanol.", "Tiene responsabilidades y necesita organizar gastos.", "No quiere trabajar con otros."] },
            { q: "Que consejo le da Lucia?", options: ["Rechace inmediatamente.", "Hable con su familia y pregunte por ayuda economica.", "Cambie de empresa.", "Espere un ano."] },
            { q: "Que piensa Marta despues?", options: ["Habria sido interesante presentar la solicitud.", "Nunca volvera a trabajar.", "Madrid no es buena.", "No le gustan proyectos."] },
            { q: "Que expresa Si hubiera presentado la solicitud, quiza habria conseguido...?", options: ["Posibilidad real presente.", "Obligacion futura.", "Situacion hipotetica del pasado.", "Accion habitual."] },
          ] },
        ],
      },
      {
        title: "Preguntas personales",
        blocks: [
          { type: "open", id: "s4_d2", prompts: [
            "Entiendes la decision de Marta?",
            "Que habrias hecho tu?",
            "Crees que Lucia le ha dado un buen consejo?",
            "Que podria hacer Marta para prepararse?",
          ] },
        ],
      },
    ],
  },
  {
    key: "comprende",
    n: 3,
    label: "Comprende",
    screens: [
      {
        title: "Observa y descubre",
        blocks: [
          { type: "compare", cols: [
            { title: "Grupo A", lines: ["Si tengo tiempo, estudio espanol.", "Si tuviera mas tiempo, estudiaria espanol todos los dias.", "Si pudiera elegir, viviria en Madrid."] },
            { title: "Grupo B", lines: ["Si hubiera tenido tiempo, habria estudiado espanol.", "Si hubiera recibido la oferta, habria viajado a Madrid.", "Si hubiera sabido la informacion, habria tomado otra decision."] },
          ] },
        ],
      },
      {
        title: "Relaciona",
        blocks: [
          { type: "mcqset", id: "s4_c1", questions: [
            { q: "Si tuviera dinero, viajaria a Espana.", options: ["Hablo de situacion hipotetica presente o futura.", "Hablo de accion terminada en pasado."] },
            { q: "Si hubiera tenido dinero, habria viajado a Espana.", options: ["Hablo de hipotetica presente/futura.", "Hablo de hipotetica del pasado."] },
            { q: "Me habria gustado participar.", options: ["Expreso deseo relacionado con oportunidad pasada.", "Expreso plan seguro para manana."] },
            { q: "Yo que tu, aceptaria la oferta.", options: ["Doy un consejo.", "Describo experiencia pasada."] },
          ] },
        ],
      },
      {
        title: "Reflexion",
        blocks: [
          { type: "p", text: "Que cambia entre: Si tuviera otra oportunidad, la aprovecharia. VS Si hubiera tenido otra oportunidad, la habria aprovechado." },
          { type: "open", id: "s4_c2", prompts: ["Escribe tu hipotesis."] },
        ],
      },
    ],
  },
  {
    key: "gramatica",
    n: 4,
    label: "Taller de gramatica",
    screens: [
      { title: "A. Condicional simple", blocks: [
        { type: "list", title: "Usos", items: ["hipoteticas", "imaginar", "deseos", "consejos", "propuestas educadas"] },
        { type: "p", text: "Formacion: Infinitivo + ia, ias, ia, iamos, iais, ian." },
        { type: "p", text: "Ejemplo trabajar: trabajaria, trabajarias, trabajaria, trabajariamos, trabajariais, trabajarian." },
        { type: "p", text: "Irregulares: tener tendria, poder podria, hacer haria, decir diria, poner pondria, salir saldria, venir vendria, querer querria, saber sabria, haber habria." },
        { type: "list", title: "Ejemplos", items: ["Si tuviera mas dinero, viajaria a Espana.", "Si pudiera elegir, trabajaria desde casa.", "Si encontrara una oportunidad, la aprovecharia.", "Me gustaria estudiar en Madrid.", "Yo que tu, hablaria con el director."] },
      ] },
      { title: "B. Segunda condicional", blocks: [
        { type: "p", text: "Si + imperfecto de subjuntivo + condicional simple." },
        { type: "p", text: "Ejemplo: Si tuviera mas tiempo, estudiaria mas." },
        { type: "list", title: "Mas", items: ["Si viviera en Espana, practicaria espanol.", "Si ganara la loteria, ayudaria a mi familia.", "Si pudiera cambiar de trabajo, buscaria algo relacionado con mis intereses.", "Si no tuviera responsabilidades, viajaria durante un ano."] },
        { type: "note", text: "IMPORTANTE: NO decir Si tendria dinero, viajaria. Decir Si tuviera dinero, viajaria." },
      ] },
      { title: "C. Condicional compuesto", blocks: [
        { type: "p", text: "Haber en condicional + participio." },
        { type: "p", text: "yo habria estudiado, tu habrias estudiado, el habria estudiado, nosotros habriamos estudiado, vosotros habriais estudiado, ellos habrian estudiado." },
        { type: "list", title: "Ejemplos", items: ["Habria aceptado la oferta.", "Habriamos viajado a Madrid.", "Habria estudiado mas.", "Me habria gustado participar.", "Habria elegido otra opcion."] },
        { type: "p", text: "Participios: hacer hecho, decir dicho, escribir escrito, ver visto, poner puesto, volver vuelto, abrir abierto, resolver resuelto." },
      ] },
      { title: "D. Hipotesis del pasado", blocks: [
        { type: "p", text: "Si + pluscuamperfecto de subjuntivo + condicional compuesto." },
        { type: "p", text: "Ejemplo: Si hubiera tenido mas dinero, habria viajado a Espana." },
        { type: "list", title: "Mas", items: ["Si hubiera estudiado mas, habria aprobado.", "Si me hubieras avisado, habria ido contigo.", "Si hubieramos salido antes, habriamos llegado a tiempo.", "Si hubiera conocido la oportunidad, habria presentado mi solicitud."] },
        { type: "p", text: "Formacion pluscuamperfecto: Hubiera + participio: hubiera estudiado, hubieras estudiado, hubiera estudiado, hubieramos estudiado, hubierais estudiado, hubieran estudiado." },
      ] },
      { title: "E. Diferencia", blocks: [
        { type: "p", text: "Hipotesis presente/futura: Si + imperfecto subjuntivo + condicional. Ejemplo: Si tuviera tiempo, viajaria." },
        { type: "p", text: "Hipotesis pasada: Si + pluscuamperfecto subjuntivo + condicional compuesto. Ejemplo: Si hubiera tenido tiempo, habria viajado." },
      ] },
      { title: "F. Expresiones", blocks: [
        { type: "list", title: "Deseos", items: ["Me gustaria", "Me encantaria", "Preferiria"] },
        { type: "list", title: "Consejos", items: ["Yo que tu", "En tu lugar", "Deberias", "Podrias"] },
        { type: "list", title: "Arrepentimiento", items: ["Me habria gustado", "Habria preferido", "Si hubiera sabido", "Tendria que haber..."] },
      ] },
    ],
  },
  {
    key: "mira",
    n: 5,
    label: "Mira y escucha",
    screens: [
      { title: "Video A - Easy Spanish 293: Que harias si ganaras la loteria?", blocks: [
        { type: "video", source: "Easy Spanish 293", title: "Que harias si ganaras la loteria?", yt: "4nvLqyTiJjA", url: "https://www.youtube.com/watch?v=4nvLqyTiJjA" },
        { type: "open", id: "s4_va0", title: "Antes de ver", prompts: ["Compras loteria?", "Que harias si ganaras un millon?", "Compartirias con familia?", "Dejarias tu trabajo?"] },
        { type: "mcqset", id: "s4_va1", title: "Primera escucha", questions: [
          { q: "Tema?", options: ["Viajes", "Posibilidades loteria y que harian", "Empleo", "Problemas familiares"] },
          { q: "Que respuestas?", options: ["Pasadas", "Opiniones y planes hipoteticos", "Instrucciones", "Noticias deportivas"] },
        ] },
        { type: "open", id: "s4_va3", title: "Despues de ver", prompts: ["Que harias si ganaras?", "Dejarias de trabajar?", "Invertirias?", "Ayudarias?", "Cambiaria tu vida?"] },
      ] },
      { title: "Video B - La Doctora Consejos (2:34)", blocks: [
        { type: "link", source: "Yabla · El Aula Azul", title: "La Doctora Consejos", duration: "2:34", url: "https://espanol.yabla.com/es/El-Aula-Azul-La-Doctora-Consejos-La-segunda-condicional-episode-9833", text: "Abrir el video en Yabla" },
        { type: "open", id: "s4_vb0", title: "Antes de ver", prompts: ["Que consejos puede necesitar una persona con problemas?"] },
        { type: "mcqset", id: "s4_vb1", title: "Mientras ves", questions: [
          { q: "Que intenta la doctora?", options: ["Dar consejos con hipoteticas", "Vender", "Buscar trabajo", "Organizar viaje"] },
          { q: "Estructura?", options: ["Presente+futuro", "Si+imperfecto subjuntivo+condicional", "Preterito+presente", "Imperativo+infinitivo"] },
        ] },
        { type: "open", id: "s4_vb3", title: "Despues de ver", prompts: ["Da 3 consejos con Si yo fuera tu / Yo que tu / Si tuviera la oportunidad."] },
      ] },
      { title: "Video C - Jose Mota: Corruptore (2:18)", blocks: [
        { type: "p", text: "Un empresario intenta sobornar a un politico. Es una parodia musical." },
        { type: "link", source: "RTVE · Jose Mota", title: "Corruptore", duration: "2:18", url: "https://www.rtve.es/play/videos/especiales-nochevieja-con-jose-mota/juego-del-camelar-corruptore/16878964/", text: "Abrir el video en RTVE" },
        { type: "open", id: "s4_vc0", title: "Antes de ver", prompts: ["Que significa sobornar?", "Por que aceptan ventajas ilegales?", "Que situaciones se convierten en satira?"] },
        { type: "mcqset", id: "s4_vc1", title: "Mientras ves", questions: [
          { q: "Que intenta el empresario?", options: ["Prestamo", "Sobornar politico", "Encontrar empleado", "Comprar vivienda"] },
          { q: "Recurso?", options: ["Humor y parodia", "Documental", "Entrevista deportiva", "Tutorial"] },
          { q: "Pretende?", options: ["Reflexion humoristica sobre corrupcion", "Matematicas", "Turismo", "Cocina"] },
        ] },
        { type: "open", id: "s4_vc3", title: "Debate despues de ver", prompts: ["Por que funciona el humor?", "Si fueras testigo, que harias?", "Si el politico hubiera rechazado el soborno, como habria cambiado?", "Que habrias hecho?"] },
      ] },
      { title: "Video D - Inventive Spanish: Misterio B1", blocks: [
        { type: "video", source: "Inventive Spanish", title: "Misterio B1", yt: "1yWp5xErcXo", url: "https://www.youtube.com/watch?v=1yWp5xErcXo", start: 0, end: 120, fragment: "Solo vemos un fragmento de unos 2 minutos, no el video completo (25 min)." },
        { type: "open", id: "s4_vd0", title: "Antes de ver", prompts: ["Te gustan misterio?", "Que elementos hacen misteriosa una historia?", "Que puede pasar en cine extrano?"] },
        { type: "mcqset", id: "s4_vd1", title: "Mientras ves", questions: [
          { q: "Tipo de historia?", options: ["Misterio", "Receta", "Entrevista", "Noticia"] },
          { q: "Identificar?", options: ["Personajes, lugar, problema", "Precios", "Empresas", "Instrucciones"] },
        ] },
        { type: "open", id: "s4_vd3", title: "Despues de ver", prompts: ["Que crees que va a pasar?", "Como habrias reaccionado?", "Si hubieras estado alli, que habrias hecho?", "Inventa final con condicional compuesto."] },
      ] },
      { title: "Video E - Backdoor", blocks: [
        { type: "pending", text: "Mo todavia no ha elegido el sketch de este video. Se anadira aqui cuando este listo." },
        { type: "open", id: "s4_ve3", title: "Final", prompts: ["Si fueras protagonista, que habrias hecho de otra manera?"] },
      ] },
    ],
  },
  {
    key: "practica",
    n: 6,
    label: "Practica",
    screens: [
      { title: "Actividad 1", blocks: [
        { type: "mcqset", id: "s4_p1", questions: [
          { q: "Si tuviera mas dinero, ___ un coche.", options: ["comprare", "compraria", "habria comprado", "compraba"] },
          { q: "Si hubiera estudiado mas, ___ el examen.", options: ["aprobaria", "aprobare", "habria aprobado", "apruebo"] },
          { q: "Yo que tu, ___ con el responsable.", options: ["hablaria", "habre hablado", "hable", "hablare"] },
          { q: "Me ___ gustado participar.", options: ["habria", "habria de", "hubiera de", "habia"] },
          { q: "Si me hubieras llamado, ___ contigo.", options: ["iria", "habria ido", "voy", "ire"] },
          { q: "Si pudiera vivir en cualquier lugar, ___ en Barcelona.", options: ["viviria", "habria vivido", "vivi", "he vivido"] },
        ] },
      ] },
      { title: "Actividad 2 - Completa", blocks: [
        { type: "open", id: "s4_p2", prompts: ["Si tuviera una semana libre, ___.", "Si pudiera cambiar de trabajo, ___.", "Si hubiera estudiado en Espana, ___.", "Si hubiera aceptado aquella oferta, ___.", "Me habria gustado ___.", "Yo que tu, ___."] },
      ] },
      { title: "Actividad 3 - Corrige", blocks: [
        { type: "open", id: "s4_p3", prompts: ["Si tendria dinero, viajaria.", "Si hubiera tenido tiempo, viajaria ayer.", "Habria estudiado si tendria una oportunidad.", "Me habria gustado de participar.", "Si hubiera sabido la verdad, habria elegido otra opcion."] },
      ] },
      { title: "Actividad 4 - Transforma", blocks: [
        { type: "p", text: "Ejemplo: Tengo dinero. Viajo a Espana. -> Si tuviera dinero, viajaria a Espana." },
        { type: "open", id: "s4_p4", prompts: ["Tengo tiempo. Estudio mas.", "Puedo elegir. Trabajo en Madrid.", "Tengo una oportunidad. La acepto.", "Tuve dinero. Viaje a Espana. (pasado)", "Recibi la informacion. Presente mi solicitud. (pasado)"] },
      ] },
    ],
  },
  {
    key: "comunica",
    n: 7,
    label: "Comunica",
    screens: [
      { title: "Mision: Una oportunidad en Espana", blocks: [
        { type: "p", text: "Situacion: Dos amigas, programa de 3 meses en Madrid, deben decidir." },
        { type: "compare", cols: [
          { title: "Estudiante A: Lucia", lines: ["Quiere desarrollar su carrera.", "Tiene ahorros.", "No tiene responsabilidades familiares importantes.", "Le gustaria vivir en otro pais.", "Tiene miedo de no adaptarse."] },
          { title: "Estudiante B: Marta", lines: ["Quiere participar, pero tiene responsabilidades familiares.", "No tiene muchos ahorros.", "Le preocupa el alojamiento.", "No esta segura de poder dejar su trabajo.", "En el pasado rechazo una oportunidad y todavia se arrepiente."] },
        ] },
      ] },
      { title: "Partes 1, 2 y 3 (en la clase de Zoom)", blocks: [
        { type: "list", title: "Parte 1 - Hablar", items: ["ventajas", "riesgos", "dinero", "familia", "desarrollo", "experiencia"] },
        { type: "list", title: "Parte 2 - Consejos (usa al menos 5)", items: ["Yo que tu...", "Si estuviera en tu lugar...", "Podrias...", "Me gustaria...", "Si tuviera mas tiempo...", "Si hubiera organizado mis gastos...", "Habria sido mejor...", "Me habria gustado..."] },
        { type: "p", text: "Parte 3 - Decision conjunta: Aceptar o no? Razones." },
      ] },
      { title: "Parte 4 - Reflexion escrita", blocks: [
        { type: "open", id: "s4_m4", prompts: ["Que decision habrias tomado?", "Que habria sido lo mas dificil?", "Que habrias cambiado?", "Que consejo darias a tu companera?"] },
      ] },
      { title: "Parte 5 - Oral", blocks: [
        { type: "p", text: "Tema: Una oportunidad que no quiero dejar pasar." },
        { type: "list", title: "Debe usar", items: ["2 condicional simple", "2 condicional compuesto", "1 hipotesis si", "1 consejo/deseo"] },
        { type: "record", id: "s4_m5", prompt: "Una oportunidad que no quiero dejar pasar", maxSec: 90, minSec: 60 },
      ] },
    ],
  },
  {
    key: "ticket",
    n: 8,
    label: "Ticket de salida",
    screens: [
      { title: "Ticket de salida", blocks: [
        { type: "open", id: "s4_t1", prompts: ["Completa: Si tuviera la oportunidad de trabajar en Espana, ___.", "Completa: Si hubiera recibido aquella oferta, ___."] },
        { type: "mcqset", id: "s4_t3", questions: [
          { q: "Selecciona la correcta.", options: ["Si tendria tiempo, estudiaria.", "Si tuviera tiempo, estudiaria.", "Si tengo tenido tiempo, estudiaria.", "Si tendria tenido tiempo, estudiaria."] },
          { q: "Cual expresa arrepentimiento?", options: ["Me gustaria viajar.", "Viajaria manana.", "Me habria gustado viajar.", "Viajo manana."] },
        ] },
        { type: "open", id: "s4_t5", prompts: ["Escribe una frase sobre una decision pasada que cambiarias."] },
      ] },
    ],
  },
  {
    key: "despues",
    n: 9,
    label: "Despues de la clase",
    screens: [
      { title: "Reflexion", blocks: [
        { type: "open", id: "s4_r1", prompts: ["Hoy he aprendido que...", "Ahora puedo expresar...", "La diferencia que mas me ha costado es...", "La actividad que mas me ha gustado ha sido...", "Una cosa que quiero practicar mas es..."] },
      ] },
      { title: "Tarea", blocks: [
        { type: "p", text: "Escribe 120-150 palabras: Una decision que habria cambiado mi vida." },
        { type: "list", title: "Incluye", items: ["descripcion", "decision", "que habrias hecho", "que habria pasado", "que aprendiste"] },
        { type: "list", title: "Usa al menos", items: ["3 condicional simple", "3 condicional compuesto", "2 si", "1 arrepentimiento"] },
        { type: "essay", id: "s4_r2", min: 120, max: 150 },
      ] },
    ],
  },
];

export const S04_BLOCK_IDS = S04_SECTIONS.flatMap((s) => s.screens.flatMap((sc) => sc.blocks.filter((b) => b.id).map((b) => ({ id: b.id, type: b.type, section: s.key, title: b.title || sc.title }))));
