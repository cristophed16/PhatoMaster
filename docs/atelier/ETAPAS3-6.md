# Atelier · Etapas 3 a 6 (estado al 11 de diciembre de 2026)

Rama `claude/inspiring-thompson-jriqxo`. Sin pull request, sin fusionar con main, sin publicar.

## Hecho
- **Etapa 3 · Interfaz:** `src/components/Atelier.jsx` (carga diferida), `atelier.css`, `atelier-entry.css`; ruta `#atelier`; sesiones dirigidas (`startAtelierSession` en `App.jsx`, cola de `src/core/atelierQueue.js`, pendientes vencidos primero, vuelve al Atelier al salir).
- **Etapa 4 · Economía y personalización:** `src/core/atelierLedger.js`. Compras como recibos en `settings.atelier.bought`, descontados del mismo saldo del vivero (`gardenWallet`, reproducción cronológica sin sobregiro). Precio validado contra el catálogo. Equipar escultura, material y escenario no toca el progreso. El Atelier no otorga monedas. Sin restauración pagada.
- **Etapa 5 · Catálogo (parcial):** `src/core/atelierCatalog.js`, 15 obras. 3 gratuitas (crátera, cabeza cicládica, gato egipcio) y 10 adquiribles con recursos completos en `public/atelier/`. Los dos Pensadores no tienen escaneo y no se muestran.
- **Etapa 6 · Refinamiento:** movimiento reducido, colores forzados, foco y Escape en diálogos, service worker con caché propia para `/atelier/` (no se precachea), imágenes WebP 480×600 y detalle 960×1200 bajo demanda (≈760 KB en total).
- **Herramientas:** `tools/atelier/render.py` (Blender), `tools/atelier/build_assets.py`, arnés `tools/atelier/preview/`.

## Migraciones
Ninguna. Campos opcionales nuevos en `settings`: `atelier.{bought,equipped,material,completed,scene}` y `reviewZone`. Fusión: compras y finalizaciones conservan la más antigua; equipamiento, material y escenario, la más reciente.

## Pruebas
`npm test`: 263/263. Incluye 29 pruebas de lógica y economía del Atelier y una de renderizado (`tests/atelier-render.test.js`). `npm run build`: correcto.

## Correcciones tras RESPUESTA_EDITH_3.md
- **Permanencia de la fase V (D5):** `sealAtelierCompletions` (src/core/atelier.js) se ejecuta dentro de `saveState` (src/core/storage.js). Sella la primera finalización en cuanto se guarda el acierto que la produce, y, si se eliminan preguntas, la sella antes con la evidencia previa al borrado. Solo recalcula cuando llega un acierto de una pregunta con un fallo previo o se borran preguntas.
- **Recibos ante cambios de catálogo:** un recibo es válido con el precio actual o con uno anterior (`prior` en el catálogo), aunque la obra deje de estar a la venta. Nunca se pierde una obra comprada ni se devuelve el oro. Al cambiar un precio, se añade el anterior a `prior`.
- **Pruebas nuevas:** fase V antes de visitar el Atelier y tras borrar material; fallos que no sellan; cambio de zona con aciertos a ambos lados de medianoche, FSRS intacto y convergencia de dos dispositivos; completación rápida con acierto adelantado (FSRS califica, S no avanza, sin duplicados al sincronizar); recibos tras cambios de catálogo.
- **Riesgos documentados, sin cambiar:** la zona inferida y el orden del monedero dependen de relojes de cliente. Corregirlo exige una marca de orden del servidor, que afectaría también al vivero; queda para una decisión aparte.

## Correcciones tras RESPUESTA_EDITH_4.md
- **D5 incondicional:** el sellado también se ejecuta cuando cambia la zona de cuenta o la especialidad de una pregunta, aunque no haya intentos nuevos ni borrados.
- **Recibos:** `receiptPricesOf` acepta precios en `prior` también si la obra pasa a ser gratuita. Regla del catálogo: nunca eliminar una entrada que ya se vendió; dejarla con `ready:false` y conservar sus precios anteriores en `prior`.
- **Pruebas directas** (`tests/atelier-persistence.test.js`): `saveState` real con IndexedDB simulada escribe el recibo sin abrir el Atelier; cambio de zona que completa la obra y la sella; reasignación de especialidad; precios en `prior`; relojes desfasados (fija el comportamiento actual, riesgo aceptado por EDITH).
- **Pruebas ampliadas:** el cambio de zona comprueba `dueDay` y E/S/P; la completación rápida compara la tarjeta FSRS con la calificación esperada y verifica que repetir la sincronización no la recalcula.
- El banco no tiene un campo `todayErrors`; la prueba verifica `lastMissDay`, `dueDay`, `streak` y E/S/P.

## Correcciones tras RESPUESTA_EDITH_5.md
- **D5, reimportación:** el sellado también se ejecuta al añadir una pregunta que ya tenía intentos guardados (por ejemplo, al volver a importar una pregunta eliminada).
- **Pruebas por `saveState` real:** cambio de zona, reasignación de especialidad y reimportación escriben el recibo en la base local.
- **Recibos con precio anterior integrados:** `normalizeAtelier` y el monedero conservan una compra de una obra real cuyo precio cambió (`prior`), y cobran el precio pagado.

## Preparación para publicar (11 de diciembre de 2026)
- Renders corregidos: David, Atenea, Venus, gato, Laocoonte (ahora de frente) y Sócrates (recto), sin puntas en las fases II–III. Sejmet terminada y a la venta (160).
- `render.py`: opciones `plain` (suavizado estable de la silueta) y `bz2` (altura del bloque de la fase II) para figuras con rasgos finos.
- La tienda solo muestra obras con sus cinco fases; ya no hay tarjetas «Próximamente».
- Botón de compra: el precio quedaba invisible (color igual al fondo por una regla global); corregido.
- Auditoría con navegador en el arnés (390, 820 y 1440 px; oscuro; nocturno): 81 imágenes pedidas, 0 fallidas, 0 errores de consola; contraste de texto ≥ 3:1 en los cuatro temas.

## Pendiente / no verificado
- Precios propuestos (80–180 de oro; escenarios 60–80): requieren aprobación.
- Faltan escaneos de la mayoría de las 50 obras del documento maestro; licencias y datos marcados `verify` sin comprobar.
- Solo el material Carrara; otros materiales necesitan renders propios.
- No probado en la app real con una cuenta ni entre dos dispositivos.
