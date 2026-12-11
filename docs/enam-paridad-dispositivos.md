# ENAM: paridad entre dispositivos
## Hallazgo
El catálogo compartido se divide en ENAM principal y un suplemento de 1 601 preguntas de práctica. El suplemento añade 117 en Cirugía General y 70 en Ciencias Básicas, las diferencias reportadas (327−210, 145−75). Antes el cliente toleraba y ocultaba el fallo de la descarga del suplemento y trataba un número de versión como evidencia de instalación, incluso si llegaba por la copia privada. No se confirmó qué interrumpió la descarga del teléfono real. El service worker del código anterior servía recursos estáticos y no interceptaba estas API; el cambio deja la exclusión explícita.

## Cambios
- La versión y la lista de miembros del ENAM compartido proceden del servidor. El cliente verifica sus dos paquetes por separado y vuelve a obtener solo el paquete que falta o que cambió. Una copia equivalente en el mismo capítulo puede conservar su ID anterior. No se borran preguntas privadas ni identificadores históricos.
- La práctica pasa de un JSON de 3,85 MB a 739 154 bytes en dos partes gzip (medición del catálogo de esta versión). Los clientes sin descompresión conservan el camino JSON. Si no entra un paquete, Biblioteca y Jardín ofrecen reintentar; el estado no dice que todo está sincronizado.
- El servidor conserva el progreso por cuenta con el mismo control de versiones y la misma reconciliación. Una comprobación condicional de una copia conocida consulta solo su versión y no descarga las filas cuando no cambian. Sin tablas, migraciones o cambios al algoritmo FSRS.

## Verificación
- Catálogo principal sintético más el suplemento real: primero se reproduce el 210/327 y 75/145 con el segundo tramo interrumpido; al reintentar se comparan los IDs pendientes de los 33 capítulos. Se comprueba que el historial, nivel de confianza, ficha FSRS y marca de crecimiento son iguales tras sincronizar. También se prueban los IDs de importación equivalentes y la respuesta condicional por cuenta.
- Chromium a 390 px y vista de escritorio: el móvil detecta la interrupción, el botón Reintentar recupera la práctica y coinciden los 33 capítulos (incluidos 327 y 145 en la prueba). Se usaron datos y perfiles de prueba, no el teléfono ni la cuenta reales.

## Paridad Biblioteca ↔ Jardín
Una vista filtraba por la etiqueta editorial de la pregunta y la otra por capítulo. Las 70 preguntas de práctica con capítulo 16 estaban etiquetadas como Medicina Interna. Para los capítulos publicados, manda la clasificación del capítulo; el origen (oficial o práctica) no se altera. Biblioteca, colas de estudio y parcelas cuentan preguntas con alternativas utilizables y sin IDs repetidos. Coinciden el total y las preguntas nuevas para el mismo banco/capítulo. El repaso de errores puede ofrecer preguntas ya contestadas y la búsqueda de Biblioteca puede mostrar solo coincidencias. Se mantiene la lógica previa de crecimiento y no se reescriben preguntas, intentos ni tarjetas de FSRS.
