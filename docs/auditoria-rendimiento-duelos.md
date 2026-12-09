# Auditoría de rendimiento de Duelos

Comparación del comportamiento original de Sites v203 con el candidato. Pruebas **locales, aisladas y con datos ficticios**. No se aplicaron migraciones, cambios de código ni lecturas de perfiles en producción.

## Qué causaba la degradación

- El índice por usuario y fecha existía, pero la condición `host=? OR guest=?` más `ORDER BY` obligaba al plan a combinar y ordenar candidatos **antes** de aplicar el límite de 20. Eso hacía crecer las filas leídas aunque el cliente ya mostrara como máximo 20.
- El resultado se calculaba repetidamente a partir de la ronda y las respuestas, incluso cuando solo se buscaban invitaciones. En ENAM/CRIMED podía haber una consulta de amistad por duelo. El sondeo desde la arena y desde la notificación global reutilizaba la vista general.
- Grupos consultaba miembros dentro de un JSON: costaba más si el usuario tenía pocas partidas entre muchas ajenas. También intentaba ejecutar el DDL previsto para inicializar la tabla en cada solicitud de listado.
- La entrada a Duelos disparaba una consulta de logros. Su cálculo sigue siendo exacto, pero ahora se ejecuta al abrir el perfil y no está en el camino de entrada a la arena.

## Resultados: duelos individuales

Medianas. La columna Servidor mide desde la llamada hasta construir la respuesta JSON. «Activo visible» es el tiempo hasta el cambio en DOM del componente React real en JSDOM, sin Chrome ni red externa en esta medición. «Render» es la suma del tiempo activo de render de React; el candidato incluye el render separado de la página histórica. Heap es el delta por solicitud, no memoria pico del Worker. Los bytes son JSON sin comprimir. Las filas son `meta.rows_read` del emulador local D1, no estimaciones a partir de filas devueltas.

| Finalizadas | Servidor ms (antes → después) | Activo visible ms | Render ms | Bytes | Filas D1 | Consultas | Heap KiB |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 35.0 → 8.5 | 46.1 → 16.5 | 8.6 → 8.0 | 5,190 → 165 | 51 → 13 | 6 → 1 | 1,277.6 → 254.1 |
| 100 | 45.4 → 8.6 | 75.6 → 16.7 | 11.9 → 6.7 | 9,442 → 165 | 415 → 13 | 10 → 1 | 1,950.8 → 251.1 |
| 1,000 | 52.8 → 7.8 | 61.9 → 16.4 | 10.1 → 6.9 | 9,442 → 165 | 4,015 → 13 | 10 → 1 | 1,925.7 → 251.1 |
| 10,000 | 54.5 → 7.1 | 62.1 → 13.6 | 9.4 → 6.2 | 9,442 → 165 | 40,015 → 13 | 10 → 1 | 1,887.5 → 250.5 |

## Resultados: salas grupales y página histórica

| Finalizadas | Activo grupal ms | Activo grupal bytes | Activo grupal filas D1 | Consultas | Heap KiB | Historial individual / grupal: filas D1 |
|---:|---:|---:|---:|---:|---:|---:|
| 10 | 22.3 → 7.3 | 1,617 → 177 | 53 → 5 | 4 → 1 | 779.2 → 223.2 | 90 / 21 |
| 100 | 19.4 → 8.2 | 5,097 → 177 | 173 → 5 | 4 → 1 | 920.1 → 222.7 | 217 / 48 |
| 1,000 | 27.4 → 7.8 | 5,097 → 177 | 173 → 5 | 4 → 1 | 926.8 → 222.5 | 217 / 48 |
| 10,000 | 22.7 → 7.6 | 5,097 → 177 | 173 → 5 | 4 → 1 | 897.6 → 222.2 | 217 / 48 |

En el candidato, la primera página histórica emitió 783 bytes para individuales y 786 para grupos en la prueba, con una consulta cada una. La lista usa rangos por participante y estado; la página está acotada a cinco resultados visibles, con un margen fijo de candidatos para preservar resultados canónicos y permisos. Las preguntas, explicaciones y respuestas del rival solo salen al abrir el detalle permitido. La muestra tiene una partida activa, N finalizadas individuales, N grupales del usuario y N salas grupales ajenas; por eso no extrapola a miles de partidas **simultáneamente activas**, ni a los tiempos de red de un equipo en producción. En grupos, el caso viejo del benchmark tiene muchas salas propias recientes y favorece al índice de fecha existente; el nuevo plan no depende de esa densidad.

## Verificación de la aplicación

- En Chromium a 390, 768 y 1.440 px, las partidas activas de ambos formatos aparecieron mientras la respuesta del historial tenía un retraso de 700 ms. Se mostraron cinco, luego una página adicional mediante cursor; no salió ninguna solicitud de detalle antes de abrir una partida histórica. Al abrirla, aparecieron las explicaciones. No se detectó desborde horizontal ni errores JS en las pantallas probadas.
- El candidato integrado sobre Sites v203 compila y pasa 254 de 256 pruebas. Las dos fallas restantes (interfaz del lanzador de estudio y Preguntas marcadas) también se reproducen en v203 sin cambios. Las pruebas dirigidas de Duelos pasan, con autorización por participante, cursores sin duplicación, duelos por correspondencia y migración sobre historial existente.

## Reproducir

- Node 24; dependencias del proyecto con `npm ci`. Para medir filas D1, instalar `miniflare@3.20250718.3` fuera del proyecto (solo pruebas).
- `MINIFLARE_MODULE=/ruta/node_modules/miniflare/dist/src/index.js node --expose-gc scripts/benchmark-duel-history.mjs /checkout/v203 /checkout/candidato`
- Sin la variable se usa SQLite local y las filas D1 se dejan en blanco. Nueve muestras por ruta, cinco por UI. El JSON adjunto conserva tiempos, bytes, memoria, consultas, filas y planes de SQLite a 10.000.
- Migración y lista de comprobación de producción: [duel-history-migration.md](duel-history-migration.md). La medición de producción requiere autorización y una verificación del ambiente. La auditoría complementaria de Biblioteca, Mi progreso y la caché inicial está en el PR general; no se alteró FSRS ni el protocolo de sincronización.
