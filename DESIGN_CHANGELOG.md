# Historial de diseño

## Atelier del conocimiento · etapa 1 (propuesta)

- Auditoría y propuesta en `docs/atelier/ETAPA-1.md`. No cambia la app.
- Prototipo estático en `docs/atelier/prototipo/` (Mi taller, Mi museo, ficha y tienda; móvil y escritorio; claro y oscuro) con datos ficticios.
- Flujo de render en `tools/atelier/maqueta_atlas.py`: cinco fases y tres estados de conservación derivados de un único modelo. La figura es una maqueta técnica.

## 10 de diciembre de 2026 — El fondo equipado viste todo el jardín

- La portada muestra el paisaje del fondo equipado, con un velo de su color a la izquierda para que el título se lea y los iconos sobre una píldora discreta.
- «Qué estudiar hoy», «Mis parcelas» y la ficha de la planta toman la paleta del fondo (claro y oscuro) y un motivo propio, solo con CSS: arena rastrillada (Patio zen), cristales del invernadero, arcos y suelo de barro (Claustro), estrellas y luciérnagas (Crepúsculo), franja de hierba con flores (Pradera).
- Clásico conserva el diseño original. Sin animaciones nuevas; los motivos pasan por detrás de la maceta, no del texto.


## Fondos del jardín con ilustraciones

- Se conserva la base de cada fondo (paleta, bordes y cielo) y se añaden dibujos vectoriales en las parcelas y en «Qué estudiar hoy», sin marcos:
  - Patio zen: suelo de arena rastrillada del que brotan cañas de bambú; la maceta se apoya en la arena.
  - Invernadero: cristal con reflejos y hojas que asoman por los márgenes laterales.
  - Claustro botánico: arco de piedra con clave y pilastras que empiezan donde termina la curva; suelo de losas en perspectiva sobre el que se apoya la maceta.
  - Crepúsculo: el cielo de antes sobre un suelo de colinas, con hierba y juncos.
  - Pradera suave: hierba, enredadera y flores silvestres.
- Las miniaturas de «Qué estudiar hoy» muestran también el fondo.
- Las miniaturas de «Qué estudiar hoy» encuadran la planta entera, con su maceta, y conservan la gota de sed en todos los fondos.
- Solo CSS (SVG en línea). Sin imágenes ni animaciones nuevas; los textos quedan legibles en claro y oscuro.
## 10 de diciembre de 2026 — Música para dormir

- Las seis piezas se ralentizan un 13 % (algo más graves), pierden los agudos brillantes y bajan a -22 LUFS, con fundidos de 4 s y 6 s. Se buscan sonidos que inviten al descanso, no a la actividad.

## 10 de diciembre de 2026 — Música más tranquila

- Las seis piezas de fondo se cambian por otras lentas y suaves (pads, ambiente y piano sereno), todas CC0. Medidas: de 1,4–3,8 a 0,8–1,3 notas por segundo y timbre más cálido (brillo medio de 455–610 Hz frente a 350–1670 Hz).
- Volumen igualado a -21 LUFS, un punto por debajo de las anteriores, con fundidos de 3 s al entrar y 5 s al salir.

## 9 de diciembre de 2026 — Solo notas privadas

- Los comentarios públicos quedan apagados por defecto (necesitan moderación). Tras responder solo se ven «Explicación» y «Mis notas»; Mi biblioteca muestra Marcadas, Anotaciones y Colecciones.
- Mi biblioteca y las notas toleran respuestas incompletas del servidor sin romper la pantalla.

## 9 de diciembre de 2026 — Estudio sin repeticiones

- «Alternativa por alternativa» en el estudio solo repite las alternativas que tienen explicación, con una línea fina de color (verde la clave, rojo tu error) en lugar de tarjetas. Sin las etiquetas «Clave ENAM», «Tu elección» ni «Nota de estudio», que ya están en las alternativas. Repaso rápido, Mi biblioteca y duelos conservan la lista completa porque allí no se ven las alternativas.
- La fuente del comentario del libro pasa de cuadro a una línea pequeña bajo el título.
- Tras guardar, «Programa tu siguiente repaso» y «Progreso guardado» se reducen a una fila: icono, fecha del próximo repaso y «Siguiente caso». El aviso sigue leyéndose con lector de pantalla.
- «Motivo del error»: chips más bajos con ratón; en pantallas táctiles conservan 44 px.
- Móvil (390 px), pregunta sin notas por alternativa: de 2300 a 1648 px de alto tras responder.

## 9 de diciembre de 2026 — Comentarios de la comunidad

- Pestaña «Comentarios» entre «Explicación» y «Mis notas», solo en preguntas ENAM y CRIMED (nunca en material importado). Encabezado discreto: «Aportes de la comunidad · no son contenido académico oficial».
- Campo de una línea que se abre al tocarlo; clasificación opcional en píldoras (Duda clínica, Razonamiento diagnóstico, Perla clínica, Mnemotecnia, Evidencia científica, Posible error en la pregunta); publicar con un icono.
- Cada aporte: avatar y nombre (abre una tarjeta con aportes y votos útiles), fecha relativa, tipo en versalitas. Acciones en iconos pequeños: útil, responder, guardar, editar, eliminar y una bandera para reportar.
- Orden: Relevantes, Recientes, Antiguos. Campana para seguir la discusión.
- Mi biblioteca suma Mis comentarios, Aportes guardados, Discusiones seguidas y Respuestas (con contador también en el menú). En móvil, las secciones no activas muestran solo el icono.
- Repaso rápido y duelos: pestañas solo al ver resultados o al revisar un duelo terminado.

## 9 de diciembre de 2026 — Mis notas y Mi biblioteca

- Nueva pestaña «Mis notas» tras responder (estudio, repaso rápido terminado y Mi biblioteca): nota privada por pregunta con negrita, cursiva, listas y enlaces bibliográficos; autoguardado, borrador local si no hay conexión y aviso si otro dispositivo guardó una versión más reciente. «Solo tú la ves».
- Iconos pequeños en la pestaña: marcador (marcar pregunta), carpeta (colecciones, con contador), lápiz y papelera. Sin botones con texto salvo «Escribir una nota».
- «Mi biblioteca» en el menú lateral (Mi material): Marcadas, Anotaciones y Colecciones. Buscador y un icono de filtros que despliega especialidad, tema, fuente y fecha. Colecciones: crear, renombrar, eliminar (sin perder preguntas ni notas) y una pregunta en varias.
- Ficha de pregunta de solo lectura con la respuesta marcada, la explicación completa y un icono ▶ para practicarla; no registra intentos.
- Todo se descarga solo al abrir la pestaña o la sección. Detalles técnicos: `docs/capa-colaborativa.md`.

## 9 de diciembre de 2026 — Corrección en las propias alternativas

- Se eliminan los cuadros «Coincide / No coincide con la clave ENAM», «La clave ENAM es X», «Respuesta incorrecta / La respuesta correcta es X» y «Compara el dato decisivo del caso con tu razonamiento».
- La alternativa correcta se marca en verde con ✓ y, en el ENAM, una etiqueta mínima «Clave ENAM» (o «Respaldada» si la evidencia respalda otra) dentro de la propia alternativa; la elegida incorrecta, en rojo con ✕. Los lectores de pantalla oyen «Respuesta correcta» o «Respuesta incorrecta. Correcta: X».
- Las señales de confianza quedan como etiquetas pequeñas: «Error con alta confianza», «Acierto inseguro · posible azar».
- Imagen posterior, pistas del caso, «Alternativa por alternativa» y el comentario bibliográfico forman una sola tarjeta con separadores finos (antes, tarjetas sueltas). Las advertencias de clave discutible se conservan.
- Base para las pestañas Explicación | Comentarios | Mis notas: solo aparecen cuando esas funciones están activas (interruptores en `src/core/features.js`); sin ellas no hay botones vacíos.
- Ya no se desplaza la página al responder.

## 9 de diciembre de 2026 — Música grabada en cada fondo del jardín

- La música generada por notas se sustituye por una grabación real por fondo, todas con licencia CC0 de OpenGameArt (autores y enlaces en `public/garden-music/CREDITOS.md`): Clásico «Gnosia Parks and Gardens» (Tozan), Patio zen «Tyhosi Garden 3» (Tozan), Invernadero «Forget Me Not» (Kistol), Claustro botánico «The Bard's Tale» (RandomMind), Crepúsculo «Yoiyami Core Theme – Deep Blue Ambient Piano» (Yoiyami) y Pradera suave «Meadow Thoughts» (Écrivain).
- AAC 64 kbps estéreo, volumen igualado (−19 a −22 LUFS y ganancia por pieza), fundidos en el bucle; 6,7 MB en total.
- No entran en la caché sin conexión: cada pieza se descarga solo al escuchar su fondo.
- Un único reproductor: al cambiar de fondo la pieza anterior se apaga en ~0,3 s antes de que entre la nueva. La nota musical la apaga; el altavoz sigue controlando ambiente y efectos, que siguen siendo sintetizados.

## 9 de diciembre de 2026 — Estrellas al terminar una sesión de estudio

- Al terminar una sesión aparecen 0 a 3 estrellas: ★★★ todas correctas, ★★ al menos el 70 %, ★ al menos el 50 %, ninguna por debajo.
- Las metas se redondean a favor del jugador: hacia abajo, salvo que el decimal supere 0,51 (5 preguntas: 70 % = 3,5 → 3 aciertos, 50 % = 2,5 → 2; 7 preguntas: 70 % = 4,9 → 5).
- Una moneda extra por estrella (+3, +2, +1) en sesiones de 5 preguntas o más. Se guarda en `settings.garden.studyStars` (solo los intentos de la sesión); estrellas y monedas se recalculan con los intentos sincronizados, un intento no cuenta en dos sesiones y la fusión entre dispositivos conserva ambas.
- «Cómo ganar monedas» del jardín añade las estrellas.
- Al cambiar de fondo (en la vista previa o al equiparlo) el sonido anterior se corta en una fracción de segundo antes de que entre el nuevo: nunca suenan dos fondos a la vez.
- Vivero más suave: se abre deslizándose (desde abajo en móvil), el indicador de pestaña se desliza entre Plantas y Fondos, el contenido entra de lado según la dirección, la hoja mantiene la misma altura y las pestañas quedan fijas arriba al desplazarse. Sin animaciones con movimiento reducido.
- La etiqueta «nuevo» del icono de música pasa al borde inferior del icono, centrada y ligeramente superpuesta, en amarillo claro de moneda.

## 9 de diciembre de 2026 — Racha en las sesiones de estudio

- Las sesiones de estudio muestran «En racha · N» junto a «Capítulo · Pregunta» desde 3 aciertos seguidos, con la misma llama de los duelos: blanca, amarilla, naranja, roja, celeste, azul y morada cada 3 aciertos.
- La racha cuenta los aciertos consecutivos de la sesión, se corta con un error y se conserva al pausar y reanudar. Se calcula con los intentos ya guardados: no añade datos ni cambia la repetición espaciada.
- El repaso rápido no la muestra, porque allí no se revela si cada respuesta fue correcta.

## 9 de diciembre de 2026 — Distribución del jardín

- Cabecera más compacta: los datos pasan a pastillas con icono (fruto, parcelas, agua); en móvil solo icono y número.
- Desaparece la barra «Fondo del jardín»: los fondos son la pestaña «Fondos» del vivero.
- «Qué estudiar hoy» en tarjetas: muestran la miniatura de la planta elegida para esa parcela en su fase actual (con la gota si necesita agua) y una flecha.
- El vivero ya no es una barra: se abre con un icono de cesta en la cabecera (con el saldo en pequeño) como hoja emergente con dos pestañas, «Plantas» y «Fondos». Las reglas de monedas pasan a «Cómo crecen las plantas y cómo ganar monedas», con la moneda y «+1» en cada forma de ganarlas. Filtros en píldoras: Todas, Disponibles, Mías, Logros y los niveles. Tarjetas más compactas: tocar la planta abre su ficha; el estado es «Tuya», «Ganada», el progreso del logro o el precio.
- «Mis parcelas» en tarjetas: tres columnas en móvil y más por fila en escritorio, sombra de suelo en lugar de la doble línea de estante, nombres largos con guion. La página en móvil pasa de unos 3.600 px a unos 2.500 px de alto.

## 9 de diciembre de 2026 — Música en la vista previa de fondos

- Al abrir la tienda de fondos suena el ambiente y la música del fondo seleccionado; cambia con transición suave al elegir otro.
- Icono de nota musical pequeño en la esquina superior derecha de la vista previa: al tocarlo se tacha y silencia la previsualización. La elección se recuerda.
- Etiqueta dorada diminuta «nuevo» en la esquina inferior derecha del icono, superpuesta ligeramente, durante las tres primeras aperturas o hasta tocarlo.
- La previsualización es independiente de los iconos del jardín: suena aunque el jardín esté silenciado y, al cerrar la tienda, el audio vuelve al estado elegido en el jardín.

## 9 de diciembre de 2026 — Tienda de fondos más estética

- Cada fondo tiene una leyenda breve en cursiva bajo la vista previa.
- Tocar la vista previa «despierta el paisaje»: una onda y cuatro luciérnagas salen del punto tocado (instantáneo con movimiento reducido).
- Etiqueta «Vista previa» sin píldora; en Crepúsculo pasa a color claro para leerse sobre el cielo oscuro.
- Las miniaturas sin saldo muestran la moneda y el precio como las disponibles; el aviso «Saldo insuficiente» queda en el botón principal.

## 9 de diciembre de 2026 — Sonido del jardín

- Ambiente propio por fondo, sintetizado en la app: viento y pájaros (Clásico, Pradera), agua y campanillas (Patio zen), lluvia en el cristal (Invernadero), fuente (Claustro) y grillos (Crepúsculo). Al cambiar de fondo, el sonido cambia con una transición suave.
- Música generativa suave en una escala distinta por fondo, sin bucles repetidos.
- Efectos: monedas al comprar, campanilla al equipar, agua al volver a una parcela regada, brote al crecer una planta y acorde al ganar una planta de logro.
- Encendido a volumen bajo (unos −32 dB de media) y solo en «Progreso». En la esquina superior derecha, dos iconos independientes: nota musical (música) y altavoz (ambiente y efectos); al apagarlos se tachan y la elección se recuerda. Con ambos apagados el audio se detiene; se pausa con la pestaña oculta.
- El acceso a los fondos pasa a ser un icono de pincel: lo que puede expresarse con un icono no lleva botón de texto.

## 9 de diciembre de 2026 — Fondos del jardín

- Cinco fondos ilustrados a 500 monedas (Patio zen, Invernadero, Claustro botánico, Crepúsculo, Pradera suave) más el Clásico gratuito. El detalle vive en los bordes y un halo deja el centro en calma detrás de la maceta.
- La tarjeta de la planta activa muestra la escena equipada; el texto sigue en la superficie crema. «Mis parcelas» solo gana una franja de 3 px con el tono del fondo.
- Selector en una hoja sobre «Progreso»: vista previa con la planta activa, estados Equipado, Desbloqueado, 500 y Saldo insuficiente, y confirmación antes de cobrar.
- Las compras de fondos comparten saldo y orden cronológico con las plantas y se fusionan entre dispositivos; gana el último fondo equipado.

## 9 de diciembre de 2026 — Plantas de especialidad

- 13 plantas nuevas que no se compran: cada una se gana al acertar 30 preguntas distintas de una especialidad y llega con un logro de perfil («Especialidades», nivel Plata). Medicina interna: árbol de la quina; Infectología: hongo de Fleming; Cardiología: dedalera (digital); Neumología: pulmonaria; Neurología: mimosa sensitiva; Hematología: drago; Pediatría: manzanilla; Nefrología: cola de caballo; Gastroenterología: hepática; Endocrinología: planta de la insulina; Dermatología: caléndula; Ginecología y obstetricia: peonía; Psiquiatría: hierba de San Juan.
- Cada una con anatomía, maceta con guiño a su especialidad, cinco fases (semilla, brote, desarrollo, capullos, madurez) y ambiente propio: esporas, resina que gotea, gotas de agua, chispas, pétalos que caen.
- Vivero: filtro «Logros»; las bloqueadas se ven en sepia con la especialidad y una barra «n/30 aciertos»; las ganadas dicen «Ganada». Una parcela de la especialidad luce su planta automáticamente si el estudiante no eligió otra.
- Perfil: la medalla del logro es la propia planta y la recompensa dice «<planta> para tu jardín».
- Animación propia por especie, además del viento y el ambiente: esporas que salen de las láminas (hongo), campanas que oscilan y ECG que se traza en la maceta (dedalera), flores que viran de rosa a azul (pulmonaria), foliolos que se pliegan como al tacto (mimosa), vetas de lava que laten (drago), lígulas que respiran y curva de crecimiento trazada (manzanilla), ondas donde caen las gotas (cola de caballo), tépalos que se abren y cierran (hepática), flores crepé que aletean y celdas de miel que brillan (insulina), capítulos que siguen al sol (caléndula), copas y capullos que se abren (peonía), florecillas por turnos y tira de corteza que cuelga (quina), estambres que laten y sol que brilla (hierba de San Juan). Solo en la planta en foco; 60 fps por planta; nada con movimiento reducido. GIF: `docs/botanical-redesign/especialidades/animaciones.gif`.

## 8 de diciembre de 2026

- Perfil con portada panorámica, avatar ampliado, título, enfoque, biografía, controles etiquetados y registro de trayectoria.
- Vitrina de premios adaptable con nombres de rareza, modos claro y oscuro y representación propia de Fischer.
- Colección de logros con series distribuidas en columnas y tratamiento de rareza en las medallas.
- Marco de Fischer con escaques integrados en la orla y rey emergente. Arte vectorial refinado de Fischer y Pulso preciso. La tienda muestra el marco real.
- Revelado de 520 ms para la portada en la previsualización de Fischer. El movimiento reducido muestra directamente el estado final.
- Biblioteca con agrupación por libro, menor peso visual del estante y encuadernaciones a la vista.
- La versión de prueba funciona en Cloud con un perfil simulado, datos locales y sin conexión a producción. La publicación queda pendiente de aprobación.

### Segunda revisión del perfil

- Portada ilustrada a toda anchura con el nombre y el avatar dentro de la composición.
- Grabado original para las cuatro variantes base, con el mismo arte en el editor.
- Registro lineal de trayectoria y vitrina con una apertura directa para las recompensas disponibles.
- Comparación visual del perfil original con el rediseño. Revisión en móvil, tableta y escritorio.

- El marco de Fischer rodea el exterior del avatar. El rey se integra en la parte superior y el interior queda libre de ornamentos.

### Llama de racha en Duelos

- La llama animada cambia de blanco a amarillo, naranja, rojo, celeste, azul y violeta a los 3, 6, 9, 12, 15, 18 y 21 aciertos consecutivos. Con movimiento reducido queda fija.

### Destello del marco de Fischer

- El destello alterna entre los cuatro bordes del marco dorado. Cada reflejo dura 1,4 segundos y le sigue una pausa de 1 segundo. Se desactiva con movimiento reducido y colores forzados.

### Marco Sutura de plata

- El hilo plateado traza puntadas sucesivas alrededor del marco y mantiene la costura terminada unos segundos antes de volver a trazarla. Con movimiento reducido se muestra el acabado desde el inicio.

## Jardín del progreso
En Mi progreso, cada especialidad dispone de un macetero SVG en uno de cinco estados. El jardín se despliega por bancos, conserva las estadísticas anteriores y propone repasos reales desde la parcela seleccionada. La falta de agua es una señal aparte y no quita un fruto conseguido. La entrada de hojas y frutos ocurre una vez, se suprime con movimiento reducido y no mueve texto ni botones.

Mi progreso se encuentra en Estudio, junto a Biblioteca. En móvil, Progreso tiene acceso directo en la barra inferior.

## Vivero del jardín
Seis especies SVG con siluetas propias. Tres incluidas y tres canjeables con fichas del estudio. El movimiento traza el tallo, abre hojas y revela flores o frutos de forma escalonada; se desactiva si el dispositivo solicita menos movimiento. Las fichas se otorgan una vez por pregunta acertada. Cambiar la especie no toca el progreso ni las pausas de repaso.

El Vivero distingue Selecta, Reserva y Colección. Los árboles ganan copas, cerámicas y animaciones de ramificación propias. Las compras anteriores conservan el importe original y la planta adquirida.

Vivero ampliado a 20 variedades canjeables (50–350 fichas), más tres iniciales. Se añadieron filtros por rareza y colección propia, y se renovaron los colores de la vegetación y los esmaltes de las macetas. Cada canje conserva el precio de su recibo histórico.

## Jardín: monedas y láminas botánicas

- El Vivero conserva la equivalencia 1:1 del saldo, los precios, las plantas adquiridas y su ubicación. El nuevo icono muestra canto estriado, relieve y reflejo de oro a partir de vectores propios.
- El primer acierto válido de cada pregunta conserva su moneda. Los duelos oficiales terminados con al menos dos jugadores que respondieron otorgan 2 monedas a quien acertó; la victoria individual otorga 5 en total. También cuentan los duelos por correspondencia y grupales. La recuperación privada no cambia puntuación ni monedas.
- Las 23 variedades tienen arquitectura propia: tallos curvos de grosor variable, nudos, bifurcaciones secundarias en las especies leñosas y hojas, flores y copas características. Se mantienen las cinco etapas, marchitez y macetas.

- Saldo del Vivero: cifra e icono; el nombre de la moneda sigue disponible para lectores de pantalla. Solo gira el chevrón de apertura.

- Duelos nuevos: una moneda por acierto oficial y otra por cada bloque de tres aciertos seguidos. La recompensa aparece solo al terminar. Los duelos previos conservan su regla y los puntos no cambian.

## Cierre de duelo y monedas

- «Terminar duelo» y «Pedir la revancha» abren una felicitación con las monedas verificadas del duelo y, cuando aplica, el bono de racha. El cuadro no vuelve a conceder monedas ni cambia el marcador.
- El jugador puede volver al marcador o confirmar la salida o el envío de la revancha. La salida de salas grupales terminadas usa el mismo cuadro.

## Bono de oro por puntaje

- Cada 500 puntos oficiales da una moneda extra al cerrar un duelo nuevo. Se suma a aciertos y racha. El resultado y la felicitación separan los bonos sin alterar el marcador.
- Las reglas se asignan al crear el duelo. Las partidas previas y sus monedas conservan las reglas originales; no hay migración de datos.

## Avisos de Duelos y ampliación del ENAM

- Los retos individuales y grupales se anuncian en las pestañas activas, también en Estudio. «Pausar y ver reto» conserva el borrador y el tiempo; «Retomar estudio» vuelve a la misma pregunta.
- Once preguntas nuevas adaptadas del ENAM Ordinario del 12 de octubre de 2025 se incorporan al banco ENAM de Duelos. El resultado enlaza al cuadernillo de ASPEFAM. La clave de cada adaptación tiene sustento independiente, no se presenta como una clave oficial de ASPEFAM.

## Duelos · exámenes de 2026

- Se añaden 20 preguntas adaptadas de los extraordinarios de abril y julio de 2026, con sustento para cada alternativa y enlace a la página del cuadernillo. Se mantienen excluidas las claves ambiguas, históricas y desactualizadas.

## Clave respaldada en estudio ENAM

- En Estudio y Repaso rápido, una discrepancia editorial documentada con una sola alternativa respaldada se califica con esa alternativa. La clave impresa se conserva como referencia, sin reescribir intentos anteriores ni afectar Duelos.

## Recompensas del repaso

- Las prácticas guardadas muestran monedas por primeros aciertos, logros recientes y el cambio real en las parcelas estudiadas. Sugerencias de hasta tres parcelas distintas, con acceso al repaso.
- Repaso rápido muestra el bloque al ver el resultado y al guardar y salir. El pase de visita independiente propone un cultivo sin indicar monedas que ese modo no concede. Duelos no cambia.

## Riego del jardín y monedas por cultivo

- La gota aparece a las 24 horas desde la primera práctica o el último riego aprobado. Regar abre cinco preguntas distintas de la parcela. Con tres o más aciertos se quita la gota y se reinicia el reloj, sin quitar un fruto ya alcanzado.
- El cultivo gana monedas por los primeros aciertos mientras quedan preguntas por cubrir. Un riego aprobado gana una moneda por acierto sin doble pago. Se respetan el saldo acumulado, los canjes y las monedas de Duelo. El cierre no muestra un contador de cero.

## Maduración y riego urgente

- Terminar el banco deja la planta en flor. El repaso del mismo banco cuenta para dar fruto solo si empieza al menos 24 h después de completar la cobertura. Para bancos de al menos cinco preguntas, la meta es 3/5; los más cortos usan el 60 % de sus preguntas.
- La gota aparece a las 24 h. A las 72 h sin riego se inclinan las hojas, cambia el color de la gota y sube la prioridad. El fruto ya obtenido no se pierde. La maduración de una planta que ya está hidratada no paga monedas de riego.

## Girasol: capullos y maduración

- El girasol equipado muestra capullos cerrados al completar el banco y reserva las tres flores abiertas para la etapa adulta. La cuadrícula, el detalle y el cierre usan el rótulo específico de la etapa. No se modifican cobertura, riego, saldo ni requisitos del repaso.

## Gotita sin inclinar el girasol

- El aviso de riego no cambia la orientación ni el color del dibujo: solo cambia la gotita. Un riego registrado en una versión anterior tampoco abre los capullos si comenzó antes de 24 horas desde que se completó el banco.

## Plantas siempre rectas

- Se elimina la postura de inclinación de las 23 plantas y la rotación al crecer las hojas. Se conserva el crecimiento animado por escala y la gotita como aviso de riego.

## Barra lateral y valoración FSRS

- Los accesos se agrupan en Estudiar, Mi material y Mi progreso, con Amigos separado. En escritorio se pueden plegar a iconos u ocultar. La cuenta usa su avatar y el nombre configurado, o su alias de Amigos.
- La práctica mixta muestra una jerarquía más clara y teclas 1–4 para las valoraciones disponibles. Se conservan los cálculos FSRS, las fechas y las restricciones de valoración.
- La pantalla de Inicio, la Biblioteca y el resto de la versión activa quedan sin cambios.

## CRIMED en Biblioteca

- CRIMED aparece como un banco independiente dentro de Biblioteca, con su propio acceso y sin cambiar permisos, preguntas ni progreso. Se elimina su entrada duplicada del menú lateral.
- El historial de repaso rápido se abre desde Mi progreso → Ver estadísticas e historial. Se elimina el acceso lateral; el modo de estudio y los resultados guardados siguen disponibles.

- Se retira «Importar material» del menú lateral. Biblioteca → «+» sigue abriendo el importador y Biblioteca queda marcada como sección activa.

## Ocultar el menú lateral en un paso
El icono de la esquina de la barra ahora la oculta por completo, sin un estado intermedio de solo iconos. Un icono discreto en la cabecera la restaura. Se conservan el menú móvil y la partida en curso.

## Escena del Jardín en las sesiones de Biblioteca

- Al iniciar una sesión desde Biblioteca, el fondo exterior usa la escena equipada en Mi progreso → Jardín (la misma selección guardada; sin ajustes nuevos ni cambios en los desbloqueos).
- La escena se compone en los márgenes con el arte vectorial del Jardín: bambú y farol (Patio zen), cristales y planta colgante (Invernadero), arco con enredadera (Claustro botánico), luna y reflejo (Crepúsculo), flores entre hierbas (Pradera suave) y papel cálido con líneas suaves (Clásico).
- Cada lado mide exactamente el margen libre, así que en móvil asoma en los bordes sin cruzar el título ni la barra de avance. La tarjeta de la pregunta, la barra lateral, la cabecera y los duelos no cambian.
- Se carga aparte (unos 4 kB comprimidos) solo al abrir esa sesión, es estática y desaparece al salir.

## La escena crece con los aciertos

- En las sesiones de Biblioteca, cada acierto hace brotar un detalle en los márgenes (hasta diez): hojas y brotes de bambú, frondas en el invernadero, flores en la enredadera del claustro, estrellas en el crepúsculo, flores en la pradera y hojitas en Clásico.
- Sin animación: el detalle aparece y se queda. Se calcula con los intentos ya guardados de la sesión; no cambia puntuación, monedas ni FSRS.

## Resumen de la sesión con la escena equipada
- Al terminar una práctica iniciada desde Biblioteca, el resumen muestra arriba el paisaje del fondo equipado y conserva alrededor la escena de la sesión, con los detalles que crecieron con los aciertos. Al aceptar o continuar, desaparece.

## Barra de avance con el detalle de la escena
- En sesiones desde Biblioteca, la barra de avance mantiene su altura y toma el trazo del fondo equipado: nudos de bambú, remaches del invernadero, juntas de terracota, estrellas en el crepúsculo y flores en la pradera.

## Música del jardín en la sesión
- En sesiones desde Biblioteca (no en repaso rápido ni duelos) aparece un icono pequeño de nota musical junto a «Pausar sesión». Apagado por defecto; al encenderlo suena, con entrada suave, la pieza del fondo equipado. Solo se descarga al encenderla, se pausa con la pestaña oculta y se detiene al salir. Recuerda la elección en este dispositivo.

## Entrada suave de la escena
- Al abrir una sesión desde Biblioteca, el paisaje aparece con un fundido de opacidad de 0,22 s. La pregunta no espera al fundido. Sin animación con movimiento reducido.

## Resumen de la práctica más limpio
- «Práctica completada» pasa a ser una sola hoja: el paisaje se funde con ella y las estrellas se posan en su horizonte; el recuento de aciertos es una línea con una barra fina, sin recuadro azul; las recompensas y «Otras plantas por cuidar» dejan de ser tarjetas dentro de la tarjeta y se separan con líneas finas; «Aceptar» queda como acción secundaria discreta.
- Corrige la gota de sed del resumen, que se dibujaba al tamaño de la maceta: vuelve a ser un icono pequeño en su esquina.

## Trasfondo del jardín con la escena equipada
- En «Mi progreso» (Jardín del progreso), el fondo de la página alrededor de las tarjetas toma la escena equipada (la misma capa de la sesión de estudio). Clásico conserva el fondo azul pálido de siempre. El resto de la app no cambia; al salir del jardín la escena desaparece.
