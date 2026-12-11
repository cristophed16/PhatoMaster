# Publicación del Atelier del conocimiento

## Resultado

- Sitio existente: PathoMaster
- Versión publicada: **v248**
- Estado: despliegue exitoso
- URL: https://pathomaster-cris.leaflessdell4.chatgpt.site
- Código aplicado: Atelier de GitHub main, commit `6b1ad7e`, integrado sobre la fuente viva de Sites y publicado desde el commit `c0c9cbb33cbf74f726506f129c3366c5854397a5`.

Se integró sobre la fuente de Sites que ya contenía Biblioteca, Duelos y cambios recientes del Jardín. El manifiesto `.openai/hosting.json` se conservó, con el binding D1 `DB` y R2 `SYNC_BACKUPS`. El despliegue confirmó `env_set_revision: 42`; no se cambiaron autenticación ni secretos. No se agregaron ni ejecutaron migraciones. `server/enam.js` y `drizzle/` no cambiaron.

## Comprobaciones

- `npm test`: **366 pasaron, 0 fallaron**.
- `npm run build`: correcto. Vite generó la app y el service worker; mostró únicamente el aviso conocido de algunos bundles mayores de 500 kB.
- Base de datos viva: continúa vinculada como `DB`; las tablas existentes se conservaron.
- Recursos: `/atelier/socrates/fase1.webp` y `/atelier/venus-de-milo/fase5.webp` respondieron `200 image/webp`.
- Los cambios conservan las reglas existentes del monedero; las pruebas verifican que las compras del Atelier comparten saldo con el vivero, no crean monedas y evitan sobregiros. Las pruebas de Biblioteca, Jardín y Duelos también pasaron.

## Verificación pendiente en la cuenta

No pude abrir la interfaz de escritorio compartida: la herramienta de navegador devolvió `the gaas-browser node_repl sandbox cannot be disabled`. Por eso no afirmo haber comprobado con la cuenta real que Mi progreso abre Mi taller, Mi museo y Tienda, ni que el saldo personal visible coincida. No leí datos personales de la base ni escribí en ella. La ruta y componentes del Atelier tienen pruebas de renderizado; el sitio y las imágenes responden públicamente.

## Nota de integración

Se conservó la opción manual de zona horaria de cuenta y su fusión entre dispositivos. La fijación automática de `reviewZone` al primer arranque se dejó fuera: al activarla sobre la fuente viva, la prueba de cambio de parcela del Jardín quedaba bloqueada; al quitar esa escritura inicial, la prueba pasó y la suite completa quedó verde. Sin una zona elegida en Ajustes, se mantiene la zona local del dispositivo. Esto difiere de la inferencia automática de D6 y requiere una corrección separada si se desea conservar ese comportamiento.
