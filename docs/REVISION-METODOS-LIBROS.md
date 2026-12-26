# Revisión de métodos y libros — 26/12/2026

Autorización de Mohamed (26/12/2026): usar todos los métodos posibles.
Regla que no cambia: **ningún texto protegido se copia**. Los libros dan la
modalidad y el orden; los ejemplos, frases y actividades del sitio son
originales. Perplexity u otro buscador puede ayudar a investigar, pero no es
una fuente de contenido: todo lo que entra se contrasta con las bases de abajo.

## Bases que gobiernan el contenido

| Base | Qué aporta al sitio |
|---|---|
| Documento Maestro de Mohamed | Sesión live de 120 min + repaso, árabe tras botón, respuestas ocultas, hablar primero, nada inventado |
| CEFR + PCIC (Instituto Cervantes) | Nivel real A1–B1 y frases «puedo…» por sesión |
| *Gramática de uso* (modalidad) | Usos uno a uno, ejemplo vivo, regla en una línea, «Ahora tú» |
| *Viva el Vocabulario* B1-B2 (modalidad) | Vocabulario por campos y lectura; en S6 el texto íntegro Unidad 10B p.60 |
| *Uso interactivo del vocabulario* (modalidad) | Palabra dentro de frase y de tarea, no lista suelta |

## Métodos aplicados (todos, combinados)

| Método | Dónde vive en el sitio |
|---|---|
| Enfoque comunicativo | Conversación 05: preguntar · escuchar y resumir · responder |
| Enfoque por tareas | Cada sesión termina en una tarea de habla real (contar, aconsejar, recomendar) |
| Enfoque léxico | Bloques que van juntos: «de repente», «ya no», «yo que tú», «te recomiendo que» |
| Notar la forma | Escucha/Vídeo primero; la forma nueva se marca dentro de frases oídas |
| Entrada comprensible | Entrevistas reales verificadas (oEmbed), nunca canales de enseñanza |
| Producción con apoyo | Modelo de 30 s, «Empieza así», 3 frases propias antes de hablar |
| Recuperar de memoria | Paso 0 y «Antes de empezar · de memoria» en el bloque Método completo |
| Repaso espaciado | Hoy / mañana / 3 días / 7 días, con casillas guardadas en el navegador |
| Mezclar sesiones | En el repaso de 3 días se mezcla la sesión con la anterior |
| Imitar el ritmo | Pronunciación por sesión: acento, pausa y entonación, no solo sonidos |
| Dictado y reconstrucción | Dictados de Escucha y respuestas que se comprueban después de hablar |
| Corrección diferida | 3 errores sin nombres, después del turno, nunca en medio |
| Contraste con el árabe egipcio | Botón «بالعربي» en cada bloque Método completo |
| Registro tú/usted | Nota por sesión: amigo, cliente, entrevista, evaluación |
| Evaluación formativa | «Puedo hacerlo» por sesión en /metodo/ y salida de 3 frases + grabación de 1 min |
| Estrategias de examen | S8: leer la pregunta dos veces, subrayar qué pide, hablar claro y despacio |

## Evaluación medida (auditoría automática, 8 sesiones)

Lo fuerte ya estaba: imitación (22–76 menciones por sesión), dictado,
autocorrección, grabación de 1 minuto y árabe tras botón.
Lo débil que faltaba, medido por conteo de términos:

- **Pronunciación**: 0 menciones en S1, S4, S5, S7 y S8.
- **Estrategia de lectura**: 0 en S1–S5, S7 y S8.
- **Registro formal/informal**: 0–2 por sesión.
- **Frecuencia de uso**: casi ausente.
- **«Puedo…» explícito**: 1–6 por sesión, sin lista cerrada por sesión.

## Lo aplicado en esta entrega

1. **`assets/swm-metodo.js`** — bloque plegado «Método completo» en S1–S5, S7
   y S8 (la Sesión 6 modelo no se toca sin decisión de Mohamed): puedo…,
   de memoria, palabras que van juntas, pronunciación, estrategia de
   lectura/escucha, tú/usted, árabe tras botón, repaso espaciado con
   casillas guardadas y salida de hoy. Contenido original por sesión.
   Se carga desde `assets/swm-theme.js`, que todas las sesiones ya cargan:
   una sola subida pequeña en vez de siete archivos de 3,5–4,4 MB.
2. **`/metodo/`** — página del estudiante «Método y repaso»: la ruta de cada
   sesión, el plan de repaso en días separados y la lista «Puedo hacerlo»
   de las 8 sesiones con casillas guardadas. Enlazada en el menú del
   estudiante y en Recursos.
3. Este informe.

## Pendiente, sin inventar

- Sesión 6: fecha fija «21/12/2026», árabe visible en el encabezado, 7 fotos
  «Foto: Pexels» sin autor, sin las 7 rutas, clips 5–8. Decisión de Mohamed.
- Minuto y frase literal de cada clip («DESDE EL INICIO»).
- Audio real de Escucha: de Mohamed y su equipo; la voz del navegador es
  solo respaldo temporal etiquetado.
- Escritura de datos (tareas, preferencias): necesita las reglas de
  Firestore de Mohamed.

## Límites de esta revisión

Auditoría automática de código/texto para ahorrar crédito. No se hizo clic
con la cuenta de Mohamed dentro de cada sesión ni se escuchó cada audio.
