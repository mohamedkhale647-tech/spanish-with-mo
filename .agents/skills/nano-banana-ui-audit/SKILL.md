---
name: nano-banana-ui-audit
description: Audita y corrige el diseño UI/UX, los estados de interacción de botones, la coherencia entre temas Día y Oscuro, la sincronización de sesiones y el acceso por correo o teléfono en Spanish with Mo. Usa esta skill cuando el usuario pida criticar o mejorar capturas, revisar botones al tocar, unificar sesiones o flujos de login en dominios workers.dev de Spanish with Mo o aplicar el estándar Nano Banana en vista previa.
---

# Nano Banana UI Audit — Spanish with Mo (2027-01-02)

Autoridad: decisión explícita más reciente de Mohamed > `AGENTS.md` >
`docs/DEVELOPMENT-PROTOCOL.md` > `docs/SKILL.md` > esta skill.
«Nano Banana» aquí significa precisión editorial de la interfaz; nunca
imágenes generadas ni rostros humanos generados. Estados exactos:
IMPLEMENTED ≠ TESTED ≠ VISUALLY VERIFIED ≠ OWNER VERIFIED ≠ ACCEPTED;
NOT RUN ≠ PASS. Solo Mohamed marca los dos últimos.

## Cuándo usar

- Revisar o criticar capturas en móvil (360px y 390px) o escritorio
  (1440px) en modo Día y Oscuro.
- Corregir botones que pierden color o contraste al pulsar (`:hover`,
  `:active`, `:focus-visible`, `:disabled`, `aria-disabled`, `aria-busy`).
- Unificar el estado activo entre carruseles, barras de pasos y tarjetas
  de sesión (por ejemplo, en B1.1).
- Mejorar el flujo de acceso en `/login/` y `/app/profesor/` (Google,
  correo o teléfono con prefijo, manejo limpio de 401, 403 y reintento
  de red).

## Flujo de auditoría y corrección

1. **Auditar el estado visible antes de editar.** Separar los hechos
   visibles en la pantalla actual de las hipótesis de CSS o JavaScript.
   Revisar la pestaña activa o las capturas compartidas sin añadir
   marcos externos ni botones del visor. Medir con estilos computados
   (overflow, objetivos táctiles ≥44px, contraste, errores de consola)
   antes de tocar código; corregir solo huecos reales en su archivo
   propietario y borrar el código duplicado sustituido en el mismo
   commit, sin apilar otra capa de overrides.
2. **Aplicar la paleta y el sistema visual.**
   - Día: superficie crema cálida (`#FAF8F3`), textos y CTA principales
     en azul marino (`#0F2744`) y acentos dorados contenidos (`#C99A2E`;
     dorado de texto sobre claro `#8A6A1F`).
   - Oscuro: fondo uniforme (`#000000`), borde dorado fino (`#C99A2E`) y
     contraste alto sin parches grises ni cajas recortadas detrás del
     logotipo. El logo original va sin recuadro blanco/gris (fondo
     transparente; en Oscuro, borde dorado fino de 1px) y nunca recibe
     la marca de navegación activa (`.on`/`aria-current`) que pinta el
     recuadro gris detrás de la marca.
3. **Blindar botones y estados interactivos.** Centralizar `:hover`,
   `:active`, `:focus-visible`, `:disabled`, `aria-disabled` y
   `aria-busy` en el propietario principal de estilos
   (`assets/swm-design-system.css`) para evitar destellos blancos,
   mantos oscuros o bucles de reintento. Ningún estado baja la
   opacidad: `disabled`/`aria-busy` conservan color y contraste
   completos (≥4.5:1 medido) y se leen por cursor y borde discontinuo.
   En Oscuro, el botón primario blanco también cambia en
   `:hover`/`:active` (nunca queda inmóvil por un `!important` de base).
   El dorado al pulsar mantiene texto marino con contraste ≥4.5:1.
4. **Sincronizar sesiones y bloques.** Un solo propietario controla el
   paso activo del carrusel, la barra de modo (En clase/Libro/PDF/
   Repaso) y la tarjeta de clase en todas las sesiones (no solo en la
   sesión actual): `assets/swm-session-shell.js` (`SWMSessionSync`).
   Los scripts inline de sesión solo muestran/ocultan secciones y
   delegan la marca activa; `swm-theme.js` y `session-router.js` no
   marcan pasos. Sesión 6: no tocar `SWM_KEY`/`off()` sin orden de
   Mohamed. Márgenes limpios y sin cortes bruscos en el borde inferior
   ni tarjetas desbordadas: una rejilla de 3 columnas dentro de una
   columna lateral estrecha usa
   `repeat(auto-fit,minmax(min(100%,220px),1fr))`, nunca 3 columnas
   fijas que recortan el texto a 1440px.
5. **Refinar el acceso por correo o teléfono.** Permitir entrar con
   Google, correo o teléfono (prefijo por defecto +20, Egipto; sin
   prefijo se asume +20), validar el formato
   (`assets/swm-login-validate.js`), respetar el parámetro de retorno
   `next` (solo rutas internas seguras) y separar: 401 → redirigir a
   `/login/?next=…` (con guarda anti-bucle), 403 → «sin permiso»
   explícito con CTA a Mi panel y sin reintento, fallo de red/timeout
   → exactamente 1 reintento automático y después botón manual.
   Nunca «enviado/entraste» sin confirmación real del proveedor.
6. **Verificar y reportar el delta.** Comprobar 360px, 390px y 1440px
   en Día y Oscuro, confirmar cero desbordamiento horizontal y
   reportar solo causa, archivos modificados, commit y estado de vista
   previa, con capturas limpias (sin marco gris ni botones del visor).

## Restricciones y bordes

- Trabajar siempre en rama de vista previa; nunca push a `main`, merge
  ni despliegue a producción, ni tocar secretos, DNS, Firebase o D1.
  El push a Preview necesita aprobación exacta separada de Mohamed.
- Mantener la capitalización coherente en español (frase, no Title
  Case; días de la semana en minúscula) y evitar mezclar idiomas en el
  titular principal.
- Si una sesión requiere autenticación y devuelve 401, no inventar
  datos del panel; mostrar el estado de acceso correspondiente.
- Marca: solo «Spanish with Mo», pie con año dinámico
  «© <año> Spanish with Mo». 12 subniveles A1.1–B2.3, B2 sin anunciar,
  sin precios. Sin Tailwind/React; vanilla HTML/CSS/JS.
