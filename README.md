# SaveArt

**SaveArt** es un taller digital de net.art. La web invita a explorar ideas visuales, dibujar y guardar obras propias. Se puede empezar por una de tres temáticas: Cyberpunk, Surrealismo o Naturalismo.

**Integrantes:** Kilian De Oliveira Fernandez y Alex Banzo  
**Asignatura:** Web Dinámica · Práctica 2

## Visitar y usar la web

Web publicada en Firebase Hosting: https://p2-saveart.web.app/

1. En la portada puedes leer una breve presentación y ver ejemplos.
2. Pulsa **Crear cuenta** para registrarte con correo, contraseña y alias artístico, o **Iniciar sesión** si ya tienes una cuenta.
3. Una vez dentro, abre **Temáticas** y elige una propuesta para entrar en el lienzo.
4. Dibuja con pincel, cambia el color o el grosor, usa el borrador y añade sellos. También puedes deshacer o limpiar el lienzo.
5. Guarda la obra para encontrarla en **Mis obras**. Desde allí puedes volver a abrirla, editarla o eliminarla.
6. La **Galería** muestra obras de ejemplo. Puedes filtrarlas y marcar favoritas.
7. En el **Chat** puedes enviar mensajes que aparecen en tiempo real para las demás personas conectadas.

La portada y los ejemplos se pueden ver sin cuenta. Las herramientas y las demás secciones requieren iniciar sesión. La sesión dura mientras la pestaña permanece abierta; al cerrar la pestaña, la web volverá a pedir el acceso.

## Qué se ha creado y qué se ha usado

- **Vue 3 y Vite** organizan y ponen en marcha la aplicación.
- **Vue Router** permite recorrer las distintas secciones sin salir de la web.
- **Tailwind CSS** y estilos propios dan forma a la interfaz oscura y adaptable.
- **GSAP** añade movimiento al cambiar de sección. La animación se puede pausar y respeta la preferencia del dispositivo para reducir movimiento.
- Un **archivo JSON propio** reúne temáticas, preguntas creativas y ejemplos de obras.
- **Firebase Authentication** gestiona el registro y el inicio de sesión.
- **Cloud Firestore** guarda el perfil y las obras en la cuenta de cada persona. La contraseña la gestiona Firebase Authentication y no se guarda en Firestore.
- Las ilustraciones SVG de las temáticas y de las obras de muestra se prepararon para este proyecto.

## Qué se guarda

Las obras se guardan en la cuenta de la persona que las crea, para poder retomarlas al volver a iniciar sesión. Las reglas de Firestore limitan el acceso a las obras de su propietario.

Los favoritos y las frases nuevas del Muro se guardan solo en ese navegador; no se comparten entre dispositivos. El Muro es una pared de frases, no un chat en directo.

## Abrir el proyecto en tu ordenador

Necesitas Node.js 20.19 o superior, o 22.12 o superior.

La forma sencilla es hacer doble clic en **Abrir_SaveArt.command** y dejar abierta la ventana de Terminal que se inicia.

Si prefieres abrirlo manualmente, entra en la carpeta WEB desde Terminal y ejecuta:

    npm install
    npm run dev

Abre en el navegador la dirección local que aparece. Para preparar una versión de producción, ejecuta:

    npm run build

## Secciones del proyecto

- src/views contiene las pantallas de Inicio, Temáticas, Lienzo, Galería, Mis obras y Muro.
- src/components contiene los elementos reutilizados, como el lienzo, la navegación y las tarjetas.
- public/arte contiene las ilustraciones y public/data/saveart.json contiene los ejemplos y preguntas.
- docs contiene la memoria, las especificaciones, la guía y el guion de presentación.

## Publicación

- Firebase Hosting: https://p2-saveart.web.app/
- GitHub Pages: https://kilian-k3.github.io/P2_SaveArt/

