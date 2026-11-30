// B1.1 Sesion 04 - STUDENT BOOK. Text copied from the owner's message of 30 Nov 2026, 18:54 (final text).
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
  "key": "empieza",
  "n": 1,
  "label": "Empieza aquí",
  "screens": [
   {
    "title": "Una oportunidad inesperada",
    "blocks": [
     {
      "type": "p",
      "text": "Recuerda a Carlos. Su primera entrevista de trabajo fue un desastre: llegó tarde, tuvo problemas técnicos y no estaba bien preparado."
     },
     {
      "type": "p",
      "text": "Una semana después, recibe una segunda oportunidad."
     },
     {
      "type": "p",
      "text": "Una empresa de Madrid quiere entrevistarlo para un puesto mejor. El salario parece atractivo, pero tendría que mudarse, pagar un alquiler y dejar su trabajo actual."
     },
     {
      "type": "note",
      "text": "Decide"
     },
     {
      "type": "p",
      "text": "¿Qué debería hacer Carlos?"
     },
     {
      "type": "p",
      "text": "A. Aceptar la oportunidad inmediatamente."
     },
     {
      "type": "p",
      "text": "B. Rechazarla porque cambiar de ciudad es arriesgado."
     },
     {
      "type": "p",
      "text": "C. Ir a la entrevista, informarse y decidir después."
     },
     {
      "type": "p",
      "text": "D. Negociar las condiciones antes de aceptar."
     },
     {
      "type": "p",
      "text": "1. Elige una opción y explica tu decisión."
     },
     {
      "type": "p",
      "text": "2. ¿Qué sería lo más importante para ti: el salario, la estabilidad, la familia o el desarrollo profesional?"
     },
     {
      "type": "p",
      "text": "3. Completa:"
     },
     {
      "type": "p",
      "text": "Si yo estuviera en su situación, __________ porque __________."
     }
    ]
   }
  ]
 },
 {
  "key": "descubre",
  "n": 2,
  "label": "Descubre",
  "screens": [
   {
    "title": "Una conversación entre amigos",
    "blocks": [
     {
      "type": "p",
      "text": "Carlos: Laura, necesito tu opinión. Me han invitado a una segunda entrevista en Madrid."
     },
     {
      "type": "p",
      "text": "Laura: ¡Qué buena noticia! ¿Y cuál es el problema?"
     },
     {
      "type": "p",
      "text": "Carlos: El trabajo me interesa, pero tendría que dejar mi empleo actual y mudarme."
     },
     {
      "type": "p",
      "text": "Laura: Yo que tú, iría a la entrevista. Escuchar una oferta no significa que tengas que aceptarla."
     },
     {
      "type": "p",
      "text": "Carlos: Tienes razón. Me gustaría conocer mejor las condiciones antes de decidir."
     },
     {
      "type": "p",
      "text": "Laura: ¿Y si hablaras con la empresa sobre la posibilidad de recibir ayuda con el alquiler?"
     },
     {
      "type": "p",
      "text": "Carlos: No lo había pensado. También preferiría trabajar algunos días desde casa."
     },
     {
      "type": "p",
      "text": "Laura: Si tuvieras esa posibilidad, sería mucho más fácil."
     },
     {
      "type": "p",
      "text": "Carlos: Sí. Aunque me habría gustado preparar mejor mi primera entrevista."
     },
     {
      "type": "p",
      "text": "Laura: No puedes cambiar lo que pasó. Pero puedes aprender de ello."
     },
     {
      "type": "p",
      "text": "Carlos: Si hubiera practicado más, habría estado menos nervioso."
     },
     {
      "type": "p",
      "text": "Laura: Exactamente. Esta vez podrías preparar tus respuestas y hacer una lista de preguntas."
     },
     {
      "type": "p",
      "text": "Carlos: Entonces, iré a la entrevista, pediré información y después tomaré una decisión."
     }
    ]
   },
   {
    "title": "Comprueba",
    "blocks": [
     {
      "type": "p",
      "text": "1. ¿Cuál es el principal problema de Carlos?"
     },
     {
      "type": "p",
      "text": "A. No le interesa el puesto."
     },
     {
      "type": "p",
      "text": "B. Tendría que cambiar de ciudad y dejar su trabajo."
     },
     {
      "type": "p",
      "text": "C. No quiere conocer a la empresa."
     },
     {
      "type": "p",
      "text": "2. ¿Qué le aconseja Laura?"
     },
     {
      "type": "p",
      "text": "A. Rechazar la oferta."
     },
     {
      "type": "p",
      "text": "B. Ir a la entrevista y obtener información."
     },
     {
      "type": "p",
      "text": "C. Aceptar inmediatamente."
     },
     {
      "type": "p",
      "text": "3. ¿Qué condición le gustaría negociar a Carlos?"
     },
     {
      "type": "p",
      "text": "A. Trabajar algunos días desde casa."
     },
     {
      "type": "p",
      "text": "B. Cambiar de profesión."
     },
     {
      "type": "p",
      "text": "C. Reducir sus vacaciones."
     },
     {
      "type": "p",
      "text": "4. ¿Qué habría cambiado Carlos de su primera entrevista?"
     },
     {
      "type": "p",
      "text": "A. Habría practicado más."
     },
     {
      "type": "p",
      "text": "B. Habría rechazado la invitación."
     },
     {
      "type": "p",
      "text": "C. Habría cambiado de ciudad."
     }
    ]
   },
   {
    "title": "Descubre las funciones",
    "blocks": [
     {
      "type": "p",
      "text": "Relaciona:"
     },
     {
      "type": "open",
      "id": "s4n_descubre_2_1",
      "prompts": [
       "Yo que tú, iría.",
       "Me gustaría conocer las condiciones.",
       "Si tuviera esa posibilidad, sería más fácil.",
       "Me habría gustado preparar mejor la entrevista.",
       "Si hubiera practicado más, habría estado menos nervioso."
      ]
     },
     {
      "type": "p",
      "text": "A. Deseo."
     },
     {
      "type": "p",
      "text": "B. Consejo."
     },
     {
      "type": "p",
      "text": "C. Hipótesis presente o futura."
     },
     {
      "type": "p",
      "text": "D. Arrepentimiento o deseo sobre el pasado."
     },
     {
      "type": "p",
      "text": "E. Hipótesis sobre un pasado diferente."
     }
    ]
   }
  ]
 },
 {
  "key": "comprende",
  "n": 3,
  "label": "Comprende",
  "screens": [
   {
    "title": "Lectura: Dos ofertas, una decisión",
    "blocks": [
     {
      "type": "p",
      "text": "Marta lleva tres años trabajando en una pequeña empresa de diseño. Está contenta con sus compañeros, pero siente que ha dejado de aprender. Hace unos días recibió una oferta de una empresa internacional."
     },
     {
      "type": "p",
      "text": "El nuevo puesto tiene un salario un 25 % más alto y ofrece oportunidades de formación. Sin embargo, la oficina está en otra ciudad y Marta tendría que pagar un alquiler más caro."
     },
     {
      "type": "p",
      "text": "Su amigo Daniel le aconseja que no tome una decisión precipitada. Le recomienda que compare el salario neto, los gastos de vivienda y las posibilidades de crecimiento profesional."
     },
     {
      "type": "p",
      "text": "Marta reconoce que, si viviera más cerca de la oficina, aceptaría la oferta sin tantas dudas. También piensa que, si hubiera buscado otras oportunidades el año pasado, quizá habría encontrado un trabajo mejor antes."
     },
     {
      "type": "p",
      "text": "Después de analizar las condiciones, decide hablar con la empresa. Quiere preguntar si puede trabajar dos días a distancia y si existe alguna ayuda para la mudanza."
     },
     {
      "type": "p",
      "text": "No sabe cuál será la respuesta, pero ahora tiene claro que no debe decidir basándose únicamente en el miedo."
     }
    ]
   },
   {
    "title": "Comprensión lectora",
    "blocks": [
     {
      "type": "p",
      "text": "1. ¿Por qué Marta está pensando en cambiar de trabajo?"
     },
     {
      "type": "p",
      "text": "2. ¿Qué ventajas tiene la nueva oferta?"
     },
     {
      "type": "p",
      "text": "3. ¿Qué dificultades tendría que afrontar?"
     },
     {
      "type": "p",
      "text": "4. ¿Qué le recomienda Daniel?"
     },
     {
      "type": "p",
      "text": "5. ¿Por qué Marta quiere negociar las condiciones?"
     }
    ]
   },
   {
    "title": "Interpreta",
    "blocks": [
     {
      "type": "p",
      "text": "6. ¿Qué significa «no tomar una decisión precipitada»?"
     },
     {
      "type": "p",
      "text": "A. Decidir sin pensar."
     },
     {
      "type": "p",
      "text": "B. Analizar la situación antes de decidir."
     },
     {
      "type": "p",
      "text": "C. Rechazar todas las ofertas."
     },
     {
      "type": "p",
      "text": "7. ¿Qué expresa esta frase?"
     },
     {
      "type": "p",
      "text": "«Si viviera más cerca de la oficina, aceptaría la oferta»."
     },
     {
      "type": "p",
      "text": "A. Una situación real del pasado."
     },
     {
      "type": "p",
      "text": "B. Una situación imaginaria presente."
     },
     {
      "type": "p",
      "text": "C. Una decisión ya tomada."
     },
     {
      "type": "p",
      "text": "8. ¿Qué expresa Marta con «si hubiera buscado otras oportunidades el año pasado, quizá habría encontrado un trabajo mejor»?"
     },
     {
      "type": "p",
      "text": "A. Un deseo para el futuro."
     },
     {
      "type": "p",
      "text": "B. Una hipótesis sobre el pasado."
     },
     {
      "type": "p",
      "text": "C. Una obligación actual."
     }
    ]
   },
   {
    "title": "Habla",
    "blocks": [
     {
      "type": "p",
      "text": "¿Crees que un salario más alto siempre significa una vida mejor? Justifica tu respuesta con un ejemplo."
     }
    ]
   }
  ]
 },
 {
  "key": "taller",
  "n": 4,
  "label": "Taller de gramática",
  "screens": [
   {
    "title": "A. Dar consejos y recomendaciones",
    "blocks": [
     {
      "type": "p",
      "text": "Observa:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Yo que tú, hablaría con la empresa.",
       "En tu lugar, buscaría más información.",
       "Deberías comparar las condiciones.",
       "Te aconsejo que prepares la entrevista.",
       "Te recomiendo que preguntes por el salario."
      ]
     },
     {
      "type": "note",
      "text": "Completa"
     },
     {
      "type": "open",
      "id": "s4n_taller_0_1",
      "prompts": [
       "Yo que tú, __________ (hablar) con Recursos Humanos.",
       "Te recomiendo que __________ (pedir) más información.",
       "En tu lugar, __________ (comparar) las ofertas.",
       "Te aconsejo que no __________ (tomar) una decisión precipitada."
      ]
     }
    ]
   },
   {
    "title": "B. Expresar deseos y preferencias",
    "blocks": [
     {
      "type": "list",
      "title": "",
      "items": [
       "Me gustaría trabajar en una empresa internacional.",
       "Preferiría vivir cerca del trabajo.",
       "Me encantaría desarrollar nuevas habilidades.",
       "Querría tener más oportunidades profesionales."
      ]
     },
     {
      "type": "note",
      "text": "Elige y completa"
     },
     {
      "type": "open",
      "id": "s4n_taller_1_1",
      "prompts": [
       "Me gustaría __________ porque __________.",
       "Preferiría __________ en lugar de __________.",
       "Me encantaría __________."
      ]
     }
    ]
   },
   {
    "title": "C. Imaginar una situación presente o futura",
    "blocks": [
     {
      "type": "p",
      "text": "Si + imperfecto de subjuntivo + condicional simple"
     },
     {
      "type": "p",
      "text": "Ejemplo: Si tuviera más experiencia, aceptaría el puesto."
     },
     {
      "type": "p",
      "text": "Completa:"
     },
     {
      "type": "open",
      "id": "s4n_taller_2_1",
      "prompts": [
       "Si viviera en Madrid, __________.",
       "Si ganara más dinero, __________.",
       "Si pudiera trabajar desde casa, __________.",
       "Si tuviera más tiempo, __________."
      ]
     }
    ]
   },
   {
    "title": "D. Imaginar un pasado diferente",
    "blocks": [
     {
      "type": "p",
      "text": "Si + pluscuamperfecto de subjuntivo + condicional compuesto"
     },
     {
      "type": "p",
      "text": "Ejemplo: Si hubiera preparado mejor la entrevista, habría estado más tranquilo."
     },
     {
      "type": "p",
      "text": "Completa:"
     },
     {
      "type": "open",
      "id": "s4n_taller_3_1",
      "prompts": [
       "Si Carlos hubiera llegado puntual, __________.",
       "Si hubiera probado la conexión, __________.",
       "Si hubiera practicado las respuestas, __________.",
       "Si hubiera preguntado por el salario, __________."
      ]
     }
    ]
   },
   {
    "title": "E. Compara los significados",
    "blocks": [
     {
      "type": "p",
      "text": "A. Si tuviera dinero, viajaría a España."
     },
     {
      "type": "p",
      "text": "B. Si hubiera tenido dinero, habría viajado a España."
     },
     {
      "type": "p",
      "text": "¿Qué cambia?"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "En A imaginamos una situación presente o futura.",
       "En B imaginamos una situación pasada que no ocurrió."
      ]
     },
     {
      "type": "note",
      "text": "Elige la opción correcta"
     },
     {
      "type": "open",
      "id": "s4n_taller_4_1",
      "prompts": [
       "Si __________ más experiencia, aceptaría el puesto."
      ]
     },
     {
      "type": "p",
      "text": "A. tendría / B. tuviera / C. habría tenido"
     },
     {
      "type": "open",
      "id": "s4n_taller_4_2",
      "prompts": [
       "Si hubiera preparado mejor la entrevista, __________ más tranquilo."
      ]
     },
     {
      "type": "p",
      "text": "A. estaría / B. estaría siendo / C. habría estado"
     },
     {
      "type": "open",
      "id": "s4n_taller_4_3",
      "prompts": [
       "Si pudiera trabajar a distancia, __________ la oferta."
      ]
     },
     {
      "type": "p",
      "text": "A. aceptaría / B. habría aceptado / C. aceptara"
     },
     {
      "type": "open",
      "id": "s4n_taller_4_4",
      "prompts": [
       "Si hubiera preguntado por las condiciones, __________ mejor la oferta."
      ]
     },
     {
      "type": "p",
      "text": "A. compararía / B. habría podido comparar / C. pueda comparar"
     }
    ]
   }
  ]
 },
 {
  "key": "mira",
  "n": 5,
  "label": "Mira y escucha",
  "screens": [
   {
    "title": "Antes de ver",
    "blocks": [
     {
      "type": "p",
      "text": "Piensa:"
     },
     {
      "type": "open",
      "id": "s4n_mira_0_1",
      "prompts": [
       "¿Qué factores influyen en una decisión profesional?",
       "¿Qué preguntas harías antes de aceptar un trabajo?",
       "¿Qué errores evitarías en una entrevista?"
      ]
     }
    ]
   },
   {
    "title": "Vídeo auténtico",
    "blocks": [
     {
      "type": "p",
      "text": "Easy Spanish — Do You Like Your Job? | Easy Spanish 397"
     },
     {
      "type": "video",
      "source": "Easy Spanish",
      "title": "Do You Like Your Job? | Easy Spanish 397",
      "yt": "4PBpjhzmdOg",
      "url": "https://www.youtube.com/watch?v=4PBpjhzmdOg"
     },
     {
      "type": "p",
      "text": "Observa cómo hablan distintas personas sobre su trabajo y el empleo ideal."
     },
     {
      "type": "p",
      "text": "Durante el vídeo, identifica:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Una profesión mencionada.",
       "Una opinión sobre el trabajo.",
       "Una respuesta sobre el empleo ideal."
      ]
     }
    ]
   },
   {
    "title": "Más vídeos",
    "blocks": [
     {
      "type": "link",
      "source": "Linguatua",
      "title": "Condicional SIMPLE y COMPUESTO en español",
      "duration": "",
      "url": "https://www.youtube.com/watch?v=slO3tu5TftY",
      "text": "TAREA · abrir en YouTube (duración sin verificar)"
     },
     {
      "type": "link",
      "source": "BBC News Mundo",
      "title": "5 datos que revelan la crisis de la vivienda en España",
      "duration": "",
      "url": "https://www.youtube.com/watch?v=8pkMCuKr0Jo",
      "text": "EXTRA · abrir en YouTube (duración sin verificar)"
     },
     {
      "type": "link",
      "source": "Smile and Learn",
      "title": "TOMAR DECISIONES",
      "duration": "",
      "url": "https://www.youtube.com/watch?v=LRe3hGYS-r8",
      "text": "EXTRA · abrir en YouTube (enlace sin verificar)"
     }
    ]
   },
   {
    "title": "Después de ver",
    "blocks": [
     {
      "type": "open",
      "id": "s4n_mira_2_1",
      "prompts": [
       "¿Qué respuesta te llamó más la atención?",
       "¿Qué trabajo te gustaría hacer?",
       "Si pudieras elegir cualquier profesión, ¿cuál elegirías y por qué?"
      ]
     }
    ]
   },
   {
    "title": "Comprensión auditiva",
    "blocks": [
     {
      "type": "p",
      "text": "Escucha el audio «La decisión de Marta». No leas la transcripción mientras escuchas."
     },
     {
      "type": "pending",
      "text": "Audio «La decisión de Marta»: audio pendiente. Todavía no se ha generado."
     },
     {
      "type": "p",
      "text": "Primera escucha: comprende la situación general."
     },
     {
      "type": "p",
      "text": "Segunda escucha: responde las preguntas."
     },
     {
      "type": "open",
      "id": "s4n_mira_3_1",
      "prompts": [
       "¿Por qué Marta recibió una nueva oferta?",
       "¿Qué le preocupa?",
       "¿Qué condición quiere negociar?",
       "¿Qué consejo le da su hermano?",
       "¿Qué habría hecho Marta si hubiera conocido antes las condiciones?"
      ]
     }
    ]
   },
   {
    "title": "Verdadero o falso",
    "blocks": [
     {
      "type": "open",
      "id": "s4n_mira_4_1",
      "prompts": [
       "Marta está completamente satisfecha con su trabajo actual.",
       "La nueva empresa ofrece formación.",
       "Marta quiere aceptar sin negociar.",
       "Su hermano le recomienda analizar los gastos.",
       "Marta ha tomado ya una decisión definitiva."
      ]
     }
    ]
   },
   {
    "title": "Expresión oral",
    "blocks": [
     {
      "type": "p",
      "text": "¿Qué harías tú si recibieras una oferta parecida?"
     }
    ]
   }
  ]
 },
 {
  "key": "practica",
  "n": 6,
  "label": "Practica",
  "screens": [
   {
    "title": "Actividad 1. Elige el consejo más adecuado",
    "blocks": [
     {
      "type": "p",
      "text": "Situación A: Tu amigo quiere dejar su trabajo sin tener otra oferta."
     },
     {
      "type": "p",
      "text": "A. Yo que tú, lo dejaría todo hoy."
     },
     {
      "type": "p",
      "text": "B. Te aconsejo que busques otra oportunidad antes de dimitir."
     },
     {
      "type": "p",
      "text": "C. Si tuviera dinero, no trabajaría nunca."
     },
     {
      "type": "p",
      "text": "Situación B: Una compañera tiene una entrevista mañana y está nerviosa."
     },
     {
      "type": "p",
      "text": "A. Te recomiendo que practiques algunas respuestas."
     },
     {
      "type": "p",
      "text": "B. Si hubiera practicado ayer, tendrá éxito."
     },
     {
      "type": "p",
      "text": "C. Yo que tú, no ir a la entrevista."
     },
     {
      "type": "p",
      "text": "Situación C: Tu amigo recibió una oferta en otro país y no conoce el contrato."
     },
     {
      "type": "p",
      "text": "A. Aceptaría sin preguntar."
     },
     {
      "type": "p",
      "text": "B. Le aconsejaría que pidiera todos los detalles."
     },
     {
      "type": "p",
      "text": "C. Si hubiera vivido allí, aceptaría ayer."
     }
    ]
   },
   {
    "title": "Actividad 2. Completa el diálogo",
    "blocks": [
     {
      "type": "p",
      "text": "Ana: Me han ofrecido un trabajo en otra ciudad, pero no sé si aceptarlo."
     },
     {
      "type": "p",
      "text": "Luis: ¿Qué es lo que más te preocupa?"
     },
     {
      "type": "p",
      "text": "Ana: Tendría que vivir sola y pagar un alquiler."
     },
     {
      "type": "p",
      "text": "Luis: Yo que tú, __________."
     },
     {
      "type": "p",
      "text": "Ana: Sí, pero me da miedo equivocarme."
     },
     {
      "type": "p",
      "text": "Luis: Si __________ (tener) más información, __________ (poder) decidir mejor."
     },
     {
      "type": "p",
      "text": "Ana: Me gustaría __________."
     },
     {
      "type": "p",
      "text": "Luis: Te recomiendo que __________ antes de decidir."
     }
    ]
   },
   {
    "title": "Actividad 3. Reformula",
    "blocks": [
     {
      "type": "p",
      "text": "Ejemplo: No tengo experiencia. No puedo solicitar el puesto. → Si tuviera experiencia, podría solicitar el puesto."
     },
     {
      "type": "open",
      "id": "s4n_practica_2_1",
      "prompts": [
       "No tengo suficiente dinero. No puedo mudarme.",
       "No conozco a nadie en Madrid. Me cuesta imaginar mi vida allí.",
       "No preparé la entrevista. Me puse nervioso.",
       "No pregunté por el salario. No pude comparar las ofertas."
      ]
     }
    ]
   },
   {
    "title": "Actividad 4. Corrige los errores",
    "blocks": [
     {
      "type": "open",
      "id": "s4n_practica_3_1",
      "prompts": [
       "Si tendría más dinero, viajaría.",
       "Si hubiera estudiado más, habría conseguido mejores resultados.",
       "Te recomiendo que preparas la entrevista.",
       "Me habría gustado viajar más.",
       "Si hubiera salido antes, habría llegado puntual."
      ]
     },
     {
      "type": "p",
      "text": "Identifica las frases correctas y corrige las incorrectas."
     }
    ]
   }
  ]
 },
 {
  "key": "comunica",
  "n": 7,
  "label": "Comunica",
  "screens": [
   {
    "title": "Misión: una decisión profesional",
    "blocks": [
     {
      "type": "p",
      "text": "Trabajad en parejas."
     },
     {
      "type": "note",
      "text": "Estudiante A — Carlos"
     },
     {
      "type": "p",
      "text": "Quieres aceptar un puesto en Madrid, pero:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "No conoces todos los detalles del contrato.",
       "Te preocupa el coste del alquiler.",
       "Tu familia vive en otra ciudad.",
       "Quieres desarrollar tu carrera profesional."
      ]
     },
     {
      "type": "note",
      "text": "Estudiante B — Laura"
     },
     {
      "type": "p",
      "text": "Tu misión es ayudar a Carlos:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Haz preguntas.",
       "Expresa tu opinión.",
       "Dale consejos.",
       "Propón soluciones.",
       "Negocia alternativas."
      ]
     },
     {
      "type": "note",
      "text": "Requisitos de la conversación"
     },
     {
      "type": "p",
      "text": "Utilizad:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Dos expresiones para dar consejos.",
       "Dos expresiones para expresar opiniones.",
       "Una hipótesis presente o futura.",
       "Una hipótesis sobre el pasado.",
       "Una propuesta de negociación."
      ]
     },
     {
      "type": "note",
      "text": "Giro inesperado"
     },
     {
      "type": "p",
      "text": "Carlos descubre que el salario es inferior al esperado y que no puede trabajar desde casa."
     },
     {
      "type": "p",
      "text": "Continuad la conversación. ¿Cambiaría vuestra decisión?"
     }
    ]
   },
   {
    "title": "Producción individual",
    "blocks": [
     {
      "type": "p",
      "text": "Habla durante dos minutos: Una oportunidad que cambiaría mi vida"
     },
     {
      "type": "p",
      "text": "Explica:"
     },
     {
      "type": "open",
      "id": "s4n_comunica_1_1",
      "prompts": [
       "Qué oportunidad te gustaría tener.",
       "Qué harías si la consiguieras.",
       "Qué dificultades podrías encontrar.",
       "Qué habrías hecho de otra manera en una decisión pasada.",
       "Qué consejo darías a una persona en una situación parecida."
      ]
     }
    ]
   }
  ]
 },
 {
  "key": "ticket",
  "n": 8,
  "label": "Ticket de salida",
  "screens": [
   {
    "title": "Ticket De Salida",
    "blocks": [
     {
      "type": "p",
      "text": "Responde sin consultar las actividades anteriores."
     },
     {
      "type": "open",
      "id": "s4n_ticket_0_1",
      "prompts": [
       "Si tuviera más tiempo, __________.",
       "Yo que tú, __________.",
       "Si hubiera preparado mejor la entrevista, __________.",
       "Me habría gustado __________.",
       "Explica la diferencia entre:"
      ]
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Si tuviera dinero, viajaría.",
       "Si hubiera tenido dinero, habría viajado."
      ]
     },
     {
      "type": "p",
      "text": "Autoevaluación"
     },
     {
      "type": "p",
      "text": "Puedo:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Dar consejos y justificar mis opiniones.",
       "Expresar deseos y preferencias.",
       "Imaginar situaciones presentes y futuras.",
       "Hablar de oportunidades perdidas.",
       "Participar en una conversación y negociar soluciones."
      ]
     }
    ]
   }
  ]
 },
 {
  "key": "despues",
  "n": 9,
  "label": "Después de la clase",
  "screens": [
   {
    "title": "Escritura",
    "blocks": [
     {
      "type": "p",
      "text": "Escribe un texto de 150–180 palabras: Una decisión importante: ¿qué haría y qué habría hecho de otra manera?"
     },
     {
      "type": "p",
      "text": "Incluye:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Una situación real o imaginaria.",
       "Tres expresiones de consejo.",
       "Dos hipótesis presentes o futuras.",
       "Dos hipótesis sobre el pasado.",
       "Una reflexión personal."
      ]
     }
    ]
   },
   {
    "title": "Producción oral",
    "blocks": [
     {
      "type": "p",
      "text": "Graba un audio de 2–3 minutos: Si pudieras cambiar una decisión de tu pasado, ¿cuál cambiarías y por qué?"
     },
     {
      "type": "p",
      "text": "Utiliza:"
     },
     {
      "type": "list",
      "title": "",
      "items": [
       "Me habría gustado...",
       "Si hubiera...",
       "Habría...",
       "En mi lugar...",
       "Yo que tú..."
      ]
     }
    ]
   },
   {
    "title": "Preparación para la próxima sesión",
    "blocks": [
     {
      "type": "p",
      "text": "Busca una historia en español sobre una persona que tuvo que tomar una decisión difícil. Prepara tres ideas para compartirlas en clase."
     }
    ]
   }
  ]
 }
];

export const S04_BLOCK_IDS = S04_SECTIONS.flatMap((s) => s.screens.flatMap((sc) => sc.blocks.filter((b) => b.id).map((b) => ({ id: b.id, type: b.type, section: s.key, title: b.title || sc.title }))));
