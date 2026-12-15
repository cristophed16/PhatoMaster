# Auditoría visual de PathoMaster

Revisión del 8 de diciembre de 2026 sobre el repositorio de Sites. La línea base incluye capturas de inicio, biblioteca, estudio, progreso, errores, amigos, duelos, ajustes y las cinco vistas del perfil. Las vistas con cuenta se recorrieron en Chromium con una identidad y un historial de prueba señalizados en la página. Los servicios remotos de la instancia de prueba se simularon o devolvieron un error controlado. Las capturas de estudio muestran el arranque de una sesión con el material piloto existente.

| Área | Hallazgo | Decisión |
| --- | --- | --- |
| Perfil | El avatar pequeño, tres cajas de cifras y los accesos del mismo tamaño repartían la atención. Editar y privacidad dependían de iconos pequeños visualmente. | Ampliar la portada y el avatar. Poner nombre, título, enfoque y biografía en un bloque, con etiquetas de acción visibles y el registro a un lado. |
| Logros | Las series de una sola medalla dejaban huecos horizontales. El trofeo repetido comunicaba poco sobre la rareza. | Agrupar series en columnas adaptables y utilizar siluetas, contornos y nombres de rareza. Conservar filtros, búsqueda y requisitos. |
| Fischer | El marco ya incluía un rey emergente y la portada un tablero en perspectiva. Faltaba continuidad entre el marco, la portada y el logro destacado. | Conservar ambos motivos, añadir escaques al metal y reutilizar la portada como fondo del logro destacado. Mostrar el marco real en la tienda. |
| Pulso preciso | El dibujo estaba en un campo oscuro con poca continuidad entre el electrocardiograma y su campo visual. | Mantener el corazón grabado y extender el trazo, los filetes y las referencias fuera del medallón. |
| Biblioteca | El título intermedio y el recuento duplicaban señales de organización. La bandeja y los contenedores competían con las encuadernaciones. | Subir los títulos de los libros y rebajar los contenedores. Preservar el volumen de acceso al Banco ENAM con sus acciones y su avance. |
| Estudio | El modo con recuperación escrita combina el caso, las pistas y la confianza en una sola vista. El caso es el punto de partida correcto. | Para la siguiente fase, comprobar el ancho de lectura, la retroalimentación y las imágenes en casos largos y sesiones reales. |
| Progreso | Los capítulos, los repasos, los conceptos y el historial compiten por la atención. La página crece mucho con actividad. | Priorizar una pregunta por sección y mostrar el tamaño de muestra. Mantener los límites documentados de retención y transferencia. |
| Banco de errores | Las vistas de pendientes, historial y confusiones ya expresan tareas distintas. | Conservar las vistas y mejorar el peso visual de la siguiente acción y el motivo del error. |
| Inicio y navegación | La recomendación de estudio es reconocible. La barra móvil prioriza cuatro accesos y los secundarios quedan en Más. | Conservar las rutas. Revisar el foco y los estados de menú sobre flujos reales. |
| Amigos y duelos | Hay una separación funcional entre perfil propio, contactos y arena. Los estados de carga y error dependen de servicios remotos. | Auditar con dos cuentas de prueba y comprobar comparaciones, desafíos pendientes y reconexión. |
| Ajustes y privacidad | Los controles son explícitos y los datos sensibles cuentan con confirmación. | Unificar jerarquía y mensajes manteniendo los flujos de confirmación actuales. |

## Alcance de verificación

Playwright recorrió el perfil a 390, 768 y 1440 px. Se verificaron persistencia local de la edición, previsualización y equipamiento de Pulso preciso, diálogo Fischer, Escape, retorno de foco, reducción de movimiento, tema oscuro y ancho del documento. Se recorrió una sesión de estudio y se verificó el estado de acceso 401 simulado.

El piloto permite inspeccionar casos, libros y estados de error. La sincronización entre cuentas, los permisos reales de amigos, los duelos de dos jugadores y las especialidades del banco completo requieren una instancia con esas conexiones. La especialidad del perfil visible corresponde al campo de enfoque del estudiante. El código revisado carece de un sistema de XP de perfil comprobado.

## Segunda revisión

La primera entrega mantenía la estructura de una ficha administrativa, con el nombre fuera del campo ilustrado y una vitrina de filas uniformes. La segunda eligió una portada de exlibris que reúne el nombre y el arte. Los datos quedaron en un registro lineal y cada medalla cuenta con su propia superficie de exposición. El tema oscuro conserva la placa y adapta el fondo, el registro y las etiquetas.

## Jardín del progreso
Fixture con historial sintético: cinco estados, planta con fruto y agua pendiente, índice reciente, selección de especialidad y repaso real dentro del flujo de estudio. Se comprobó el aviso antes de sustituir una sesión pausada. Verificación visual en escritorio, tableta (768 px) y móvil (390 px), con tema claro y nocturno y sin desbordamiento horizontal. El CSS elimina el crecimiento animado si se solicita movimiento reducido. No se leyó ni modificó el historial real de la cuenta durante la prueba.

Vivero: se comprobó el catálogo vectorial en móvil y tableta, el canje con saldo sintético, el bloqueo por saldo insuficiente y la selección tras recargar. Cardiología siguió con fruto y con el repaso pendiente al cambiar a girasol. Sin desplazamiento horizontal en un área útil de 375 px. No se usó dinero ni una cuenta real.

Catálogo de colección: verificados nueve especímenes en la pantalla del vivero, precios visibles, botón bloqueado sin saldo suficiente y legibilidad a 375 px. El girasol canjeado en la versión anterior siguió equipado con su saldo original.

Vivero ampliado: 23 SVG distintos en el catálogo móvil y tableta, filtros comprobados, sin desbordamiento horizontal a 375 px. La cuenta sintética conserva su girasol comprado a 12 fichas, con el saldo original. Las pruebas conservan también recibos de la segunda edición.

## Jardín: monedas y redibujo

- Punto de partida: Vivero v161, 14 fichas en una cuenta sintética con un canje previo.
- En la prueba aislada, las 14 fichas se mantuvieron como monedas y los resultados oficiales simulados sumaron 42. Se canjeó un Arándano por 56 y quedó en la colección con saldo 0, persistente tras recargar. Se encontraron 23 tarjetas antes de filtrar, sin desbordamiento a 375, 753 y 1348 px de ancho útil; se revisaron temas claro y oscuro.
- Se renderizaron las 23 ilustraciones y sus 230 combinaciones de etapa y marchitez. Los casos de duelo usan una base SQLite sintética para verificar privacidad, aciertos válidos, partidas finalizadas, paginación y marcador intacto. No se tocaron perfiles, partidas ni bases de producción.

- Saldo validado en navegador móvil: la moneda conserva su orientación al abrir y cerrar el Vivero; solo gira el chevrón. El texto de unidad queda disponible para lectores de pantalla.

- Recompensa de duelo: siete aciertos con dos bloques de racha dan nueve monedas; en un duelo grupal, seis seguidos dan ocho. Se comprobaron saldos previos, deduplicación, exclusión de práctica y ausencia de recompensa mientras la partida está abierta.

## Celebración de cierre de duelo

- Chrome, partidas ficticias, vistas de 320/768/1200 px: el cuadro mostró +9 y 2 de racha sin desbordes; foco en título, Escape y foco de regreso en móvil, envío confirmado en tableta y salida en escritorio. Se revisó la captura móvil.
- Pruebas de interfaz: 1 contra 1, sin envío al abrir o cancelar; salida grupal sin monedas, regreso al marcador y confirmación. Sin partidas reales. Movimiento de entrada desactivado con preferencia de movimiento reducido mediante CSS.

## Bono de puntaje en el resultado

- Chrome con datos ficticios y tema de producción: 320/768/1200 px nominales. El marcador y la felicitación mostraron el total, la racha y el puntaje sin desborde; revisada la captura móvil.
- Pruebas locales de servidor, recibos y UI: 450/500/1200 puntos, marcador real con comodín, duelo grupal, historial sin recalcular y recibos sin duplicar. No se usaron cuentas reales.

## Avisos y banco de Duelos

- En Chrome (320/768/1200 px nominales) se abrió el aviso grupal durante el repaso, se confirmó «Estoy listo» y se reanudó el estudio con una respuesta marcada. Captura móvil en oscuro sin desborde; continuidad también probada en pruebas automáticas, incluyendo congelación del cronómetro y aviso individual. No se enviaron retos a cuentas reales.
- Proyección del ENAM editorial: 869 → 880 preguntas. 11 nuevas adaptaciones, en diez capítulos, con cuatro explicaciones y referencias. CRIMED y el banco cifrado no se alteraron. No se habilitaron claves discrepantes o ambiguas.

## Segundo lote de Duelos ENAM

- Sin cambios en diseño. Se comprobó la proyección de 900 preguntas (880 anteriores y 20 nuevas), las cuatro explicaciones y los enlaces por página. La selección anterior y el filtro de claves discutidas se conservan.

## Discrepancias de clave en Bioética

- Datos ficticios con el caso de ortotanasia: D aparece como acierto, A como desacierto, y el cuadro conserva la clave impresa como referencia. Verificado en Chrome a 320/768/1200 px nominales; sin desborde. Repaso rápido verificado mediante pruebas.
- Sobre el banco editorial vigente, 42 discrepancias con una alternativa expresamente respaldada usan esa alternativa. Marcadas ambiguas, históricas, desactualizadas o sin evidencia alineada no reciben una sustitución automática. Sin cambios a Duelos, historial ni FSRS ya guardado.

## Cierre de práctica y jardín

- Chrome, con datos sintéticos: 320/768/1200 px nominales; títulos largos y modo nocturno revisados, sin desbordes. Verificados el total con la moneda, crecimiento de una parcela y acceso a otra práctica.
- Pruebas de primeras respuestas, reintentos sin duplicados, logros y cálculo del cambio al terminar. Se verificó que Aceptar conserva la ruta previa del banco de errores. No se hicieron cambios de datos reales.

## Gotita de riego

- Chrome con un jardín ficticio: desde Mi progreso, abrir Cardiología → Regar → cinco preguntas, tres aciertos. Se observaron el cierre «Con fruto · Regada», el abono de tres monedas (64 → 67) y la desaparición de la gota en la parcela.
- Jardín sin desplazamiento horizontal a 320 y 768 px nominales; revisado en escritorio, claro y oscuro. Pruebas de frontera de 24 horas, ronda incompleta, dos aciertos, reapertura, repeticiones duplicadas y riegos simultáneos. No se modificaron cuentas reales.

## Maduración después de 24 horas

- En Chrome, un banco ficticio 6/6 completado hace 6 h seguía en flor y mostraba la espera. Otro banco 6/6 completado hace 28,8 h pasó a fruto al acertar tres de cinco. Se observó prioridad urgente en parcelas con más de 72 h.
- Vistas verificadas en escritorio, 320 y 768 px nominales sin desborde, modo claro y oscuro. Pruebas unitarias incluyen ronda empezada antes de la frontera, maduración con suelo hidratado, banco corto y límite de 72 h.

## Silueta del girasol

- La referencia de Bioética mostraba «En flor» pero ya dibujaba una flor abierta. La comparación en Chrome mantiene tres capullos sin pétalos abiertos antes del repaso, y una flor principal con dos satélites al madurar. Revisión a 320/768 px sin desborde, más escritorio en nocturno.
- Regresión con un banco ficticio de 22 preguntas: completar, esperar y aun no aprobar mantiene capullos; después de un repaso válido con 3/5 abren las tres flores. No se usaron datos de cuentas reales.

## Capullos al recuperar un riego anterior

- Probé Bioética ficticia con 22/22 y un riego guardado antes de tiempo. Aparecen tres capullos en el jardín y en el cierre. Al activar el riego urgente, el SVG de la planta es idéntico y aparece la gotita. Verificado en oscuro y claro a 320/768 px sin desborde y en escritorio.

## Plantas sin inclinación

- La revisión de Chrome en v174 ya mostraba el girasol recto en el jardín y en el cierre cuando aparecía la gota. Esta entrega elimina también las rutas antiguas del arte que podían inclinar cualquier especie y el giro inicial de las hojas.
- Regresión: mismo SVG con y sin la antigua señal de marchitez en las 23 especies y sus cinco etapas. La animación de hojas conserva solo escala y opacidad.

## Revisión limitada a barra lateral y FSRS

- Se conserva la versión activa de Inicio, Biblioteca y las demás pantallas. La cuenta usada para revisar la barra es ficticia; no se consultaron perfiles ni historial de producción.
- Verificado en escritorio: el alias aparece con avatar; el menú plegado mide 72 px y conserva nombres accesibles. A 320 y 768 px no hubo desborde horizontal. Tras un desacierto, 4 no permite «Fácil» y 1 guarda «Otra vez».

## Biblioteca y acceso al historial

- Verifiqué con datos ficticios que Biblioteca presenta los dos bancos por separado, que «Abrir CRIMED» abre el banco correcto y que Mi progreso lleva al historial de repasos. Las rutas guardadas y la práctica rápida permanecen.

- Comprobación de navegación: «+» abre el importador sin entrada lateral duplicada; «Atrás» vuelve a Biblioteca.

## Ocultación completa de la navegación
El control anterior dejaba una columna de iconos de 72 px en Duelos. Con una partida ficticia, en escritorio y a 768 px, la barra oculta ocupa 0 px y la partida sigue visible. En escritorio, Enter vuelve a mostrar la barra completa y el foco vuelve al control original. A 320 px el menú móvil sigue abriendo y cerrando como antes.

## Plantas de especialidad (9 de diciembre de 2026)
Revisión en galería a 3× por especie y fase, y en la app con un perfil sintético aislado (escritorio 1280 px, móvil 390 px). Corregido tras la primera ronda: mimosa con hojas apelotonadas y pompones diminutos (foliolos más finos, abanico más abierto, pompones ×1,5), manzanilla con flores pequeñas y tallos pelados, capullos de dedalera invisibles en fase 3, flores pequeñas en peonía y quina. Pendiente: no verificado en Safari, Firefox ni en teléfonos reales; tema oscuro sin revisar para estas especies.

## Organizador de biblioteca y regreso a sesión pausada · 9 de diciembre de 2026

- La Biblioteca ofrece ordenar libros con controles de subir/bajar y borrar un libro completo mediante una confirmación explícita. El borrado retira sus capítulos, preguntas, tarjetas, marcas, respuestas y parcelas; excluye los bancos ENAM y CRIMED del organizador. El modal tiene foco inicial, cierre con Escape y foco cíclico por teclado.
- Los recibos de monedas por estudio y estrellas se conservan en el registro del jardín antes de eliminar el historial asociado; los intentos de otros libros en una sesión rápida mixta se mantienen. No hice una revisión visual en navegador ni capturé tamaños de pantalla para esta edición.
- Al elegir un capítulo mientras hay una sesión pausada, el encabezado pasa al nombre del capítulo, desaparece «TU PRÓXIMA SESIÓN» y el aviso ofrece «Repasar N preguntas» y «Regresar a la sesión pausada». La compilación de producción terminó correctamente; la revisión visual manual queda pendiente.

## Banderas de preguntas marcadas en Duelos · 9 de diciembre de 2026

- El cuestionario activo y cada fila de la comparación muestran la bandera cuando la pregunta está marcada en la biblioteca local del jugador. El ID se entrega con la proyección de pregunta del duelo para resolver la marca de forma exacta, tanto en duelos uno contra uno como grupales; no se revela la marca del rival.
- No hice revisión visual manual en navegador ni capturas de pantalla para esta edición. Se deja constancia para una revisión visual posterior.

## Copiar preguntas desde la revisión de Duelos · 9 de diciembre de 2026

- Cada pregunta de la comparación final, individual o grupal, tiene un icono de copiar visible también cuando la fila está cerrada. Copia el enunciado y las alternativas con letras; no aparece durante la partida ni incluye la respuesta ni el comentario. No hice captura visual manual en esta edición.

## Banderas interactivas en Duelos · 9 de diciembre de 2026

- La revisión del código confirma acciones de marcar/quitar tanto en turno como en revisión final, uno contra uno y grupal. La acción se limita a preguntas que traen ID de biblioteca y guarda con el flujo ya usado por «Preguntas marcadas».
- Se comprobó la compilación de producción. No se hizo revisión interactiva en navegador ni captura visual de móvil, tableta o escritorio; queda pendiente esa observación.

## Eliminación de CRIMED · 9 de diciembre de 2026

- Revisión de código: el banco aparece como elemento independiente al organizar la biblioteca, con acción de borrado y confirmación explícita. La eliminación limpia sus datos de progreso y jardín y se conserva como preferencia sincronizable para que no se reinstale.
- No se realizó revisión en navegador ni captura de los tamaños móvil, tableta y escritorio; queda pendiente esa observación.

## Preguntas marcadas de fuentes externas · 9 de diciembre de 2026

- Revisado el flujo de origen externo: IDs estables en el banco original de Duelos, snapshot con enunciado y alternativas, persistencia sincronizable y filtro por estado activo al listar. Las marcas de biblioteca conservan su repaso FSRS; snapshots externos se muestran y permiten quitar la marca.
- Compilación de producción verificada. No se hizo inspección en navegador ni captura de tamaños de pantalla.

## Listado de todas las preguntas marcadas · 9 de diciembre de 2026

- Revisión del flujo: IDs estables para el banco original de Duelos; snapshots externos sincronizados junto a las marcas; la lista combina fuentes locales y externas y permite quitar cada marca. Las fuentes externas se distinguen por su título de origen.
- La compilación pasó. No se inspeccionó el navegador ni se capturaron tamaños de pantalla.

## Post-its de Mi biblioteca · 10 de diciembre de 2026

- Con notas de prueba en Chromium: verificado cambio de tono y persistencia al volver de la ficha, apertura del caso con teclado y lectura completa sin abrir el caso. Capturas en escritorio, tableta de 768 px y móvil de 360 px; sin desbordes tras acotar el selector de color.
- Pruebas específicas de notas y biblioteca: 12/12. Compilación de producción correcta; los dos fallos de la ejecución general corresponden a las pruebas heredadas de lanzador y marcadas. No probado con notas reales en producción.

- Validación del pie de los post-its con datos de prueba: distingue Fisiología, Epidemiología y Pediatría dentro del banco original; usa el capítulo para ENAM, incluso si requiere una consulta aparte. Pruebas de componentes, API, duelos y compilación correctas. Sin inspección de cuentas reales.


## Hemostasia · integración sobre v214

- Se conserva la vista adaptable del prototipo nivel 1 y su carga diferida. Las pruebas específicas cubren el recorrido III → VII, X → Xa, Xa + Va en membrana, II → trombina y la aplicación sobre plaquetas.
- El preview móvil simulado previo validó 390 × 844 px, gestos por teclado y ausencia de desbordamiento horizontal; no sustituye la prueba en teléfono físico.
- Se debe revisar médicamente la secuencia educativa antes de ampliarla a otros niveles.

- Explicaciones: reproducción de la captura con datos sintéticos; comprobado por pruebas de render que el caso con solo texto de IA muestra una sola etiqueta y que las fuentes y el comentario del libro, cuando existen, siguen visibles. Compilación correcta. No se accedió a sesiones reales.

### Biblioteca en un dispositivo nuevo
- Los registros de producción mostraron errores 503 al enviar un respaldo comprimido grande y una lectura de respaldo cancelada; no identifican la causa interna de D1.
- La lógica anterior esperaba una sincronización privada sin errores antes de instalar ENAM.
- Una prueba de interfaz con un nuevo perfil, la biblioteca piloto, catálogos aislados y una copia privada pendiente que termina en 503 confirma que la portada ENAM aparece y abre sus especialidades mientras la copia sigue pendiente.
- Las pruebas de sincronización conservan progreso, material local y remoto. El respaldo real de la cuenta no se leyó ni se modificó para probar el cambio.

### Seguimiento de ENAM v223
- Tras publicar v223 hubo descargas directas del catálogo que se cancelaron después de 38–85 s. La captura de Biblioteca con 113 preguntas confirma que independizar el respaldo privado no resolvió el problema de transferencia.
- Una prueba de Biblioteca carga tres partes reales cifradas/descomprimidas, provoca el corte de la segunda, comprueba que las partes 1 y 3 se descarguen una sola vez y valida que la pregunta y su imagen aparezcan sin esperar el respaldo privado. La prueba usa claves y datos sintéticos y no accede a una biblioteca personal.
- El resultado en producción con el dispositivo y cuenta afectados queda por confirmar tras publicar.

### Recompensas de corrección
- El bono reutiliza la tarjeta de recompensas y el icono de moneda; solo aparece la línea de racha si hay bono. La lógica se comprobó con aciertos, fallos, reintentos, borrado de material y combinación de intentos de dos dispositivos.

### Retiro del minijuego de Hemostasia
- En Chromium, con datos de prueba y anchos de 390, 768 y 1280 px, el enlace antiguo abrió Mi espacio: no se ofreció Hemostasia y Pase de visita siguió disponible. El flujo de simulacro se comprobó en la prueba de integración. No se usaron cuentas ni datos de producción.

## Integración de Hemostasia como videojuego · 11 de diciembre de 2026

- Revisión con Chromium local a 1280 × 800 y emulación móvil de 390 × 844: la ficha abre el iframe a tamaño completo, el menú lateral queda oculto y al regresar el iframe se desmonta. El juego conserva 390 px de ancho sin desplazamiento horizontal; el botón externo se reduce a un icono en móvil.
- En la emulación táctil, arrastrar una plaqueta a un gancho avanza al objetivo de calcio; iniciar la partida crea el contexto de Web Audio y no produce errores de JavaScript. No se completó una partida en un teléfono físico ni se escuchó la salida sonora del navegador headless.
- El HTML adjunto se copió preservando sus bytes y se insertó únicamente el bloque `postMessage` después del cálculo del puntaje; al quitar ese bloque, el archivo coincide byte por byte con el adjunto. El JavaScript del juego pasa `node --check`.
- Las pruebas verifican validación de origen y ventana emisora, llamada al endpoint autenticado, almacenamiento por cuenta y deduplicación del id de partida. La tabla queda en `0012_hemostasis_matches.sql`; el módulo del Worker se incluye en su paquete. El archivo del juego queda fuera de la precarga del service worker.
- `npm test` y `npm run build` pasan. Sigue pendiente comprobar el resultado tras terminar una partida en una cuenta autenticada contra D1 real. No hay publicación ni cambios de producción.

## Método de aprendizaje en sesiones de Biblioteca · 11 de diciembre de 2026

- Capturas con Chromium local: escritorio 1440 × 1000 px y móvil emulado 390 × 844 px. Se revisaron la corrección inicial y la capa de recuperación; el enunciado permanece visible y la capa ocupa la zona de opciones sin cambiar su tamaño. Se probó un caso con imagen en la prueba automatizada de render.
- Los tres botones de confianza conservan igual ancho en móvil. El contraste de los estados utiliza los colores existentes de PathoMaster y pares claros/oscuros. La hoja de estilos respeta `prefers-reduced-motion` y la capa mantiene las opciones fuera del árbol accesible mientras están ocultas.
- Las capturas son prototipos locales con contenido sintético, no una cuenta autenticada ni un teléfono físico. Se inspeccionaron la corrección inicial en modo claro y la recuperación en modo oscuro con Chromium, incluyendo la hoja de apariencia de la aplicación.
- `npm test`: 309/309. `npm run build`: correcto; se conserva el aviso previo del paquete JavaScript principal superior a 500 kB. No se observó desbordamiento en el viewport móvil. No fusionado ni publicado.

## Jardín sin mantenimiento · 11 de diciembre de 2026

- Revisé capturas con datos sintéticos en Chromium, tema claro y oscuro, móvil de 390 × 844 y escritorio de 1440 × 1000. La muestra muestra una parcela adulta con 17/20 respuestas y ocho días de inactividad para comprobar marchitez reversible.
- No hay desbordamiento horizontal en ninguno de los tamaños. Desaparecieron las recomendaciones «Qué estudiar hoy» y el botón de riego. La gota y el matiz de marchitez aparecen solo cuando un tema incompleto lleva 5 o 7 días sin repaso; la fase adulta y el contador permanecen iguales.
- La cabecera botánica, la planta de la parcela, el selector de planta, el orden de maduración, la alerta de gota y la señal de marchitez se leen sin desbordamiento. Capturas sintéticas revisadas durante la sesión; prueba móvil física pendiente.
- El bloque de crecimiento documenta 5 %, 25 %, 50 % y 80 %. El umbral adulto corresponde a 240/300 o 32/40 preguntas distintas; tras diez días conserva la etapa adulta y presenta la marca de marchitez reversible. Un repaso del tema la retira. Revisión móvil física pendiente.

### Icono de pistas del caso
- En Chromium, con una sesión aislada y dos enunciados de prueba, el icono conservó 44 px de área táctil, quedó al pie derecho sin solaparse y alternó dos marcas con teclado y ratón a 390, 768 y 1280 px. El segundo caso no mostró control. No se usaron datos de producción.
### Guardar y cerrar
- El botón queda al pie de la tarjeta y dentro de sus márgenes en Chromium a 390, 768 y 1280 px. Con un acierto de cinco, la previsualización muestra cuatro sin responder y cero estrellas. La prueba de integración confirma el borrador cerrado y un único intento; no se tocó producción.

### Cambio de planta y cierre parcial
- En v237, abrir un refuerzo con una sesión pausada devolvía un aviso sin opción de continuar. El Jardín ya no genera riegos obligatorios de cinco: seleccionaba hasta 50 prioridades y no marcaba los aciertos de refuerzo como elegibles si la parcela ya estaba cubierta.
- El aviso reutiliza el diálogo de sesión pausada. Las pruebas de la app usan datos aislados: cancelar, cambiar de parcela sin perder intentos y cerrar con nueve aciertos de once (dos omisiones, nueve monedas base y dos de estrellas).
- Chromium, réplica del diálogo con el CSS compilado a 390/768/1280 px: cuadro dentro de la ventana y ambos botones de 44 px, sin recortes. El flujo y la persistencia se verificaron por separado con la app y datos aislados.

### Retiro del cierre anticipado
- La tarjeta ya no muestra «Guardar y cerrar» antes ni después de responder. La prueba de la app verifica que Pausar sesión mantiene la respuesta y el borrador; el refuerzo terminado normalmente conserva monedas y estrellas.
- Chromium: componente Study con CSS compilado, en marcos de 390/768/1280 px. La tarjeta termina en las alternativas y conserva el icono de pistas y «Pausar sesión».

### Jardín: selección repetitiva
- v238 elegía las primeras cinco prioridades de una lista ordenada; las preguntas nuevas no participaban en esa selección. El cambio toma el ENAM de la especialidad, usa el historial académico existente y completa la ronda con errores del mismo capítulo solo si faltan preguntas nuevas.
- Pruebas con dos preguntas nuevas: la ronda empieza con esas dos y se completa con los tres errores más frecuentes. También se verificó el aviso al cambiar de parcela, el orden variable, la exclusión de la última tanda cuando hay alternativas equivalentes y la deduplicación del historial de Repaso rápido.
- Chromium verificó los controles a 390/768/1280 px antes del ajuste de texto. Los nuevos rótulos no son más largos y el flujo de selección se prueba con la app.

### Ficha compacta y continuación de la parcela
- Antes se repetían etapa, alerta y motivos en la ficha; el resumen siempre volvía al selector general. Ahora la gota revela solo los motivos y «Continuar» usa el origen de la ronda.
- Con un refuerzo de prueba, el resumen conserva el saldo y las estrellas y abre otras cinco preguntas de la misma especialidad, no las ya acertadas. La ronda de diez conserva la prioridad de inéditas y limita el relleno a errores del ENAM.
- Chrome con datos ficticios en 390/768/1280 px: ambos controles muestran solo icono y cifra, miden 44 px de alto y caben sin desborde. En formato móvil, la gota parte cerrada y revela «5 errores recurrentes» y «16 repasos pendientes».

### Aviso de cambio de planta (11 de diciembre)
La captura original daba el mismo peso a iniciar y cancelar, sin un atajo al banco pausado. El aviso prioriza Retomar y muestra los dos destinos debajo de sus acciones. Con material de prueba en Chromium se confirmó el regreso al intento pausado, Escape y el ancho sin desbordamiento a 390 y 768 px; desktop revisado visualmente. No intervino una cuenta real. La variante oscura queda definida en CSS, sin comprobación visual dedicada en esta revisión.

### Indicador único de repaso
Vista verificada en Chromium a 390 px en claro y a 1080 px en oscuro. El botón de la gota conserva un área táctil de 44 px, sin fondo ni borde. Se comprobó que abrir Cardiología muestra el motivo y mueve la gota de la parcela a su ficha. Las otras parcelas del ejemplo no muestran gota.

## Atelier del conocimiento (11 de diciembre de 2026)
Revisión con el arnés `tools/atelier/preview` (datos sintéticos `atelier-demo-*`) a 390, 768 y 1280 px.
- Corregido: imágenes de nicho con ancho 0 (el `align-items` global de botones), título heredando el verde global, una sola columna en móvil y pestañas partidas en dos líneas.
- Pendiente: la cabeza de Laocoonte se ve de espaldas; los renders de David, Atenea, Venus, gato y Laocoonte son anteriores a la corrección de puntas de las fases II–III; Sócrates algo inclinado en la fase V.
- No verificado: la app real con una cuenta y sincronización entre dos dispositivos; lectores de pantalla reales; rendimiento en un móvil físico.
- Atelier, auditoría previa a publicar: el precio del botón de compra era invisible (texto del mismo color que el fondo por una regla global de botones); corregido. 81 imágenes cargadas sin fallos y sin errores de consola; contraste de texto ≥ 3:1 en claro, oscuro, nocturno y renacentista. No verificado aún: la app real con una cuenta.

## Atelier: marcos y selectores (11 de diciembre de 2026)
- Corregido: el relleno degradado alrededor de la escultura reducida (se veía como un parche gris); la lámina de opciones salía de la pantalla en móvil; la ampliación quedaba dentro de la ficha y sus botones asomaban encima; Escape cerraba la ficha y la ampliación a la vez; los botones heredaban el fondo verde de los botones generales al pasar el cursor.
- Medido: ningún píxel de escultura queda fuera del arco en las 65 imágenes de fase.
- No verificado: la app publicada con una cuenta real; lectores de pantalla reales.

## Rediseño visual B · Vidrio · 12 de diciembre de 2026

- Rama de revisión `rediseno-b-vidrio-v253`, basada en la referencia `claude/rediseno-vidrio` (v253). Las pantallas Inicio, Biblioteca, Jardín, Estudio, Revisión, Duelos, Perfil, menú y diálogo de sesión adoptan una identidad de vidrio propia; Atelier y Hemostasia quedan fuera del alcance de los estilos globales.
- Capturé 54 vistas en Chromium: 9 pantallas × 390, 768 y 1440 px × claro y nocturno. Los archivos WebP están en `docs/rediseno-b-vidrio/verificacion/`; su README enlaza ejemplos. La automatización comprobó ancho de documento y cuerpo en cada vista: no encontró desbordamiento horizontal.
- En sesión desde Biblioteca, el fondo equipado se vio detrás de la pregunta con Patio zen en claro y Claustro en nocturno. El selector de escenas de la sesión usa `usesStudyScene`, que también reconoce `gardenStudy` y excluye duelo y repaso rápido. La reanudación interactiva de un borrador de Jardín no se pudo reproducir en la base aislada de previsualización; queda por validar con una sesión real de Jardín.
- La paleta principal cumple AA con margen: tinta `#14211F` sobre hueso `#F6F7F4` = 15.41:1; verde azulado `#0F5A55` sobre hueso = 7.47:1; tinta sobre coral `#E0684B` = 4.93:1. En nocturno, texto `#EDF4F1` sobre `#08110F` = 17.14:1 y texto oscuro sobre acento menta `#72D2C6` = 10.71:1. El CTA coral usa tinta oscura, no texto blanco.
- Perfil conserva portada y logros existentes; incorporé la racha actual como pastilla. No existe un nivel de usuario en los datos de perfil actuales, así que no añadí una cifra de nivel. Tampoco existe un selector `Incluir mis errores` en el estado de sesiones; no añadí lógica de estudio nueva para simularlo.
- Fuentes Source Sans 3 y Source Serif 4 se empaquetan localmente. Se respetan movimiento reducido, superficies opacas para reducción de transparencia y respaldo sin `backdrop-filter`.
- Previo a los cambios: `npm test` 292/308, con 16 fallos preexistentes; `npm run build` pasaba con el aviso preexistente de bundle JavaScript principal >500 kB. Tras los cambios: 292/308 y los mismos 16 fallos; build correcto con el mismo aviso. No se tocaron FSRS, progreso, guardado, sincronización, economía ni reglas del Jardín o los Duelos.
- Las capturas usan una cuenta sintética de previsualización, no una cuenta real. No se usó un teléfono físico; los anchos móviles y de tableta son emulación de navegador.

### Aviso de sincronización al salir
- Vista aislada de v259: confirmación de cierre en Chromium a 390, 768 y 1260 px nominales, con servidor rechazando temporalmente las escrituras. Controles visibles, sin desbordar y foco inicial en «Esperar».
- Verificación automatizada de confirmación independiente de la biblioteca y preservación de escrituras más nuevas. No se usaron cuentas reales ni se probó el cierre forzado del sistema móvil.

## Revisión de defectos visuales · Biblioteca, Jardín y Atelier (12 de diciembre de 2026)
- Las cubiertas se veían planas porque el tema global imponía un fondo denso y anulaba los colores de cada diseño. Se restauraron sus tonos y motivos originales con texto legible y límites de ancho para nombres largos.
- El dock conserva cinco espacios iguales, con Duelos al centro; la pestaña Biblioteca apila icono y rótulo en móvil para evitar que el texto salga de la pastilla.
- La portada del Jardín elimina el rótulo repetido del fondo y usa hasta tres plantas reales, ordenadas por etapa. Inicio amplía la planta equipada del usuario; la ficha de parcela centra la ilustración para incluir la maceta.
- Los iconos de vivero, música y sonido quedan sin burbujas, con tonos diferenciados. Los selectores del Atelier se ubican respecto al botón y al `visualViewport`, se desplazan si son altos y no salen de la pantalla; los iconos de selector y dirección comparten cuadro de 18 px.
- Validación automatizada: `npm test` 380/380; `npm run build` correcto. No se generaron capturas nuevas ni se hizo prueba en una cuenta del usuario o un teléfono físico; esa inspección final queda pendiente.

## Retroalimentación de error y motivos (12 de diciembre de 2026)
- El aviso visible «Respuesta incorrecta» fue retirado para reducir el espacio tras la respuesta; queda un anuncio solo para lectores de pantalla. Los datos adicionales de discrepancias se mantienen cuando aplica.
- Los controles de motivo ahora tienen superficie Glass, estado seleccionado, foco visible y alternativas para transparencia/movimiento reducidos.
- `npm run build` correcto. No se pudo realizar captura ni inspección interactiva en móvil, tableta o escritorio; la revisión visual queda pendiente.

## Duelos · recuperación individual de errores (12 de diciembre de 2026)
- Se retiró «Revisión entre ambos», que obligaba a coincidir en una alternativa. Al terminar, cada jugador solo repasa sus propios errores.
- La clave y el comentario quedan ocultos en la comparación hasta que esa persona acierta en «Tiempo de recuperación». Los reintentos no cambian el marcador.
- No se capturaron pantallas para este cambio; revisión visual y pruebas automatizadas pendientes.

## Copiar pregunta desde estudio (12 de diciembre de 2026)
- El botón de copiar se ubica junto a la bandera, con área táctil de 44 px y sin superficie de fondo. El rótulo accesible confirma la copia sin añadir texto visible permanente.
- No se comprobó visualmente en móvil, tableta ni escritorio; la revisión visual queda pendiente. `npm run build` pasó.

## Limpieza de etiquetas y barra de estudio centrada (13 de diciembre de 2026)
- En la explicación se retiraron las etiquetas visuales redundantes «Alternativa por alternativa» y «Tu elección»; se conservaron nombres accesibles para tecnologías de asistencia.
- La barra flotante de sesión usa columnas equilibradas para centrar el rótulo, incluso cuando aparece el control de música, y mantiene una anchura adaptable en móvil.
- No se comprobó visualmente en móvil, tableta ni escritorio; la compilación se verificará antes de publicar.


## Vidrio reforzado en la calibración de confianza (13 de diciembre de 2026)
- Se aumentó la separación visual entre el panel y los tres controles mediante un borde especular, brillo superior, sombras interiores y tinte cromático discreto por nivel. En oscuro se usan brillos más contenidos para mantener legibilidad.
- La respuesta de hover es breve y de 1 px; el estado pulsado vuelve a su posición. Los fondos sólidos de transparencia reducida siguen disponibles.
- Revisión visual en distintos tamaños pendiente; se conserva el orden y el tamaño de controles existente. `npm run build` pasó con el aviso existente del chunk principal de JavaScript (>500 kB). La compilación de producción pasó; Vite mantiene su aviso de chunk JavaScript principal mayor de 500 kB.

## Barra lateral más limpia (13 de diciembre de 2026)
- «Mi espacio» queda como primer acceso sin un rótulo redundante encima; «Estudiar» permanece accesible para lectores de pantalla. La barra de desplazamiento ya no compite visualmente con el panel; el contenido sigue desplazándose.
- El resumen del simulacro vuelve a renderizar cuando incluye el acceso a más parcelas; se importó el icono de navegación que faltaba.
- La revisión visual en móvil, tableta y escritorio queda pendiente; las pruebas enfocadas del lanzamiento y resultados del simulacro pasaron (2/2). `npm run build` pasó tras integrar el `main` actual.

## Simulacros ENAM · acceso e historial (13 de diciembre de 2026)
- El acceso desde Mi espacio lleva a un módulo dedicado: acción principal para iniciar un simulacro y, debajo, archivo separado de resultados ENAM con porcentaje, aciertos, fecha y duración. Los repasos rápidos no aparecen en esta lista.
- El detalle guardado se abre desde cada fila y su control de retorno conduce al mismo módulo de simulacros.
- La nueva pantalla usa las variables de Glass de la app, tarjetas densas con jerarquía clara y disposición de una columna que se adapta a móvil. La verificación actual fue por pruebas DOM e integración, no por captura visual; escritorio, tableta y dispositivo físico quedan por revisar.
- En el diagnóstico de memoria, la prueba previa no evidenciaba una fuga en producción: al fallar una aserción de igualdad de nodos DOM, el formateador de `assert` expandía el subárbol con una imagen clínica base64 grande hasta agotar la memoria. Se reemplazó por aserciones de estructura y el test aislado pasó.

## Simulacro ENAM · centrado de pregunta (13 de diciembre de 2026)
- El carril de la pregunta se centra respecto al viewport completo aunque la barra lateral esté abierta; en pantallas estrechas mantiene márgenes y el contenido largo se desplaza verticalmente.
- La regla se activa solo en Simulacro ENAM. La barra superior y las demás sesiones no cambian.
- `npm test`: 407/407; `npm run build`: correcto. No se pudo generar captura con `sites-preview`: el proyecto es Worker y el manifiesto no declara `dev` ni `static.directory`.

## Simulacro ENAM · centrado de pregunta (13 de diciembre de 2026)
- El contenedor de sesión se centra respecto al ancho de la ventana, también cuando el panel lateral está abierto. En móvil mantiene márgenes laterales y puede desplazarse verticalmente cuando el caso o las alternativas exceden el alto disponible.
- El selector visual solo se activa para el modo Simulacro ENAM. El encabezado flotante permanece sin cambios. La verificación automática comprueba que la ruta de simulacro activa el estilo; se completará inspección visual al publicar.

## 2026-12-14 · Auditoría v299 (Duelos, Perfil, Simulacros)
- Hallado: marco verde alrededor de `main` tras navegar (foco programático) → corregido.
- Hallado: «Últimos 7 días» sin datos mostraba siete cápsulas grises llenas → corregido con línea base y texto vacío.
- Hallado: en sesión rápida móvil «Pausar y salir» y el reloj quedaban bajo los botones flotantes → corregido.
- Hallado: casillas planas en Privacidad, chips antiguos en Editar perfil, filtros planos en Tienda y Logros, cajas blancas en Amigos/Duelos → llevados al vidrio.
- No verificado: duelos y amigos con datos reales (el entorno de prueba no tiene servidor; se ven estados de error/carga), historial de simulacros con partidas, rendimiento del desenfoque en teléfonos reales y lector de pantalla.

## Revisión de tipografía

- Los nombres usados por las variables CSS no coincidían con los nombres registrados por las fuentes instaladas. Se corrigieron para evitar el uso de fuentes de reemplazo. No se verificó visualmente en navegador.

## Alternativas del duelo en móvil

- La regla general de botones daba fondo a la X y el espaciado móvil podía dejar el texto debajo. Se aisló su presentación y se reservó espacio dentro de la alternativa. Pendiente de verificación visual en navegador.

## Auditoría de interfaz sobre Sites v325 · 14 de diciembre de 2026

Base `1d48efa`. La rama incluye la corrección previa de Duelos `00977db`. Las observaciones proceden del código, los componentes, las hojas compiladas y la captura que documenta el solapamiento al tachar. Los riesgos de tamaño se deducen de las restricciones de diseño y de las métricas de la fuente. Queda pendiente comprobar la representación final en navegador.

| N.º | Vista | Hallazgo y corrección | Evidencia |
| --- | --- | --- | --- |
| 01 | Jardín | El contenedor de sonido y Vivero pintaba un rectángulo sobre las escenas equipadas. Eliminé el fondo y su sombra. | CSS de escenas |
| 02 | Jardín | La misma tinta clara se perdía sobre cielos luminosos. La cesta, la música y el volumen usan colores por escena y un contorno suave. En móvil se adaptan a la zona oscura superior. | Paleta y DOM de seis escenas |
| 03 | Jardín | Apagar el sonido reducía la opacidad además de tachar el icono. Conservé la línea de estado y el contraste del dibujo. | CSS |
| 04 | Jardín | Título, controles y plantas compartían coordenadas absolutas. Tienen zonas independientes y una base común para las macetas. | CSS y estructura del encabezado |
| 05 | Parcelas | El orden y los filtros podían ocupar el mismo extremo. Reservé ancho para el orden y una fila móvil para los filtros. | CSS |
| 06 | Parcelas | Tres columnas forzadas dejaban muy poco espacio para nombres largos. El número de columnas se adapta al ancho disponible y los nombres pueden ocupar más líneas. | CSS |
| 07 | Planta | El selector se posicionaba por encima de su botón y podía salirse del panel. Ahora es un diálogo centrado con altura acotada y desplazamiento interno. | DOM y CSS |
| 08 | Planta | Sin elección explícita podía faltar la indicación de planta actual. El selector marca y enfoca la especie que se está mostrando. | Prueba de selección, cancelación y foco |
| 09 | Vivero | El saldo y el cierre competían con las pestañas. Los separé en dos filas en móvil y permití varias filas de filtros. | DOM y CSS |
| 10 | Inicio | Al retomar, el anillo usaba el volumen de trabajo del día aunque la cifra correspondía a la sesión. El arco refleja el índice y el tamaño de esa sesión. | Prueba con una de dos preguntas |
| 11 | Inicio | La ventana del jardín quedaba sola en media fila y el rótulo se estrechaba al 31 %. Ocupa la fila completa en móvil. El estado vacío tiene su propia distribución. | CSS |
| 12 | Inicio | Las acciones de errores y duelos quedaban a distintas alturas y los símbolos informativos parecían botones. Alineé las acciones al pie y retiré los fondos de los símbolos. | CSS |
| 13 | Inicio y Perfil | Racha, errores, retos y parcelas podían usar plural para un elemento. Corregí las formas visibles y accesibles. | Componentes y pruebas de singular |
| 14 | Navegación | El ancho de la pestaña activa variaba según el texto. Hay cinco columnas iguales en el dock móvil con nombre bajo el icono activo y sin el círculo interior redundante. | DOM, CSS y métricas tipográficas |
| 15 | Menú | Había un acceso invisible en el recorrido de Tab. Los controles auxiliares ocultos quedan fuera del recorrido y los cinco accesos tienen nombre. | DOM |
| 16 | Menú | El teclado podía pasar a contenido detrás del panel. El menú recibe el foco, limita Tab, permite Escape y devuelve el foco. Al cruzar el punto de corte se restablece el panel. | DOM y revisión del manejador |
| 17 | Navegación | La flecha de retorno se renderizaba oculta. Recuperé la flecha de historial donde ya existía, respetando la navegación de estudio. | CSS y prueba de navegación |
| 18 | Biblioteca | El anillo ocupaba más que su columna y competía con el contador y el botón. El pie de cada libro tiene ancho reservado para el anillo y una fila de acción. | CSS |
| 19 | Biblioteca | Las estanterías seguían en dos columnas en teléfonos muy estrechos. Una columna por debajo de 360 px y catálogo apilado hasta 480 px. | CSS |
| 20 | Biblioteca | Había vidrio superpuesto entre sección y estante, además del recuadro del lápiz. Eliminé esa capa y el fondo del lápiz sin modificar las portadas. | CSS |
| 21 | Nueva sesión | «Todas» elegía 50. Ahora indica 50 y el valor enviado permanece igual. | Selección verificada en DOM |
| 22 | Nueva sesión | Los selectores auxiliares de modo y cantidad duplicaban los controles de teclado. Quedan ocultos y los grupos visibles conservan sus opciones. | DOM |
| 23 | Nueva sesión | El campo nativo mostraba los nombres largos en una sola línea. Se conserva el selector del dispositivo con una etiqueta visual multilínea sincronizada. | DOM al cambiar de opción y métrica de fuente |
| 24 | Estudio | La barra ocultaba la salida de la sesión y recortaba el título. La acción está disponible con nombre accesible y el título se centra entre columnas iguales. | DOM, CSS y pruebas de pausa |
| 25 | Estudio | La reevaluación mostraba el avance por duplicado. Se mantiene un indicador visible y el anuncio para lectores de pantalla. | JSX |
| 26 | Estudio | La bandera y el resaltador tenían fondos y tamaños diferentes. Se conserva el icono con zona táctil de 44 px y la marca activa se distingue por el relleno. | CSS |
| 27 | Estudio y planta | Se intentaba mezclar un degradado con un color mediante color-mix. En el motivo de error y en el selector de plantas se utiliza una variable de color válida. | CSS |
| 28 | Duelos | La X de tachar invadía la respuesta. Reservé 3,2 rem al extremo y mantuve el control transparente con un área de 2,75 rem por lado. | Captura del usuario y CSS |
| 29 | Duelos | El estilo general de botones del panel afectaba a las alternativas, los comodines y el reintento. Acoté las pastillas a las acciones de la sala y mantuve la bandera y copiar sin fondo. | CSS compilado y pruebas funcionales |
| 30 | Duelos | La invitación tenía solo el 61–67 % de su columna y el antetítulo no admitía saltos. Usa la columna completa y apila los avatares en teléfonos estrechos. | CSS |
| 31 | Duelos y Perfil | Los alias usaban puntos suspensivos incluso en el marcador y el encabezado del perfil. Admiten varias líneas sin perder las insignias. | CSS |
| 32 | Amigos | Duelos grupales ocupaba una fila aparte y cambiaba la simetría de las vistas. Las tres pestañas tienen el mismo ancho. La navegación se sigue ocultando al jugar. | CSS y estructura de la sala |
| 33 | Perfil | Los días con cero respuestas recibían una barra verde mínima si había actividad otro día. Se dibujan barras únicamente en días con actividad. | Prueba de semana vacía y semana mixta |
| 34 | Perfil | Las cifras y sus descripciones tenían órdenes de flexión contradictorios. Alineé los tres bloques y reduje el relleno en móvil. | CSS |
| 35 | Logros y Tienda | Pestañas, nombres y cantidades competían por ancho. Se distribuyen en dos columnas en móvil y el contador mantiene contraste en la opción activa. | CSS |
| 36 | Simulacros | Las flechas y el número de sesiones flotaban encima del contenido. Ocupan celdas propias y el historial abarca las dos columnas. | CSS y estructura del componente |
| 37 | Simulacros | Se reservaba dos veces el espacio superior. Eliminé el segundo margen y estabilicé el ancho de las cifras del reloj. | CSS |
| 38 | Resultados | Bandera, copiar y motivo del error ocupaban filas independientes con márgenes grandes. Comparten espacio cuando caben y se separan cuando hace falta. | JSX y CSS |
| 39 | Atelier | La lámina de selección podía ser mayor que el área visual al ampliar. Se descuentan 12 px de margen por lado, también al cambiar el tamaño. | Prueba con visualViewport simulado |
| 40 | Atelier | Filtros y pestañas usaban textos de una línea o elipsis. Admiten saltos de línea, con espacio reservado para la flecha de orden. | CSS |
| 41 | Contraste | Había texto claro sobre coral y sobre el verde claro de la selección nocturna en Amigos. Ajusté las tintas por superficie. | Cálculo sobre colores declarados |
| 42 | Ajustes | Campos y acciones largas podían imponer su ancho mínimo al panel. Los controles respetan el ancho del contenedor y los botones admiten varias líneas. | DOM y CSS |

### Alcance de las comprobaciones

- Registré el DOM antes y después de Inicio, configuración de sesión, Estudio, Ajustes, menú, selector de plantas y Vivero en un entorno con datos sintéticos. Las pruebas adicionales comprobaron el valor 50, el cambio del nombre de banco, los cinco accesos y el cierre del menú con Escape. El DOM no mide la disposición de píxeles.
- Con Source Sans 3, «Biblioteca» a 12,48 px y peso 700 mide aproximadamente 55,75 px de avance sin ajuste entre pares. «ENAM y otros libros · práctica intercalada» a 16 px y peso 500 mide unos 277 px. Esto justifica el rótulo adaptable del selector.
- En colores planos declarados, el contraste del texto de la selección de Amigos sobre el verde nocturno pasa de 1,79 a 9,17. En el extremo claro del degradado coral pasa de 2,63 a 7,28. Son cálculos sobre pares de colores. Los fondos compuestos requieren medición en el navegador.
- La vista previa de Sites agotó el tiempo de espera en el puerto 4173. El navegador del entorno tampoco pudo iniciar su sesión. No se obtuvieron capturas nuevas. Queda por comprobar la geometría real a 320, 390, 768 y 1440 px, zoom al 200 %, ambos temas, movimiento y transparencia reducidos, gestos físicos, foco y contraste sobre las escenas. No se probó con una cuenta real ni se modificó producción.

## 14 de diciembre de 2026 · Vidrio y encuadre sobre v326

Base local `0b430daf`. La rama `fix/vidrio-y-plantas-v326` incluye tres casos de regresión en `tests/interface-audit.test.js`.

### Inspección de controles

Conté los elementos `button` que coincidieron con los selectores compartidos de vidrio en muestras DOM de React con datos de prueba. Se excluyeron los diálogos y desplegables cerrados. La navegación de Amigos y Duelos se cuenta una vez, al igual que los filtros comunes del Vivero. La muestra incluye varias instancias del mismo componente, por ejemplo las acciones de compra. El recuento mide cobertura de selectores, no acredita por sí solo la apariencia final.

| Vista | Botones en la muestra | Deshabilitados |
| --- | ---: | ---: |
| Amigos | 8 | 1 |
| Duelos y navegación compartida | 11 | 0 |
| Duelos grupales | 1 | 1 |
| Biblioteca | 3 | 0 |
| Perfil con jardín y paginación | 15 | 1 |
| Selección de planta, Vivero y desbloqueos | 36 | 18 |
| **Total** | **74** | **21** |

### Comprobaciones y límites

- Probé la estructura independiente de dibujo, título y fase en los seis fondos. Comprobé la etiqueta de especialidad del perfil, sus coordenadas y el cierre por teclado, toque repetido y toque en el terreno. «Abrir Jardín» sigue recibiendo la parcela elegida.
- Verifiqué que el título largo se conserva completo en el DOM de la portada básica y las tres ediciones, incluidas estantería y catálogo para las ediciones. La cuadrícula separa el título del avance y el lápiz.
- Con Source Sans 3 a 14 px y peso 650, «grupales» mide aproximadamente 53,1 px y «6 × 6» unos 27,4 px sin ajuste entre pares. El contraste calculado para el selector activo es 8,28 a 1 en claro (5,51 a 1 en el extremo con reflejo) y 9,89 a 1 en oscuro. Los cálculos usan colores declarados, sin muestreo de pantallas.
- Las 415 pruebas pasaron frente a 412 de la base. Hay cinco mensajes de JSDOM por attachEvent/detachEvent iguales a los anteriores. Compilación de producción correcta, con 86 archivos de caché y el aviso previo de tamaño de JavaScript. El CSS principal comprimido pasó de 96,78 a 100,00 kB.
- El navegador gestionado no pudo arrancar. Falta comprobar en móvil y escritorio el resultado óptico, los límites reales del texto y la posición tras un toque, en claro y oscuro, con zoom y con movimiento reducido. No hay capturas nuevas ni publicación.

## 14 de diciembre de 2026 · Pase de visita

La captura del usuario muestra que el texto de una alternativa se comprimió en una columna estrecha, mientras el selector quedó centrado. En `ward-round.css` asigné columnas explícitas para el selector, la letra y el texto y limité el contenedor al ancho de su tarjeta. Las pruebas de Pase de visita y su acceso desde Inicio pasaron (3/3). La compilación pasó. La sesión de navegador del entorno no arrancó, así que queda pendiente comprobar el arreglo y recorrer visualmente las demás vistas en dispositivos reales.

## 14 de diciembre de 2026 · Inicio, simulacro y vidrio general

- El Inicio ahora presenta una acción principal para Simulacro ENAM junto al resumen global de precisión por especialidad. Cada fila muestra el porcentaje y la cantidad de preguntas del primer intento. La etiqueta aclara el criterio de cálculo.
- La vista móvil apila el botón y el gráfico. El gráfico pasa a una columna estrecha para evitar recortes en etiquetas. Los estilos de las opciones conservan sus clases de acierto y error.
- Añadí una capa Glass común a los botones de contenido y a las alternativas activas, manteniendo transparentes los controles de icono y excluyendo Atelier y Hemostasia.
- La prueba de Inicio verifica la llamada de navegación, el cálculo de primer intento por fecha, una repetición anticipada y preguntas sin clasificación. El build general completa sin errores.
- El navegador del entorno continúa sin arrancar. No se verificó visualmente el recorrido completo por Inicio, Biblioteca, Estudio, Jardín, Atelier, Amigos, Duelos, Perfil, Tienda, Ajustes ni el diseño a 320, 390, 768 y 1440 px.
## 14 de diciembre de 2026 · Filtros de rendimiento en Inicio

- Comprobación automatizada de la vista de Inicio: controles de cuatro métricas, orden descendente por fallos y errores con alta confianza, orden ascendente por precisión, y conteos semanales delimitados por la zona de cuenta.
- Las pruebas específicas de interfaz pasan (10/10). La inspección visual con navegador no se completó en este pase; los cortes por viewport y la apariencia final en modo nocturno quedan pendientes de confirmación en navegador.

## 14 de diciembre de 2026 · Repaso rápido de asociaciones

La nueva vista ofrece una tabla de asociaciones con respuestas ocultables y barajado, seguida de recuperación por palabra clave y autoevaluación retrospectiva de confianza. No registra acierto/error ni toca FSRS o el banco de errores. El contenido está limitado a cuatro objetivos del índice editorial existente, con recurrencia cotejada en PDFs oficiales del ENAM. Las discrepancias revisadas se exponen junto con su fuente; el resto identifica si no cuenta con cita clínica vinculada. No se verificó en navegador en este pase.

## 2026-12-15 · Integración de la órbita en Mi museo sobre v334
- Conservé el ajuste de `max-width` del selector de esculturas ya incluido en v334 al integrar la órbita sobre el visor ampliado.
- Se mantiene la imagen original hasta el primer movimiento para evitar un salto de encuadre. El control admite ratón, táctil y teclado; el gesto tiene límite angular y no rota automáticamente.
- La prueba de render confirma que, si WebGL no está disponible en el entorno, el visor sigue mostrando la imagen estática sin controles añadidos.
- La verificación en dispositivos reales y escritorio se registrará tras probar la publicación. La órbita no se añade a las obras que no tienen escena 3D.

## 2026-12-15 · Auditoría integral (rama claude/auditoria-integral, sobre sites-v324)
- Informe completo: `docs/auditoria/AUDITORIA.md` (24 hallazgos, evaluación por módulo, propuestas pedagógicas y de rendimiento).
- Hallado y corregido: alternativas del Pase de visita una letra por línea; jardín de Inicio siempre vacío; barra flotante tapando la alternativa marcada al fallar; rótulo de reevaluación duplicado; Amigos «Cargando…» sin fin; contrastes bajos (cabecera de Amigos, Jardín móvil claro, botones coral, antetítulos, avatar del duelo en nocturno); dock antiguo en el Atelier; pestañas de Mi biblioteca de 15 px; «Pendientes» de Logros fuera de pantalla; «1 días».
- No verificado: duelos, amigos, simulacro, CRIMED y sincronización con servidor real; lector de pantalla y teléfono físico.

## 2026-12-15 · Propuestas de la auditoría
- Hallado: con la carga diferida, `duel-faceoff.css` pasaba a ganar sobre `ui-system.css` y el titular del lobby de duelos crecía 5 px → fijado en `aprendizaje.css`.
- Hallado: el texto del interruptor «Otras formas de estudiar» heredaba el tamaño del h2 → reducido.
- No verificado: calibración y sesión intercalada con bancos reales grandes; duelos con servidor real.

## 2026-12-15 · Revisión previa a v336
- La calibración no muestra porcentajes ni «Confianza ajustada» antes de reunir tres respuestas en cada nivel; los indicadores se explican como señales orientativas.
- Las pruebas verifican prioridad del último error de alta confianza, compatibilidad con confianza numérica heredada, orden cronológico del intento más reciente y alternancia de la sesión.
- Comprobado localmente: 436/436 pruebas y compilación de producción correcta.
- El navegador interactivo no está disponible en este entorno; los recorridos reales en móvil/escritorio y claro/nocturno, incluidas las nuevas pantallas, siguen pendientes de verificación visual.
