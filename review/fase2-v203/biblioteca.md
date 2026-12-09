# Biblioteca: catálogo compartido, fase dos

**Qué cambió.** En Biblioteca → Buscar preguntas → Catálogo ENAM compartido, el servidor devuelve hasta 30 resúmenes por página. La búsqueda ocurre antes de paginar, el navegador conserva solo la página actual y descarga únicamente el enunciado completo de la pregunta seleccionada. No se devuelven claves, comentarios, imágenes, datos del usuario ni registros de CRIMED. Requiere sesión y el mismo banco disponible que la ruta de instalación ENAM. Las solicitudes se cancelan al cambiar página, filtro, búsqueda o cerrar el componente. El flujo normal utiliza el índice local; no se añadieron sondeos, precarga, escrituras a IndexedDB ni consultas D1 para esta vista.

**Medición local de cuerpos JSON.** Fixture de 1.653 preguntas de los tomos y 1.601 de práctica; versión candidata construida sobre v203 tras la fase 1. Los bytes gzip son una estimación, no datos de transferencia de Cloudflare.

| Solicitud | Bytes sin comprimir | Bytes gzip estimados |
| --- | ---: | ---: |
| Instalador de tomos existente | 11.930.755 | 5.652.408 |
| Instalador de práctica existente | 3.850.723 | 739.154 |
| Catálogo, página 1 | 9.353 | 3.026 |
| Catálogo, página 2 | 9.409 | 2.991 |
| Una ficha abierta | 375 | 309 |

Primer listado frío ~66 ms, siguiente caliente <1 ms en el entorno local (muestra puntual; sin red ni garantía de latencia de producción). Reproducir con `node scripts/benchmark-enam-library-index.mjs /ruta/al/fixture.json`. Pruebas automáticas del Worker local con fuente de prueba y del flujo React (página siguiente, consulta de detalle, cancelación y retorno al índice local). La caché del Worker tiene una sola entrada de metadatos compartidos, vigencia de reutilización de cinco minutos y rechaza catálogos que exceden su presupuesto de almacenamiento de aproximadamente 12 MiB estimados o 20.000 filas. No retiene imágenes ni respuestas, no hay memoria por consulta o usuario. Una búsqueda libre aún examina el índice compacto del catálogo: servidor paginado ahorra transferencia, no significa costo constante de búsqueda.

**Qué no cambió deliberadamente.** La instalación de ENAM sigue descargando ambos lotes completos al actualizar versión. Es una ruta independiente del catálogo. Una biblioteca ya instalada lee localmente sin añadir ninguna descarga. FSRS, cola de sesiones, combinaciones entre bancos, orden de numeración local, deduplicación de preguntas que ya tenían progreso y recuperación sin conexión dependen del banco instalado. Quitar ese flujo requeriría primero desacoplar almacenamiento y cola de estudio, con verificación de dos dispositivos. No se atribuye al catálogo un ahorro de la instalación o de una sincronización completa.

**Imágenes.** El catálogo remoto carga solo un indicador «Con imagen». En los modos de estudio local, se montan imágenes de la pregunta actual y la ficha no mantiene elementos de preguntas anteriores. Las referencias a datos base64 de preguntas importadas siguen retenidas por el estado offline de la Biblioteca, incluso después de desmontar su imagen; no se liberan por ocultar el elemento. Los únicos object URLs identificados en código corresponden a descargas de archivos y se revocan con un temporizador corto. Para reducir memoria base64 fuera de la vista, el paso prudente es medir primero una migración separada de blobs, acceso por ID, respaldo y fusión entre dispositivos, sin cambiar el formato persistido en esta fase.
