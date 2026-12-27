# Acceso por rol — Spanish with Mo (2026-12-27)

Firebase identifica a la persona; D1 decide rol, estado, grupo y nivel.
La identidad debe estar verificada (Google o correo verificado).

| Cuenta | Abre | No abre |
|---|---|---|
| Visitante | Inicio, niveles, sesiones (vista previa), test, registro, login | Sesiones completas, paneles, tareas, Zoom, comunidad, datos |
| Pending / suspendido / sin asignar / sin verificar | Mi panel, Mi perfil, Configuración | B1.1 completo, tareas, Zoom, comunidad, chat, IA, profesor |
| Activo otro nivel o sin grupo | Mi panel, Mi perfil, Configuración | B1.1, tareas B1.1, Zoom, comunidad B1.1, profesor |
| Activo B1.1 con grupo | 8 sesiones B1.1, tareas de su grupo, perfil, pagos, progreso, comunidad/chat de su grupo, Zoom, IA, avisos | Panel del profesor, datos de otros, otros grupos |
| Profesor verificado | Panel del profesor y todo el sitio | — |

## Asignación de correo
1. Mohamed registra/aprueba el correo en Gestión de Alumnos.
2. Elige grupo; el nivel efectivo sale del grupo (B1 = B1.1).
3. Activo exige grupo. Correo duplicado (incluido googlemail) se rechaza.
4. El alumno entra con ese mismo correo verificado; el Worker pone cookie
   HttpOnly y sirve solo lo de su rol/nivel/grupo.

## Prueba de Mohamed (su clic es el juez)
- Sin entrar: abrir una sesión B1.1 directa → puerta de acceso, sin contenido.
- Profesor: login → Panel del profesor; abrir Alumnos y una sesión.
- Alumno B1.1 activo: login → Mi panel; abrir sesión, Mis tareas y Zoom.
- Pending u otro nivel: login → Mi panel; sesión directa → denegado claro.
- Móvil 390, noche y ES/EN/AR en login, puerta y panel.
