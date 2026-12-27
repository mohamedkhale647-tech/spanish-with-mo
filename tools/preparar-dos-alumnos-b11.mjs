// Preparación segura de 2 alumnos B1.1: solo placeholders, sin datos
// personales ni contraseñas. No escribe nada; imprime la checklist.
const alumnos = [1, 2].map((n) => ({
  nombre: `{{NOMBRE_${n}}}`, email: `{{EMAIL_${n}}}`,
  whatsapp: `{{WHATSAPP_${n}}}`, nivel: "B1.1",
  grupo: "B1.1 Grupo 1", estado_al_aprobar: "active",
}));
console.log(JSON.stringify({ alumnos, pasos: [
  "Alumno: /register/ con su correo y su propia contraseña",
  "Mo: /login/ (profesor) -> /app/alumnos/ -> aprobar B1.1 + grupo",
  "Alumno: /login/ -> /panel/ -> Sesiones B1.1 + Mis tareas",
  "Entrega de prueba -> aviso a Mo en Gestión de alumnos",
] }, null, 2));
