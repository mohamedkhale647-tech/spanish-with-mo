# Revisión profunda · B1.1 Sesión 1 «Anécdotas: ¡qué me pasó!» · 2026-12-26

Revisión lenta de una sola sesión: contenido, diseño y evidencia medida en el código.
No es una revisión rápida de todo el sitio.

## Evidencia medida (antes de corregir)

| Sección | Plegables | Fotos | Retos «Convertirlo» | «Ver respuesta» | Palabras aprox. |
|---|---|---|---|---|---|
| 01 Escucha | 17 | 17 | 4 | 10 | 1.686 |
| 02 Gramática | 38 | 8 | 4 | 1 | 1.878 |
| 03 Vídeo | 53 | 1 | 4 | 0 | 4.183 |
| 04 Vocabulario y lectura | 108 | 48 | 0 | 48 | 2.638 |
| 05 Conversación | 18 | 3 | 5 | 13 | 2.433 |
| 06 Práctica | 19 | 6 | 4 | 4 | 1.221 |
| 07 Cierre | 14 | 1 | 4 | 9 | 836 |

- Total: 268 plegables, 84 fotos únicas con «Foto: Autor · Pexels» (0 sin autor, 0 sin alt),
  8 clips únicos con «Repetir el fragmento» ×8, audio real incrustado (7 audios), ~14.900 palabras visibles.
- Limpio: 0 «feedback/Dashboard/Home/certificable», 0 alert, 0 IDs duplicados.

## Errores encontrados y corregidos en esta sesión

1. **Evaluación predecible (grave):** en las 33 preguntas de opciones, la respuesta correcta
   era SIEMPRE la opción A (33/33 en posición 0). El alumno podía acertar sin saber.
   Corregido: rotación determinista por pregunta → posiciones 11 / 11 / 11 (A/B/C),
   con la clave `data-ok` viajando con cada botón y etiquetas A·B·C reescritas.
2. **Contraste gramatical con tiempo mezclado:** «Sus amigos se sorprenden» (presente)
   frente a «se le había caído» rompía el contraste pasado/pasado de la sesión.
   Corregido a «se sorprendieron» en la foto, la pregunta y la respuesta modelo.
3. **Método de conversación no explícito en 05:** faltaban por escrito el modelo de
   30 segundos, escribir 3 frases antes de hablar, dos turnos de 2 minutos con dos
   preguntas y resumen del que escucha, corrección después (3 errores, sin nombres) y
   la salida (3 frases corregidas + grabación de 1 minuto). Añadido como plegable
   «El método de hoy · preguntar · escuchar y resumir · responder», cerrado al abrir.
4. **Banco de palabras trivial:** 47 tarjetas mostraban el ejemplo y pedían decir
   «esta frase», con la respuesta idéntica visible arriba: copiar, no recordar.
   Corregido el aviso a «Tapa el ejemplo. Di una frase tuya con esta palabra, sin mirar.»
   (recuperación de memoria; el modelo sigue oculto tras «Ver respuesta esperada»).
5. **Paleta vieja en el CSS de la sesión:** navy/dorado antiguos (#0E3A6E/#C9A227)
   sustituidos por el blanco/marine vigente (#0B3D6E/#082F55, fondo #F8F7F3).

## Lo que sigue débil / pendiente (sin inventar)

- 03 Vídeo es la sección más densa (4.183 palabras) y los 8 clips son del mismo canal
  (AprendemosJuntos): falta variedad real y el minuto/frase literal de cada clip
  sigue «DESDE EL INICIO», pendiente de verificación, no inventado.
- 04: el texto «Un día de mala suerte» es texto de la sesión, no un texto íntegro de
  libro documentado como el de S6 (Viva Unidad 10B p.60); si Mohamed quiere texto de
  libro aquí, hay que documentar cuál. La leyenda/timer conviven con texto+preguntas+banco.
- Densidad total alta (~14.900 palabras): la sesión es completa pero pesada para
  estudiar solo; recortar exige decisión de Mohamed sobre qué sale, no se borra nada aquí.
- No verificado: clic con la cuenta de Mohamed, escucha real de cada audio,
  correspondencia frase escrita/voz en Escucha, vista móvil 390 en vivo.
  La comprobación fue sobre el código y el texto para cuidar el crédito.

## Fuentes del contenido

Documento Maestro (gobierna) · modalidad de Gramática de uso y Viva el Vocabulario
sin copiar textos · CEFR/PCIC para el nivel B1.1 · clips reales verificados por oEmbed ·
fotos Pexels con autor · audio grabado incrustado. Perplexity no es fuente de contenido.
