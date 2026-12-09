# Auditoría de rendimiento fuera de Duelos

Línea base: versión publicada v203 (`d20973f`). Pruebas con una cuenta ficticia, datos sintéticos y servidores locales; no se usaron datos ni conexiones de producción.

## Hallazgos corregidos

| Superficie | Causa | Cambio |
| --- | --- | --- |
| Biblioteca | El índice calculaba resultados incluso cerrado, normalizaba el texto de nuevo por cada búsqueda y solo dejaba abrir las primeras 150 coincidencias. | Búsqueda al abrir el índice; normalización por pregunta durante la sesión de Biblioteca; páginas locales de 30 filas y acceso a todas las coincidencias del banco ya presente en el dispositivo. El cambio no reduce la descarga del catálogo. |
| Mi progreso | Rendimiento por capítulo y concepto volvía a recorrer los intentos para cada agrupación. También se copiaba todo el historial para mostrar solo 100 respuestas. | Una agregación de solo lectura conserva conteos y orden; memoizada hasta que cambian preguntas o intentos. El historial corta antes de invertir. Sin cambios de FSRS. |
| Instalación caché | Los importadores separados de PDF y DOCX eran descargados aunque no se usaran, porque la instalación del service worker precargaba todo el resultado de Vite. | Parsea al solicitarlo y guarda los tres recursos estáticos versionados para futuros usos sin conexión. Se preservan recursos idénticos existentes en cachés previas. El shell, piloto e imágenes clínicas mantienen su cobertura offline. El primer uso de un importador aún no descargado requiere conexión. No se cachean endpoints de cuenta ni progreso. |

## Comparación

- **Biblioteca:** Chromium, 3.254 preguntas sintéticas, mediana de siete aperturas locales del índice desde clic hasta segundo `requestAnimationFrame`. A 390 px, **33,7 → 29,9 ms**; 768 px, **33,7 → 30,9 ms**; 1.440 px, **37,8 → 31,3 ms**. **150 → 30 filas DOM** al abrir. La duración local incluye sincronización con frames, no la latencia de producción.
- **Mi progreso:** `node scripts/benchmark-study-insights.mjs`, 3.254 preguntas ficticias, 1.000 conceptos, 38 capítulos, tres pases de calentamiento y mediana de 15. Se comparan solo los agregados de capítulos y conceptos, no el tiempo de render completo. A 10, 100, 1.000 y 10.000 intentos, **15,10 → 1,21**, **10,51 → 1,12**, **20,46 → 1,31** y **109,93 → 1,84 ms**, respectivamente. El guion exige paridad de resultados.
- **Precaché:** tres recursos descartados del arranque suman **1.956.822 bytes sin comprimir** o **535.565 bytes estimados con gzip**. Chromium comprobó tres entradas de parser en la caché antes y cero después de instalar; después de importar un PDF y un DOCX de prueba, los tres recursos volvieron a estar disponibles sin red.
- **Pruebas:** compilación y tres pruebas nuevas pasan. La suite completa pasa **250/254** frente a **247/251** en v203. Los cuatro fallos ya presentes se reprodujeron en la base: expectativas sobre `questionId` de duelos individuales y grupales, lanzador de sesión y bandera tras acierto. Chromium validó paginación, búsqueda sin tildes, último resultado, detalle y retorno de foco, sin desborde en los tres tamaños. No se verificó Safari ni el navegador móvil físico.

## Qué queda deliberadamente sin tocar

- **Sincronización y descargas de preguntas:** existen coordinación de peticiones, bifurcación de progreso y biblioteca, gzip y revisión del banco. Persisten lecturas de snapshots completos y costo de fusión/reaplicación con historiales largos. Cambiar esa negociación, la separación o el replay necesita pruebas cruzadas con dos dispositivos, conflictos e interrupciones. Se conserva íntegra.
- **Catálogos e imágenes:** los bancos compartidos mantienen el modelo actual necesario para estudio offline; las ilustraciones clínicas no se degradaron. El mayor WebP medido pesa 420 KiB y el audio del jardín ya se solicita bajo demanda. Las listas de errores y próximas revisiones ya tienen límites; las marcadas pueden crecer, pero no se midió una regresión que justifique virtualizarlas.
- **Dependencias y red:** Vite ya separa FSRS, PDF y DOCX. El módulo de arranque aún ronda 999 kB minificado (320 kB gzip). Dividir las rutas secundarias es una siguiente medición, no una reescritura preventiva. El cambio de caché cubre solo archivos estáticos versionados; no guarda información privada. No hay cambios a consultas D1 fuera de Duelos ni se añadieron servicios.
