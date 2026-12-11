# Publicación del Atelier y barra móvil

- **Versión:** v250.
- **Site:** PathoMaster existente, misma URL y mismo proyecto.
- **Commit publicado:** `b282695274815430c0550d7b772c87b4ee14142f`, basado sobre v249 (`fe1780b`). Al iniciar el trabajo, v249 ya estaba publicado; por eso la integración se guardó como v250.
- **Publicación:** correcta. La revisión de entorno siguió en 42. Se mantuvieron los bindings `DB` y `SYNC_BACKUPS`; no se ejecutaron migraciones ni se modificó la base.

## Pruebas y build

- `npm test`: 366 aprobadas, 0 fallidas.
- `npm run build`: correcto. Vite mostró el aviso ya conocido de algunos paquetes JavaScript de más de 500 kB; no impidió la compilación.
- Se preservaron los cambios que ya traía v249. En `App.jsx` se resolvió el conflicto conservando su barra de estudio y sus controles de sesión.

## Integración de navegación

- Se añadió Atelier al menú lateral bajo «Mi progreso» y a la barra móvil.
- La barra móvil queda Inicio · Progreso · Duelos · Atelier · Más; Biblioteca sigue accesible desde «Más».
- Mi progreso ya no incluye un botón duplicado al Atelier. Atelier se mantiene como pantalla independiente y se carga con su nuevo CSS.
- Se añadió el estilo de vidrio y se retiró `atelier-entry.css`.
- FSRS, banco de errores, sincronización, monedas, rachas, recompensas, servidor ENAM y migraciones quedaron fuera del diff.

## Comprobaciones posteriores

- La página del Site responde 200.
- Las 13 imágenes `/atelier/<obra>/fase1-grande.webp` responden 200 con tipo `image/webp`.
- **Pendiente de verificación visual con cuenta:** el navegador compartido no arrancó en este entorno (falló al inicializar su sandbox). Por eso no pude comprobar en sesión autenticada los temas claro/oscuro en móvil y escritorio, el uso de Biblioteca/Jardín/Duelos ni comparar el saldo real de monedas. No afirmo que esas verificaciones visuales o de saldo hayan quedado hechas. El diff no cambia la economía ni las tablas.

## Ramas de GitHub

- Se creó `sites-v249` con el espejo del código publicado sobre la rama solicitada. Se excluyó `.openai/hosting.json` y se conservó la versión del repositorio público de `server/enam.js`, sin copiar archivos del Site que pudieran contener valores privados.
- El documento operativo `docs/sincronizacion-capacidad.md` no se subió: la revisión automática bloqueó su transferencia al repositorio público por contener detalles internos de incidentes operativos. No forma parte de la aplicación desplegada.
- Este informe está en la rama nueva `atelier-publicacion-v250`, únicamente en `docs/atelier/PUBLICACION_2.md`.
