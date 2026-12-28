# Auditoría total — 2026-12-28

## Cambios recientes publicados (main)
- `831bdce` Login simple: Correo → Continuar, alumno con enlace, profesor con contraseña, Google con selector de cuentas.
- `8d0d417` Alumno sin contraseña: enlace seguro al correo; profesor con contraseña.
- `276d42e` Puertas sin cuelgue: owner a profesor, alumno a su panel, plazo 3.5s, sin página negra pegada.
- Roles database: owner solo Spanish with Mo + cuenta 93; cuenta 647 student siempre (Worker/Firestore/Storage).
- `72604ca` core/site-guards.css exacto; `4bbe0f4` puerta Alumnos con plazo.
- `3c0ab11` core/site-state.js; `a8741bf` store único nivel/grupo.
- `235f906` app/alumnos Command Center por pestañas; `12092d3` Calendario BI/UX datos reales desde 0.
- `c32fa07`/`ff6e106` auditoría sesión viva + CSS exacto de Mohamed.

## Botones/enlaces
- 137 páginas HTML · 2022 botones · 923 enlaces · 109 onclick inline (paneles/sesiones, handlers existentes).
- 0 archivos con IDs duplicados · 613 imágenes, 0 sin alt · 0 sin viewport.
- `node tools/check-site.mjs`: 0 errores duros, 27 enlaces internos, 0 rotos, 6 avisos conocidos (minutos/frase literal de clips pendientes, sin inventar).
- Nuevo `node tools/audit-buttons.mjs` para repetir esta auditoría en cada cambio.
- No comprobado aquí: clic con cuenta owner/student real en el teléfono de Mohamed.

## Seguridad y duplicación
- Owner: Spanish with Mo + 93. Student: 647 y alumnos (solo sus datos/grupo). Visitante: solo público.
- D1 decide rol/estado/grupo/nivel; Firebase identifica; Worker sirve páginas privadas tras cookie HttpOnly + fila D1.
- Alumno entra por enlace seguro a su correo (sin contraseña); profesor solo Mohamed con correo+contraseña; Google `prompt=select_account`.
- Sin IDs duplicados; capas de tema con marca única por capa; assets `swm-*`/`core/*` con `Cache-Control: no-cache`.
- Bundle viejo `app/assets/app.*.js` (1.6MB) no referenciado por HTML: no se borra sin decisión de Mohamed.

## Repos aplicados (dentro de la identidad)
- ui-ux-pro-max (`nextlevelbuilder/ui-ux-pro-max-skill`, MIT): regla 18b, contraste/foco/alt/targets 44px/móvil 390/noche negra; evidencia en audit-buttons + check-site.
- Design system propio: paleta `#0F2744`/`#FAF8F3`/`#C99A2E`, tarjetas blancas borde `#E2E8F0` radio 12px, store único y site-guards.
- Plugins internos `assets/swm-plugins.js`: timer/recorder/adaptive/dashboard/i18n (regla 18c), sin claves ni datos de alumnos.
- Recursos completos y licencias: `docs/RECURSOS-GITHUB.md`. Ningún repo externo se copia entero.

## Pasos solo de Mohamed
1. Google `redirect_uri_mismatch`: añadir en Google Cloud → Credentials → OAuth client de Firebase → Authorized redirect URIs: `https://spanish-with-mo-site.mohamedkhale647.workers.dev/__/auth/handler`
2. Enlace de alumno: Firebase → Authentication → Sign-in method → Email/Password → activar Email link (passwordless) si da operation-not-allowed.
3. Publicar `firestore.rules` en Firebase → Firestore Database → Rules → Publish (texto completo ya entregado).
4. Cloudflare: nada nuevo que crear ahora. Vectorize opcional pendiente de crear índice si quiere búsqueda semántica real.
