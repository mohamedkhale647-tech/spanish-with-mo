export const LESSON = {
  slug: "b11-03",
  level: "B1.1",
  number: 3,
  title: "Decisiones, oportunidades y arrepentimientos",
  theme: "¿Y si hubiera ganado la lotería?",
  grammar: "Condicional simple + condicional compuesto",
  duration: 120,
  teacher: "Muhammad",
  group: "Grupo A",
};

export const VIDEOS = [
  {
    id: "easy-spanish",
    title: "¿Qué harías si ganaras la lotería?",
    source: "Easy Spanish",
    kind: "youtube",
    videoId: "4nvLqyTiJjA",
    url: "https://www.youtube.com/watch?v=4nvLqyTiJjA",
    note: "Entrevistas reales en la calle · condicional simple",
    primary: true,
  },
  {
    id: "mr-spanish",
    title: "What Would You Do With $1 Million?",
    source: "Mr. Spanish",
    kind: "youtube",
    videoId: "dP60u829SW8",
    url: "https://www.youtube.com/watch?v=dP60u829SW8",
    note: "Conversación sobre dinero, sueños y decisiones",
  },
  {
    id: "inventive",
    title: "Escucha esta historia en español… si te atreves",
    source: "Inventive Spanish",
    kind: "youtube",
    videoId: "1yWp5xErcXo",
    url: "https://www.youtube.com/watch?v=1yWp5xErcXo",
    note: "Historia, inferencias y predicciones",
  },
  {
    id: "corruptore",
    title: "Corruptore",
    source: "José Mota · RTVE",
    kind: "external",
    url: "https://www.rtve.es/play/videos/especiales-nochevieja-con-jose-mota/juego-del-camelar-corruptore/16878964/",
    note: "Sketch de humor · 2:18 · intención de los personajes",
  },
  {
    id: "doctora",
    title: "La Doctora Consejos: la segunda condicional",
    source: "El Aula Azul · Yabla",
    kind: "external",
    url: "https://espanol.yabla.com/es/El-Aula-Azul-La-Doctora-Consejos-La-segunda-condicional-episode-9833",
    note: "Escena humorística · 2:34 · si + imperfecto de subjuntivo",
  },
  {
    id: "regreso",
    title: "Regreso al futuro",
    source: "José Mota · RTVE",
    kind: "external",
    url: "https://www.rtve.es/play/videos/jose-mota-presenta/jose-mota-sketch-alaska-segura-regreso-futuro/3035844/",
    note: "Situación humorística · decisiones y consecuencias",
  },
  {
    id: "backdoor",
    title: "Backdoor",
    source: "Backdoor · YouTube",
    kind: "external",
    url: "https://www.youtube.com/@backdoor",
    note: "Canal de sketches · selección del vídeo pendiente de revisar",
  },
];

export const getVideo = (id) => VIDEOS.find((v) => v.id === id);

const condicional = (stem) => [
  `${stem}ía`,
  `${stem}ías`,
  `${stem}ía`,
  `${stem}íamos`,
  `${stem}íais`,
  `${stem}ían`,
];

const PERSONS = ["yo", "tú", "él / ella", "nosotros", "vosotros", "ellos / ellas"];

export const SECTIONS = [
  {
    key: "empieza-aqui",
    label: "Empieza aquí",
    short: "Apertura",
    minutes: 10,
    blocks: [
      { type: "lede", text: "¿Y si pudieras cambiar una decisión?" },
      {
        type: "prose",
        text: "Imagina que recibes una oportunidad para estudiar y trabajar en España durante seis meses. La decisión no es fácil: tienes trabajo, familia y planes que ya están en marcha.",
      },
      {
        type: "callout",
        tone: "sage",
        title: "No hay respuestas correctas",
        text: "En esta sección escribe lo que realmente harías. No busques la respuesta perfecta: busca la más honesta.",
      },
      {
        type: "mcq",
        id: "s1_accept",
        prompt: "Si aceptaras la oportunidad, ¿qué estructura usarías para imaginar tu vida en España?",
        options: [
          "Si tuviera la oportunidad, me mudaría a España.",
          "Si tengo la oportunidad, me mudaría a España.",
          "Si tendría la oportunidad, me mudaría a España.",
        ],
      },
      {
        type: "open",
        id: "s1_q1",
        prompt: "¿Aceptarías la oportunidad? ¿Por qué?",
        placeholder: "Sí, aceptaría porque… / No, no aceptaría porque…",
      },
      {
        type: "open",
        id: "s1_q2",
        prompt: "¿Qué cambiarías en tu vida?",
        placeholder: "Cambiaría mi trabajo, mi rutina…",
      },
      {
        type: "open",
        id: "s1_q3",
        prompt: "¿Viajarías solo/a o con alguien?",
        placeholder: "Viajaría con…",
      },
      {
        type: "open",
        id: "s1_q4",
        prompt: "¿Qué harías si tuvieras que elegir entre tu trabajo actual y esta oportunidad?",
        placeholder: "Si tuviera que elegir, …",
      },
    ],
  },
  {
    key: "descubre",
    label: "Descubre",
    short: "Situaciones",
    minutes: 13,
    blocks: [
      { type: "lede", text: "Cuatro personas, cuatro formas de mirar una decisión." },
      {
        type: "quotes",
        items: [
          {
            name: "Ahmed",
            text: "Si tuviera una buena oportunidad laboral en España, viajaría inmediatamente.",
            tag: "Hipótesis",
          },
          {
            name: "Mariam",
            text: "Yo que tú, aceptaría la oportunidad. Podría cambiar tu futuro.",
            tag: "Consejo",
          },
          {
            name: "Omar",
            text: "Me habría gustado estudiar en España cuando terminé la universidad.",
            tag: "Deseo pasado",
          },
          {
            name: "Sara",
            text: "Si hubiera tenido más dinero el año pasado, habría participado en un programa de formación en Madrid.",
            tag: "Oportunidad perdida",
          },
        ],
      },
      {
        type: "classify",
        id: "s2_classify",
        prompt: "Clasifica cada intervención según el momento del que habla.",
        categories: ["Presente: hipótesis", "Pasado: oportunidad perdida"],
        items: [
          { id: "ahmed", name: "Ahmed" },
          { id: "mariam", name: "Mariam" },
          { id: "omar", name: "Omar" },
          { id: "sara", name: "Sara" },
        ],
      },
      {
        type: "mcq",
        id: "s2_consejo",
        prompt: "¿Quién da un consejo?",
        options: ["Mariam", "Ahmed", "Sara"],
      },
      {
        type: "mcq",
        id: "s2_arrepentimiento",
        prompt: "¿Qué expresión muestra arrepentimiento?",
        options: [
          "Me habría gustado estudiar en España.",
          "Yo que tú, aceptaría la oportunidad.",
          "Si tuviera una buena oportunidad, viajaría.",
        ],
      },
      {
        type: "mcq",
        id: "s2_tiempo",
        prompt: "En «Si hubiera tenido más dinero, habría participado», ¿Sara participó?",
        options: [
          "No participó: habla de algo que no ocurrió.",
          "Sí, participó el año pasado.",
          "Va a participar el año que viene.",
        ],
      },
    ],
  },
  {
    key: "taller-de-gramatica",
    label: "Taller de gramática",
    short: "Gramática",
    minutes: 25,
    blocks: [
      { type: "lede", text: "La gramática que necesitas para hablar de lo que no pasó." },
      { type: "module", title: "A · Condicional simple", time: "6 min" },
      {
        type: "prose",
        text: "Usamos el condicional simple para imaginar resultados, dar consejos con cortesía y hablar de situaciones hipotéticas. Se forma con el **infinitivo completo + las terminaciones -ía, -ías, -ía, -íamos, -íais, -ían**.",
      },
      {
        type: "conjugation",
        title: "hablar → hablaría",
        columns: ["Persona", "Forma"],
        rows: PERSONS.map((p, i) => [p, condicional("hablar")[i]]),
      },
      {
        type: "conjugation",
        title: "comer → comería",
        columns: ["Persona", "Forma"],
        rows: PERSONS.map((p, i) => [p, condicional("comer")[i]]),
      },
      {
        type: "conjugation",
        title: "vivir → viviría",
        columns: ["Persona", "Forma"],
        rows: PERSONS.map((p, i) => [p, condicional("vivir")[i]]),
      },
      {
        type: "callout",
        tone: "amber",
        title: "Raíces irregulares",
        text: "tener → tendría · hacer → haría · poder → podría · salir → saldría · poner → pondría · venir → vendría · decir → diría · saber → sabría · querer → querría",
      },
      {
        type: "phrases",
        items: [
          "Viajaría por el mundo.",
          "Tendría más oportunidades.",
          "Podría estudiar en Madrid.",
          "Me gustaría vivir en España.",
          "Yo que tú, aceptaría la oferta.",
        ],
      },
      {
        type: "mcq",
        id: "s3_irregular",
        prompt: "¿Cuál es el condicional simple de «tener»?",
        options: ["tendría", "tenería", "tendré"],
      },

      { type: "module", title: "B · Hipótesis del presente", time: "6 min" },
      {
        type: "prose",
        text: "Estructura: **Si + imperfecto de subjuntivo + condicional simple**. La condición es imaginaria y el resultado también. No sabemos si la condición es verdad: la imaginamos.",
      },
      {
        type: "conjugation",
        title: "Imperfecto de subjuntivo · tener / poder",
        columns: ["Persona", "tener", "poder"],
        rows: PERSONS.map((p, i) => [
          p,
          ["tuviera", "tuvieras", "tuviera", "tuviéramos", "tuvierais", "tuvieran"][i],
          ["pudiera", "pudieras", "pudiera", "pudiéramos", "pudierais", "pudieran"][i],
        ]),
      },
      {
        type: "phrases",
        items: [
          "Si tuviera dinero, viajaría por el mundo.",
          "Si pudiera elegir, estudiaría en Madrid.",
          "Si hablara mejor español, buscaría trabajo en España.",
        ],
      },
      {
        type: "mcq",
        id: "s3_imperfecto",
        prompt: "Completa: Si ___ elegir, estudiaría en Madrid.",
        options: ["pudiera", "podría", "puedo"],
      },

      { type: "module", title: "C · Condicional compuesto", time: "7 min" },
      {
        type: "prose",
        text: "Se forma con **haber en condicional simple + participio**. Lo usamos para situaciones hipotéticas del pasado, oportunidades que no aprovechamos, arrepentimientos y consecuencias que no ocurrieron.",
      },
      {
        type: "conjugation",
        title: "haber + estudiado",
        columns: ["Persona", "Forma"],
        rows: PERSONS.map((p, i) => [
          p,
          ["habría estudiado", "habrías estudiado", "habría estudiado", "habríamos estudiado", "habríais estudiado", "habrían estudiado"][i],
        ]),
      },
      {
        type: "list",
        items: [
          "**Hipótesis del pasado:** Si hubiera tenido más tiempo, habría estudiado español.",
          "**Oportunidad no aprovechada:** Me habría gustado participar en el programa de Madrid.",
          "**Arrepentimiento:** Habría aceptado aquella oferta si hubiera sabido que era tan buena.",
          "**Consecuencia hipotética:** Si hubiera ahorrado más dinero, habría podido viajar por el mundo.",
        ],
      },
      {
        type: "callout",
        tone: "amber",
        title: "Participios irregulares",
        text: "hecho · dicho · escrito · visto · puesto · abierto · vuelto",
      },
      {
        type: "mcq",
        id: "s3_compuesto",
        prompt: "Completa: Si hubiera tenido tiempo, ___ más.",
        options: ["habría estudiado", "hubiera estudiado", "estudiaría"],
      },

      { type: "module", title: "D · Hipótesis del pasado", time: "6 min" },
      {
        type: "prose",
        text: "Estructura: **Si + pluscuamperfecto de subjuntivo + condicional compuesto**. El pluscuamperfecto de subjuntivo se forma con hubiera / hubieras / hubiera / hubiéramos / hubierais / hubieran + participio.",
      },
      {
        type: "compare",
        left: {
          label: "PRESENTE",
          text: "Si tuviera tiempo, viajaría.",
          note: "Hoy no tengo tiempo. Imagino qué haría.",
        },
        right: {
          label: "PASADO",
          text: "Si hubiera tenido tiempo, habría viajado.",
          note: "No tuve tiempo. No viajé. Imagino qué habría pasado.",
        },
      },
      {
        type: "prose",
        text: "No mezcles las dos estructuras: «hubiera tenido» describe la condición que no ocurrió; «habría comprado» describe el resultado que tampoco ocurrió.",
      },
      {
        type: "mcq",
        id: "s3_contraste",
        prompt: "«Si hubiera tenido dinero, habría comprado una casa». ¿Compró la casa?",
        options: [
          "No, no la compró: es una hipótesis del pasado.",
          "Sí, la compró el año pasado.",
          "Está comprando una casa ahora.",
        ],
      },
      {
        type: "callout",
        tone: "rose",
        title: "Errores frecuentes",
        text: "✗ Si tendría más tiempo, estudiaría. → ✓ Si tuviera más tiempo, estudiaría. · ✗ Si hubiera llamado, te ayudaría ayer. → ✓ Si hubiera llamado, te habría ayudado ayer. · ✗ Habría comprado un coche si tendría dinero. → ✓ Habría comprado un coche si hubiera tenido dinero.",
      },
    ],
  },
  {
    key: "mira-y-escucha",
    label: "Mira y escucha",
    short: "Vídeo",
    minutes: 18,
    blocks: [
      { type: "lede", text: "Easy Spanish: ¿Qué harías si ganaras la lotería?" },
      {
        type: "prose",
        text: "Personas reales en la calle responden a la misma pregunta. Escucha sin leer primero y fíjate en cómo imaginan su vida.",
      },
      { type: "video", videoId: "easy-spanish" },
      {
        type: "callout",
        tone: "sage",
        title: "Antes de ver",
        text: "Lee la pregunta y piensa tu respuesta: ¿Qué harías si ganaras la lotería?",
      },
      {
        type: "mcq",
        id: "s4_general",
        prompt: "¿De qué hablan las personas del vídeo?",
        options: [
          "De sus vacaciones del año pasado.",
          "De lo que harían si ganaran la lotería.",
          "De sus trabajos anteriores.",
        ],
      },
      {
        type: "list",
        title: "Segunda escucha",
        items: [
          "Identifica una cosa que una persona haría.",
          "Identifica una decisión que tomaría.",
          "Identifica una razón que explica su decisión.",
        ],
      },
      {
        type: "mcq",
        id: "s4_tiempo",
        prompt: "¿Qué tiempo verbal usan las personas para imaginar su futuro?",
        options: ["Condicional simple", "Pretérito indefinido", "Presente de indicativo"],
      },
      {
        type: "videoLink",
        videoId: "doctora",
        intro: "Recurso opcional de humor: una escena con la segunda condicional.",
      },
      {
        type: "open",
        id: "s4_q1",
        prompt: "¿Qué harías tú si ganaras la lotería?",
        placeholder: "Compraría…, viajaría…",
      },
      {
        type: "open",
        id: "s4_q2",
        prompt: "¿Dejarías de trabajar? Explica por qué.",
        placeholder: "No dejaría de trabajar porque…",
      },
      {
        type: "open",
        id: "s4_q3",
        prompt: "¿Qué harías primero?",
        placeholder: "Primero…",
      },
      {
        type: "audio",
        id: "s4_audio",
        prompt: "Graba tu respuesta oral: ¿Qué harías si ganaras la lotería? Habla 30 segundos.",
      },
    ],
  },
  {
    key: "practica-guiada",
    label: "Práctica guiada",
    short: "Práctica",
    minutes: 18,
    blocks: [
      { type: "lede", text: "Siete pasos, de la opción múltiple a la corrección." },
      {
        type: "mcq",
        id: "p1",
        prompt: "Si tuviera más dinero, …",
        options: ["viajaría por el mundo.", "viajé por el mundo ayer.", "viajaré mañana."],
      },
      {
        type: "open",
        id: "p2",
        prompt: "Completa: Si pudiera cambiar una decisión, ______.",
        placeholder: "Si pudiera cambiar una decisión, …",
      },
      {
        type: "mcq",
        id: "p3",
        prompt: "Si hubiera estudiado más, ___ el examen.",
        options: ["aprobaría", "habría aprobado", "aprobaba"],
      },
      {
        type: "mcq",
        id: "p4",
        prompt: "Elige la versión correcta de: «Si tendría más experiencia, buscaría otro trabajo».",
        options: [
          "Si tuviera más experiencia, buscaría otro trabajo.",
          "Si tendría más experiencia, buscaré otro trabajo.",
          "Si tuviera más experiencia, buscaré otro trabajo.",
        ],
      },
      {
        type: "open",
        id: "p5",
        prompt: "Corrige la frase: «Si hubiera llamado, te ayudaría ayer».",
        placeholder: "Si hubiera llamado, te …",
      },
      {
        type: "mcq",
        id: "p6",
        prompt: "Ordena la frase: dinero / si / tuviera / viajaría / mundo / por el",
        options: [
          "Si tuviera dinero, viajaría por el mundo.",
          "Viajaría por el mundo si dinero tuviera.",
          "Si dinero tuviera, por el mundo viajaría.",
        ],
      },
      {
        type: "fill",
        id: "p7",
        prompt: "Escribe el condicional simple de estos verbos.",
        blanks: [
          { id: "tener", label: "tener" },
          { id: "poder", label: "poder" },
          { id: "hacer", label: "hacer" },
          { id: "decir", label: "decir" },
          { id: "poner", label: "poner" },
          { id: "salir", label: "salir" },
        ],
      },
      {
        type: "mcq",
        id: "p8",
        prompt: "¿Cuál es la diferencia entre «Si tuviera dinero, viajaría» y «Si hubiera tenido dinero, habría viajado»?",
        options: [
          "La primera imagina una situación del presente; la segunda, una situación del pasado que no ocurrió.",
          "Las dos hablan del futuro.",
          "La primera es un hecho real; la segunda es una obligación.",
        ],
      },
      {
        type: "callout",
        tone: "sage",
        title: "Corrección",
        text: "Recibes la corrección al enviar. Puedes intentarlo otra vez: lo importante es entender por qué.",
      },
    ],
  },
  {
    key: "posibilidades-del-pasado",
    label: "Posibilidades del pasado",
    short: "Lectura",
    minutes: 12,
    blocks: [
      { type: "lede", text: "Una oportunidad perdida" },
      {
        type: "reading",
        paragraphs: [
          "El año pasado, Laura recibió una oferta para participar en un programa de formación en Barcelona. Era una oportunidad excelente para mejorar sus habilidades profesionales y conocer gente de diferentes países.",
          "Sin embargo, Laura tenía algunas dificultades económicas y no podía dejar su trabajo. Finalmente, decidió rechazar la oferta.",
          "Hoy piensa que, si hubiera organizado mejor sus finanzas, habría podido participar en el programa. Le habría gustado vivir aquella experiencia y trabajar en un entorno internacional.",
        ],
      },
      {
        type: "mcq",
        id: "s6_q1",
        prompt: "¿Qué oportunidad recibió Laura?",
        options: [
          "Un programa de formación en Barcelona.",
          "Un trabajo permanente en Madrid.",
          "Una beca para estudiar en México.",
        ],
      },
      {
        type: "mcq",
        id: "s6_q2",
        prompt: "¿Por qué rechazó la oferta?",
        options: [
          "Por dificultades económicas y por su trabajo.",
          "Porque no le interesaba el programa.",
          "Porque no tenía el nivel de español.",
        ],
      },
      {
        type: "mcq",
        id: "s6_q3",
        prompt: "¿Participó en el programa?",
        options: [
          "No, rechazó la oferta.",
          "Sí, participó seis meses.",
          "Solo participó una semana.",
        ],
      },
      {
        type: "mcq",
        id: "s6_q4",
        prompt: "¿Qué habría pasado si hubiera organizado mejor sus finanzas?",
        options: [
          "Habría podido participar en el programa.",
          "Habría rechazado el programa igual.",
          "Podría participar ahora mismo.",
        ],
      },
      {
        type: "open",
        id: "s6_q5",
        prompt: "¿Qué expresiones del texto muestran arrepentimiento? Escríbelas.",
        placeholder: "Le habría gustado…, si hubiera…",
      },
      {
        type: "list",
        title: "Fíjate en el texto",
        items: [
          "Los verbos en condicional compuesto.",
          "Las estructuras con pluscuamperfecto de subjuntivo.",
          "Las expresiones de arrepentimiento.",
        ],
      },
    ],
  },
  {
    key: "comunica",
    label: "Comunica",
    short: "Tarea oral",
    minutes: 22,
    blocks: [
      { type: "lede", text: "Una oportunidad, una decisión." },
      {
        type: "prose",
        text: "Dos amigas han recibido información sobre un programa profesional de tres meses en España. Una quiere aceptar inmediatamente. La otra tiene dudas: tiene un trabajo, responsabilidades y dificultades económicas.",
      },
      {
        type: "list",
        title: "Vuestra tarea",
        ordered: true,
        items: [
          "Explicad qué haríais en esta situación.",
          "Comparad las ventajas y las desventajas.",
          "Dad consejos a vuestra compañera.",
          "Imaginad qué pasaría si aceptarais la oportunidad.",
          "Hablad de una oportunidad pasada que no aprovechasteis.",
          "Explicad qué habríais hecho de otra manera.",
          "Llegad a una decisión conjunta.",
        ],
      },
      {
        type: "phrases",
        title: "Expresiones útiles",
        items: [
          "Si tuviera más dinero…",
          "Si pudiera elegir…",
          "Yo que tú…",
          "Me gustaría…",
          "Me habría gustado…",
          "Si hubiera tenido más tiempo…",
          "Habría aceptado…",
          "En mi opinión…",
          "Estoy de acuerdo / No estoy de acuerdo.",
          "Creo que sería mejor…",
        ],
      },
      {
        type: "callout",
        tone: "sage",
        title: "Después de hablar",
        text: "Cada estudiante escribe su respuesta individual. No copies la de tu compañera: tu decisión también cuenta.",
      },
      {
        type: "open",
        id: "s7_written",
        prompt: "Escribe tu respuesta individual: ¿qué decisión tomas y por qué?",
        placeholder: "Si yo estuviera en su lugar, …",
        rows: 5,
      },
      {
        type: "audio",
        id: "s7_audio",
        prompt: "Graba tu intervención oral (60 segundos): ventajas, consejo y decisión final.",
      },
    ],
  },
  {
    key: "ticket-de-salida",
    label: "Ticket de salida",
    short: "Cierre",
    minutes: 8,
    blocks: [
      { type: "lede", text: "Cuatro respuestas para cerrar la clase." },
      {
        type: "open",
        id: "s8_q1",
        prompt: "Si tuvieras un año libre, ¿qué harías?",
        placeholder: "Si tuviera un año libre, …",
      },
      {
        type: "open",
        id: "s8_q2",
        prompt: "Si hubieras estudiado en España, ¿qué habría cambiado en tu vida?",
        placeholder: "Habría conocido…, habría aprendido…",
      },
      {
        type: "open",
        id: "s8_q3",
        prompt: "¿Qué oportunidad te habría gustado aprovechar?",
        placeholder: "Me habría gustado…",
      },
      {
        type: "open",
        id: "s8_q4",
        prompt: "Da un consejo a alguien que quiere cambiar de trabajo.",
        placeholder: "Yo que tú, …",
      },
      {
        type: "audio",
        id: "s8_audio",
        prompt: "Graba tu respuesta oral: ¿Cuál es la diferencia entre una situación hipotética en el presente y una hipotética en el pasado?",
      },
    ],
  },
  {
    key: "despues-de-la-clase",
    label: "Después de la clase",
    short: "Tarea",
    minutes: 0,
    blocks: [
      { type: "lede", text: "Tarea: una decisión que cambió mi vida." },
      {
        type: "list",
        title: "Requisitos",
        items: [
          "Escribe 100–120 palabras.",
          "Incluye tres frases con condicional simple.",
          "Incluye tres frases con condicional compuesto.",
          "Incluye al menos dos estructuras con «si».",
        ],
      },
      {
        type: "open",
        id: "hw_text",
        prompt: "Tu texto",
        placeholder: "Una decisión que cambió mi vida…",
        rows: 8,
        showWordCount: true,
      },
      {
        type: "audio",
        id: "hw_audio",
        prompt: "Graba 60–90 segundos: ¿Qué harías si pudieras vivir y trabajar en cualquier país?",
      },
    ],
  },
];

export const getSection = (key) => SECTIONS.find((s) => s.key === key);
export const sectionIndex = (key) => SECTIONS.findIndex((s) => s.key === key);

