# Tareas: grabación, escritura, 40 días y feedback automático

- El estudiante graba (máx. 90 s, 32 kbps) o escribe en **Tareas → Enviar mi tarea**.
- Audio: colección existente `voice_clips` (base64 en Firestore, límite actual 800.000
  caracteres ≈ 600 KB; 90 s a 32 kbps ≈ 360 KB, cabe). No se usa Firebase Storage
  (en planes nuevos puede exigir facturación) ni ningún servicio de pago.
- Envío: colección existente `ent_Submission` con `file_uri`, `response`,
  `auto_feedback`, `auto_score` y `expires_at` = envío + 40 días.
- Borrado: al abrir la app se borran los envíos/clips vencidos (el estudiante los
  suyos; el profesor todos los que las reglas le permitan). Para borrado garantizado
  aunque nadie entre: Firebase Console → Firestore → TTL policy sobre `expires_at`
  en `ent_Submission` y `voice_clips` (gratis).
- Feedback automático: reglas en el navegador (duración, palabras, estructuras:
  si+condicional, quiero/recomiendo que+subjuntivo, porque, orden, opinión,
  ventajas, meta, antes/ahora, ya había). No es IA externa; Mo ve el mismo
  feedback en los cuadrados Grupo → estudiante → envíos y corrige en clase.
