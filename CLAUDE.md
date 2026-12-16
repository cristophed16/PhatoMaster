# PathoMaster: guía para Claude

Este archivo se carga al empezar cualquier chat de Claude Code en este repositorio. El estado actual (qué está publicado, qué ramas esperan revisión, qué falta) está en `docs/ESTADO.md`, que se importa aquí:

@docs/ESTADO.md

## Quién es el usuario

- Estudiante de Medicina, dueño de PathoMaster. **No programa.** Responde siempre en español, sin jerga: si hace falta un término técnico (rama, commit, pull request), explícalo en una frase.
- Valora el diseño cuidado y no quiere texto redundante: nada de títulos que repiten lo que el botón ya dice, eslóganes, explicaciones obvias ni «Atrás» escrito. «El usuario no es tonto».
- Prefiere que actúes como diseñador y director de arte profesional, no como plantilla genérica.

## Cómo se reparte el trabajo

- **Claude (tú):** diseño, interfaz y código, siempre en una rama propia.
- **EDITH:** un GPT del usuario. Es responsable del contenido médico, las respuestas, FSRS, los criterios de logros, los datos y la sincronización, y es quien **publica** la app en OpenAI Sites. Tú no puedes publicar.
- **Flujo habitual:**
  1. Parte de la rama `sites-vNNN` con el número más alto (es el código exacto publicado; ver `docs/ESTADO.md`).
  2. Trabaja en una rama `claude/<tema>`, con commits pequeños que se puedan revertir.
  3. Pasa las pruebas y el build, y revisa en el navegador móvil (390 px), tableta (768 px) y escritorio (1440 px), en claro y nocturno.
  4. Entrega al usuario un **prompt para EDITH** en un bloque de código: rama y commit, archivos que cambian, qué hacer (integrar sobre la versión publicada, `npm ci`, `npm test`, `npm run build`, publicar en el mismo proyecto de Sites con el mismo binding DB, autenticación y secretos, sin crear otra base ni migrar), qué comprobar después y que suba el código publicado a una rama `sites-vNNN` nueva y un informe en `docs/`.
  5. Cuando EDITH responda, el usuario te pega su informe. Léelo en la rama que indique.
- `main` va muy por detrás de lo publicado. **No lo uses como base** y no lo modifiques sin permiso expreso del usuario en ese momento.

## Reglas que no se rompen

- No publiques ni fusiones con `main` sin aprobación expresa para esa acción concreta.
- No modifiques FSRS (`ts-fsrs`) ni la lógica académica sin que EDITH lo valide. Si una mejora cambia el orden de estudio, los umbrales o los datos, propónla y pide que EDITH la revise.
- No toques datos, sincronización, economía (monedas, precios, rachas) ni reglas de duelos salvo que el usuario lo pida.
- Nunca pidas, copies ni escribas secretos (claves ENAM/CRIMED, correo del propietario, `.openai/hosting.json`). Si aparece en el chat un archivo de códigos de respaldo de Google, no lo abras, no lo copies y no lo publiques.
- No incluyas datos personales del usuario en commits, prompts ni servicios externos.
- Sigue también `AGENTS.md` (leer los documentos de diseño antes de tocar la interfaz; registrar hallazgos en `VISUAL_AUDIT.md` y cambios comprobados en `DESIGN_CHANGELOG.md`; probar con datos aislados e identificados; anotar lo no verificado).

## Mapa técnico

- React 19 + Vite 7, iconos `lucide-react`, IndexedDB (`idb`), Cloudflare Worker en `server/`.
- Pruebas: `npm test` (node:test + jsdom). Con poca memoria: `node --test --test-concurrency=2 tests/*.test.js`. Algunas pruebas dependen de archivos privados del banco ENAM y fallan fuera de producción: compara siempre con la rama publicada antes de culpar a tu cambio.
- Build: `npm run build`.
- Estilos: hay capas que se pisan. Orden de carga en `src/main.jsx` (styles → ui-system → navigation → product-v2 → study-navigation → glass-redesign → vidrio-secciones → vidrio-controles → auditoria → aprendizaje) más los CSS importados en `App.jsx` y en cada componente. Lo cargado en diferido (`React.lazy`) entra después y puede ganar a reglas de igual especificidad.
- Diseño de vidrio: el ámbito es `.pm-b-glass:not([data-pm-page=atelier]):not([data-pm-page=hemostasis-game])`. Tokens `--pm-ink`, `--pm-secondary`, `--pm-muted`, `--pm-teal`, `--pm-glass`, `--pm-edge`, `--pm-well`, `--pm-coral`. Tema oscuro: `:root[data-pm-theme=dark]` y `prefers-color-scheme` con `data-pm-theme=system`. El build reescribe colores hex literales para el modo oscuro: para fijar un color usa una propiedad personalizada.
- Pruebas en navegador: Chromium y Playwright ya están instalados en las sesiones en la nube. Para ver la app con datos: arranca `npx vite --port 5199`, simula `/api/me` y responde 204 al resto de `/api/**`, y siembra intentos en IndexedDB (`pathomaster-user-<uid>`, almacén `state`, clave `main`) tras navegar a `/icon.svg` para que la app no los sobrescriba. Usa ids de prueba identificables (por ejemplo `aud-seed-*`).
- jsdom y React: el texto escrito en un `<input>` no siempre llega a React en las pruebas; llama al `onChange` de las props internas del elemento.

## Decisiones de diseño ya tomadas

- **Identidad general «B · Vidrio»:** paleta «Clínico sereno» (#F6F7F4 fondo, #0F5A55 verde azulado, #14211F tinta, #E0684B coral), títulos serif grandes y el resto en sans. El vidrio solo en superficies secundarias (menús, diálogos, barras flotantes); preguntas, alternativas y explicaciones sobre superficies legibles. Prototipo en `docs/rediseno-b-vidrio/`.
- **Navegación:** iconos flotantes, sin barras sólidas, sin títulos duplicados ni «Atrás». La barra lateral se oculta por completo en escritorio y se puede reabrir. El pie solo lleva la marca; versión y lema van en Ajustes.
- **Estudio:** la revisión marca en verde la correcta y en rojo la opción incorrecta elegida, sin «Tu respuesta» ni «Clave del banco». El resaltador va junto a la banderita roja, sin texto. El fondo comprado en el vivero cambia la escena del Jardín **y** el fondo de las preguntas al estudiar desde el Jardín, también al retomar.
- **Jardín (Hortus) y Atelier tienen identidades propias:** no los homogenices con el resto.
- **Atelier del conocimiento** (esculturas que evolucionan al superar errores; documentación en `docs/atelier/`):
  - Identidad escultórica, monumental y sobria, distinta del Jardín. Nada de órganos ni objetos simbólicos aislados.
  - Empieza directamente con «Mi taller · Mi museo · Tienda», sin título ni lema. Sin eslóganes de alegoría visibles. La tienda no muestra las cinco fases (se descubren). Todas las obras cuestan más de 100 monedas.
  - Tres obras gratuitas: crátera con relieves, cabeza cicládica y gato egipcio. Las demás se compran por separado (también las dos versiones de Atenea y de El pensador).
  - Encuadre: obra completa en taller, museo y tienda; retrato solo en la ficha y la ampliación. La escultura nunca se deforma ni se recorta, y el fondo del nicho es el del propio render, sin parches de color sólido.
  - El visor ampliado de Mi museo tiene una órbita 3D limitada a 10° en total; vuelve de frente al reabrir.
  - Renders: Blender (`bpy` oficial, Python 3.13) con `tools/atelier/render.py`, `build_assets.py` y `tools/atelier/orbita/`. Los escaneos STL **no están en el repositorio** (pesan cientos de MB): si hay que renderizar de nuevo, pide al usuario que vuelva a adjuntarlos.

## Al terminar una tarea

Actualiza `docs/ESTADO.md` (versión publicada, ramas pendientes, lo que falta) en la misma rama de tu trabajo, para que el siguiente chat sepa dónde quedó todo.
