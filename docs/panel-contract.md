# Panel contract — Spanish with Mo (skill persistente del repo)

> Regla obligatoria: antes de editar el panel, el login o los roles en
> cualquier cambio futuro sobre `main`, lee y respeta este archivo.
> El chat no guarda skills; este contrato sí.

## Superficies

- Login: `/login/` — flujo normal de sitio web. Alumno: correo o
  teléfono + botón, sin contraseña ni registro propio. Staff
  (owner/teacher/assistant): correo + contraseña con ojo mostrar/ocultar.
  Google abre el selector de cuentas del dispositivo.
- Panel: `/panel` → gestión de alumnos del profesor.

## Diseño y navegación

- Encabezado único y limpio: logo/nombre, nivel, modo noche/día y
  cerrar sesión, sin huecos raros ni elementos pegados.
- Acciones principales (`Registrar alumno`, `Crear grupo`,
  `Solicitudes`, sesión de hoy) en UN menú desplegable `Acciones`.
- Navegación por vistas/botones: Solicitudes, Alumnos, Roles, Niveles
  (A1–B2, B1 activo), Sesiones, Tareas; test de nivel y grupos
  accesibles desde el panel sin saturar la pantalla.
- Alumnos en tarjetas/íconos compactos, 24 por carga con «Ver más»
  (lazy). Al abrir uno: solo su ficha/acciones en modal dedicado.
- Identidad: blanco/off-white, azul marino, dorado solo como acento;
  noche negro verdadero. Móvil primero (390px, sin scroll horizontal
  ni texto cortado), objetivos táctiles ≥44px, contraste ≥4.5:1.
- Carga ligera: núcleo inicial mínimo (grupos, alumnos, avisos);
  sesiones/tareas/entregas/roles solo al abrir su pestaña. Sin
  re-renders en bucle; cada botón responde con procesando/éxito/error.

## Roles y acceso

- `owner`: Spanish with Mo y cuenta 93, fijos. `student`: cuenta 647
  siempre, salvo cambio explícito en el panel.
- `teacher` / `assistant` se asignan y revocan desde el panel
  (pestaña Roles) con sus grupos, sin tocar código.
- `assistant`: solo sus grupos; bloqueado en pagos, datos sensibles,
  configuración global y gestión de roles (también en servidor).
- D1 es la fuente de verdad; Firebase es solo login. El alumno ve
  solo su nivel/grupo; datos del profesor nunca en pantalla de alumno.

## Firebase

- Inicialización única y protegida en todo el sitio:
  `getApps().length ? getApp() : initializeApp(cfg)`. Nunca un
  `initializeApp` sin guardia: produce
  `Firebase App named '[DEFAULT]' already exists`.
- Ninguna puerta de comprobación cuelga: timeout corto, un solo
  movimiento automático y resultado claro con botón.
- `firestore.rules` del repo es el bloque final para publicar en
  Firebase Console → Firestore Database → Rules.

## PROHIBICIONES

- No duplicar «Saltar al contenido» visible ni botones (nada de
  `Registrar alumno` o `Salir` repetidos, ni botón flotante de tema).
- No dejar dos `X` en el buscador: una sola, visible solo al escribir.
- No amontonar alumnos ni mostrar «Cargando datos» cuando está vacío:
  estado vacío claro con acción real.
- No repetir parches sin base: causa raíz primero, capa única con
  marca, sin capas pegadas unas sobre otras.
- No tocar Firebase sin avisar qué cambio manual toca en Console
  (Auth, Firestore rules, índices) en el reporte de entrega.
- No inventar datos, métricas, sesiones ni niveles; cero fake.
- No afirmar «en vivo» desde el commit: verificar en el enlace real
  y decir qué no se comprobó (clic de Mohamed = juez final).
