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

## Rediseño botánico del vivero y del jardín (9 de diciembre de 2026)

Línea base en `docs/botanical-redesign/before/` (23 especies, fases 0–4 y la antigua variante marchita). Hallazgos sobre el renderizador anterior: tallos y ramas trazados como líneas de grosor constante, bifurcaciones superpuestas, hojas repetidas con el mismo contorno, especies leñosas que compartían arquitectura y cambiaban de color, crecimiento que en varias especies era un escalado de la fase anterior y macetas planas en las que la planta flotaba.

| Área | Hallazgo | Decisión |
| --- | --- | --- |
| Troncos y ramas | Líneas rectas o curvas de grosor fijo. | Cintas con estrechamiento, base ensanchada, luz, sombra y marcas de corteza; ramificación recursiva con uniones suaves. |
| Hojas y flores | Contornos repetidos, pétalos genéricos. | Perfiles paramétricos por especie con nervaduras, dentado, torsión y variación de tono; flores con anatomía propia. |
| Macetas | Planas, sin integración con el sustrato. | Perspectiva, labio frontal sobre la planta, sustrato texturizado y decoración por especie; la planta queda recortada por el cuerpo de la maceta. |
| Fases | Escalado de la misma forma. | Semilla, brote propio de cada especie, crecimiento vegetativo, capullos y adulto. |
| Sed | La primera versión del rediseño dibujaba hojas caídas y tonos de paja. | Retirado al integrar `main`: la sed se indica solo con la gota (criterio de EDITH, #12 y #13). |
| Detalle en móvil | El selector de planta quedaba truncado al ampliar la ilustración. | Las acciones ocupan todo el ancho por debajo de 600 px. |

Verificación: galería por especie y app con perfil sintético a 320, 390, 768 y 1280 px; tema claro y oscuro; movimiento reducido. No verificado: animación en dispositivos reales y recompensas de sesión en una sesión real. Detalle y puntuaciones en `BOTANICAL_REDESIGN_PROGRESS.md`.

## Jardín botánico

La segunda inspección encontró almohadillas con volumen uniforme, un fénix con silueta floral y un sauce con hebras repetidas. Los cambios se comprobaron en hojas de catálogo y comparativas por especie. El documento BOTANICAL_REDESIGN_PROGRESS.md contiene la auditoría individual, las capturas y los límites de comprobación.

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

## Vidrio global

- Diálogos: el desenfoque del fondo hace de raíz y el cuadro no desenfoca la página; se resolvió con un relleno casi opaco (0,9).
- Los estilos de componentes cargados de forma diferida (amigos, perfil) pueden superponerse a la capa de vidrio en piezas concretas; se revisó Amigos/Duelos y se mantiene legible.
