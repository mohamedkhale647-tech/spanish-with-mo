# Crear un usuario correo + contraseña en Firebase (Mohamed)

Solo si quieres crear la cuenta del profesor a mano en Firebase, como
hicieron otros agentes. La contraseña la escribes tú en Firebase:
nunca la mandes por chat.

## Pasos en el teléfono o el ordenador

1. Abre **Firebase Console** y entra con tu cuenta de Google.
2. Elige el proyecto **spanish-with-mo**.
3. En el menú pulsa **Build** y después **Authentication**.
4. Arriba pulsa la pestaña **Users** (Usuarios).
5. Pulsa el botón **Add user** (Añadir usuario).
6. Escribe el correo del profesor (Spanish with Mo o el 93) y una
   contraseña nueva que solo tú conozcas.
7. Pulsa **Add user** para guardar.
8. Antes de entrar, en **Authentication → Sign-in method** deja
   activados **Email/Password**, **Email link (passwordless)**,
   **Phone** y **Google**. Si Phone pide tarjeta, no la pongas:
   el alumno entra con correo.
9. Entra en el sitio: https://spanish-with-mo-site.mohamedkhale647.workers.dev/login/
   Escribe ese correo, aparecerá la contraseña, escríbela y pulsa
   **Entrar**. Debe abrir el panel del profesor sin cargar en bucle.

## Si el correo ya existe en Users

No crees otro. En la misma pestaña **Users**, pulsa los tres puntos
del usuario y elige **Reset password** para que Firebase te mande un
enlace a ese correo y pongas la contraseña nueva tú mismo. O en el
sitio pulsa **Crear contraseña** en la pantalla de Entrar.

## Roles (quién es quién)

- **Owner / profesor:** Spanish with Mo y la cuenta 93, con contraseña.
- **Teacher / assistant:** los asignas tú en el panel → **Roles**;
  entran con su correo y su contraseña.
- **Alumno:** correo (enlace) o teléfono (código SMS), sin contraseña.
  La cuenta 647 es alumno siempre.
