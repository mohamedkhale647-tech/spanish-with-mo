# Tareas de grabación: dónde vive el audio y borrado a 40 días

## Flujo
1. Mo publica una tarea de grupo con Entrega = «Grabación de audio ·
   1 minuto» en Gestión de Alumnos.
2. El alumno activo abre Mis tareas, graba desde el móvil (máx. 60 s),
   escucha la vista previa y envía.
3. La entrega aparece en Mis tareas y Mi perfil del alumno, en su
   Perfil completo y en Tareas, donde Mo la escucha, comenta y califica.

## Almacenamiento sin R2 ni tarjeta
- El audio comprimido (24 kbps, máx. 512 KB) se guarda en trozos base64
  en la tabla privada de Cloudflare D1 `submission_audio_chunks`.
- D1 `task_submissions` guarda los metadatos: alumno, tarea, sesión,
  duración, tamaño, fecha de vencimiento, estado, nota y comentarios.
- No hay enlace público: `GET /api/submissions/:id/audio` exige token
  Firebase y solo responde al alumno dueño o al profesor.
- Límites gratuitos: 5 grabaciones/día por alumno, 30 activas,
  8 MB por alumno y 500 MB totales de audios activos. Al llegar al
  límite, la página lo dice claro y no se pierde lo ya entregado.

## Borrado a los 40 días
- Cron diario del Worker (`17 3 * * *` UTC) más limpieza al abrir los
  endpoints: se borran los trozos de audio vencidos aunque nadie entre.
- Quedan en el perfil la entrega, la nota y los comentarios de Mo.
- Si Mo o el alumno eliminan la entrega, el audio se borra al momento.

## Etapa posterior
R2 solo si el volumen de audios crece y Mo decide activarlo; hoy no
hace falta ni se pide tarjeta.
