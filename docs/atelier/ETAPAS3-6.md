# Atelier · Etapas 3 a 6 (estado al 11 de diciembre de 2026)

Rama `claude/inspiring-thompson-jriqxo`. Sin pull request, sin fusionar con main, sin publicar.

## Hecho
- **Etapa 3 · Interfaz:** `src/components/Atelier.jsx` (carga diferida), `atelier.css`, `atelier-entry.css`; ruta `#atelier`; sesiones dirigidas (`startAtelierSession` en `App.jsx`, cola de `src/core/atelierQueue.js`, pendientes vencidos primero, vuelve al Atelier al salir).
- **Etapa 4 · Economía y personalización:** `src/core/atelierLedger.js`. Compras como recibos en `settings.atelier.bought`, descontados del mismo saldo del vivero (`gardenWallet`, reproducción cronológica sin sobregiro). Precio validado contra el catálogo. Equipar escultura, material y escenario no toca el progreso. El Atelier no otorga monedas. Sin restauración pagada.
- **Etapa 5 · Catálogo (parcial):** `src/core/atelierCatalog.js`, 15 obras. 3 gratuitas (crátera, cabeza cicládica, gato egipcio) y 9 adquiribles con recursos completos en `public/atelier/`. El pensador (Rodin), El pensador (Zikaras) y Sejmet figuran como «Próximamente» y no pueden comprarse hasta tener sus cinco fases.
- **Etapa 6 · Refinamiento:** movimiento reducido, colores forzados, foco y Escape en diálogos, service worker con caché propia para `/atelier/` (no se precachea), imágenes WebP 480×600 y detalle 960×1200 bajo demanda (≈760 KB en total).
- **Herramientas:** `tools/atelier/render.py` (Blender), `tools/atelier/build_assets.py`, arnés `tools/atelier/preview/`.

## Migraciones
Ninguna. Campos opcionales nuevos en `settings`: `atelier.{bought,equipped,material,completed,scene}` y `reviewZone`. Fusión: compras y finalizaciones conservan la más antigua; equipamiento, material y escenario, la más reciente.

## Pruebas
`npm test`: 251/251. Incluye 29 pruebas de lógica y economía del Atelier y una de renderizado (`tests/atelier-render.test.js`). `npm run build`: correcto.

## Pendiente / no verificado
- Precios propuestos (80–180 de oro; escenarios 60–80): requieren aprobación.
- Faltan escaneos de la mayoría de las 50 obras del documento maestro; licencias y datos marcados `verify` sin comprobar.
- Solo el material Carrara; otros materiales necesitan renders propios.
- Renders antiguos con puntas en fases II–III; Laocoonte de espaldas.
- No probado en la app real con una cuenta ni entre dos dispositivos.
