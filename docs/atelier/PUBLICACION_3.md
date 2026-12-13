# Atelier · El pensador (Rodin) y Medusa

## Estado al 13 de diciembre de 2026

**Despliegue pendiente.** Sites confirmó que la publicación activa era v313 al iniciar la revisión y pasó a v314 (`0822d2d`) durante las comprobaciones. La versión v253 (`64868fb`) es histórica. Hay 168 archivos diferentes entre v253 y v314, entre ellos componentes de Duelos, Biblioteca y Jardín, el motor del Atelier, la sincronización y el servidor. Volver a publicar el árbol de v253 retiraría cambios ajenos a las esculturas.

Se solicitó confirmar la base antes de desplegar. No se modificaron producción, D1, autenticación ni secretos. No se ejecutaron migraciones. No se creó una rama de código como si fuese una versión publicada.

## Alcance

Del commit `0407aad` se tomaron los 21 WebP de `public/atelier/pensador-rodin/` y `public/atelier/medusa/`, el catálogo, las dos pruebas y el generador de recursos. Se excluyó la entrada adicional en `DESIGN_CHANGELOG.md` por quedar fuera de la lista autorizada. Los 25 archivos se aplicaron sin conflicto sobre las bases de Sites. Los cambios posteriores en las pruebas del Atelier se conservaron.

## Pruebas locales

- La v253 original de Sites obtuvo 370 de 371 en la primera pasada. Una espera en `tests/study-close-render.test.js` falló. Las tres pruebas de ese archivo pasaron al repetirlas. La candidata con las esculturas pasó las 371, incluidas las 42 del Atelier. Ambas compilaciones pasaron.
- Como control adicional, la copia pública de v253 tuvo 16 fallos iniciales, entre ellos importaciones de `OWNER_EMAIL` ausentes en la copia saneada. La rama pública de origen registró 17, incluido un fallo adicional de navegación en `tests/new-session-render.test.js`. La prueba adicional pasó al repetirla por separado. No se alteró el servidor para corregir esa copia. La comparación de producción se hizo con los commits originales de Sites.
- En la candidata v313 pasaron las 53 pruebas específicas del Atelier. En la primera suite completa falló el cierre de la prueba de invitaciones en `tests/duel-notifications-app.test.js` con `window is not defined`. La prueba aislada y la repetición completa de 407 pruebas pasaron. La compilación pasó.
- La candidata sobre la publicación v314 pasó las 407 pruebas de `npm test` y `npm run build`. Vite emitió el aviso de tamaño de paquetes. Los árboles de `src` y `public/atelier` son idénticos a los probados en la candidata v313.

## Verificación visual aislada

En Chromium local a 390, 768 y 1440 px se compararon las tiendas de v253 y v313, antes y después de integrar las obras. Las 13 anteriores se mantuvieron y se mostraron 15 en total. El pensador (Rodin) figuró por 160 monedas y Medusa por 150. Las dos imágenes de fase 5 se decodificaron a 480 × 600 y respondieron HTTP 200 con tipo `image/webp`. Se comprobó la integridad de los 21 WebP. El saldo ficticio se mantuvo en 36 monedas sin comprar. Se abrieron Jardín, Biblioteca y Duelos con servicios simulados.

Quedan pendientes la publicación, la comprobación de los recursos en el dominio real, la revisión con la cuenta del propietario y la copia saneada de la versión que finalmente se publique. Este informe no acredita verificaciones de producción.
