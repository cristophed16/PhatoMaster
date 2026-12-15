# Historial de diseño

## Indicador de repaso del Jardín

- Una gota azul sin círculo en las parcelas prioritarias. Al seleccionar una parcela, su gota pasa de la lista a la ficha. Los demás repasos siguen disponibles.

## Plantas de especialidad en Logros

- Las plantas que cumplen el requisito se reclaman en Jardín → Vivero → Logros. El contador indica cuántas quedan por desbloquear y las fechas distinguen el logro del desbloqueo. Las plantas ya ganadas se conservan.

## 11 de diciembre de 2026 — Cambiar de planta

- El aviso del Jardín distingue retomar la sesión pausada de iniciar otro refuerzo e indica ambas especialidades.
- En un repaso del Jardín, el orden de las alternativas cambia frente al último intento salvo cuando su posición es parte del enunciado. Pausar y retomar conserva el orden.

## 10 de diciembre de 2026 — Crecimiento del jardín a mitad del banco

- Brote al 5 % de preguntas distintas respondidas; crecimiento al 25 %; floración al 50 %.
- El fruto queda disponible 24 horas después de alcanzar la mitad y aprobar el repaso de maduración. Ya no hace falta responder todo el banco para abrirlo.
- Las reglas de riego, premios, saldo y sincronización permanecen iguales.


## 10 de diciembre de 2026 — El fondo equipado viste todo el jardín

- La portada muestra el paisaje del fondo equipado, con un velo de su color a la izquierda para que el título se lea y los iconos sobre una píldora discreta.
- «Qué estudiar hoy», «Mis parcelas» y la ficha de la planta toman la paleta del fondo (claro y oscuro) y un motivo propio, solo con CSS: arena rastrillada (Patio zen), cristales del invernadero, arcos y suelo de barro (Claustro), estrellas y luciérnagas (Crepúsculo), franja de hierba con flores (Pradera).
- Clásico conserva el diseño original. Sin animaciones nuevas; los motivos pasan por detrás de la maceta, no del texto.

## Fondos del jardín con ilustraciones

- Patio zen: arena rastrillada con bambú; la maceta se apoya sobre la arena.
- Invernadero: cristales y hojas que asoman por los márgenes.
- Claustro: arco de piedra, pilastras y suelo de losas en perspectiva.
- Crepúsculo y Pradera: colinas, hierba, juncos, enredaderas y flores.
- Las miniaturas de «Qué estudiar hoy» muestran la planta entera con su maceta y conservan la gota de sed.
- Estilos CSS, legibles en claro y oscuro.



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

## Biblioteca: organización y confirmación de sesión · 9 de diciembre de 2026

- Se añadió «Organizar biblioteca» para reordenar estanterías y eliminar un libro completo tras confirmar. El borrado también limpia su parcela, preguntas y progreso asociados, excluye ENAM/CRIMED y conserva las monedas ya ganadas en el jardín. Las respuestas de otros libros dentro de una sesión rápida mixta se mantienen.
- Al estudiar un capítulo con una sesión pausada, la confirmación usa el nombre del capítulo y presenta dos acciones: «Repasar N preguntas» y «Regresar a la sesión pausada». Se quitó «TU PRÓXIMA SESIÓN» del cuadro.
- Validación disponible: `git diff --check` y `npm run build` pasaron. Sin revisión visual manual ni ejecución de pruebas automatizadas en esta edición.

## Banderas en Duelos · 9 de diciembre de 2026

- La bandera de repaso aparece junto al enunciado durante el duelo y junto a la pregunta en la comparación posterior, también en partidas grupales. La marca se determina con el ID de pregunta y el registro local del propio jugador; no modifica la puntuación, el banco ni las respuestas.
- Sin revisión visual manual en esta edición.

## Copiar preguntas de la revisión de Duelos · 9 de diciembre de 2026

- Se añadió una acción de copiar por pregunta en la revisión posterior del duelo, en partidas individuales y grupales. El texto copiado contiene únicamente el enunciado y las alternativas etiquetadas. El icono da confirmación accesible al copiar y no se muestra durante la partida.

## Marcar preguntas durante Duelos · 9 de diciembre de 2026

- La bandera ahora permite marcar o quitar la marca durante el duelo y en cada pregunta de la revisión individual y grupal. Se reutiliza el guardado local y la sincronización existentes de «Preguntas marcadas»; las preguntas sin un ID de biblioteca no muestran la acción.
- En la revisión, la bandera queda junto al icono de copiar, y en la pregunta activa se coloca debajo del enunciado. Se actualizan los nombres accesibles para reflejar la acción actual.
- `git diff --check` y `npm run build` pasaron. Sin revisión manual en navegador ni capturas por tamaño de pantalla.

## Eliminación del banco CRIMED · 9 de diciembre de 2026

- «Organizar biblioteca» ahora permite eliminar CRIMED con confirmación. Se quitan sus preguntas, intentos, tarjetas, marcas y parcelas; se conservan las monedas ya ganadas.
- La opción se sincroniza y evita que la instalación automática vuelva a añadir el banco eliminado. El acceso CRIMED se oculta tras el borrado.
- `git diff --check` y `npm run build` pasaron. Sin revisión visual manual en esta edición.

## Marcas de repaso para preguntas de cualquier origen · 9 de diciembre de 2026

- Las preguntas marcadas que no pertenecen a la biblioteca local se guardan como snapshots sincronizables y aparecen en «Preguntas marcadas» con sus alternativas y, cuando la fuente las devuelve, la respuesta y explicación.
- El banco original de Duelos recibe IDs estables; las marcas de preguntas en partidas individuales y grupales se pueden guardar y quitar. Las marcas externas se consultan desde la lista; los controles de repaso dentro de FSRS siguen reservados a preguntas de la biblioteca.
- `git diff --check` y `npm run build` pasaron. Sin pruebas automatizadas ni revisión visual manual en esta edición.

## Preguntas marcadas de cualquier origen · 9 de diciembre de 2026

- Se guardan snapshots sincronizables para preguntas marcadas que no existen en la biblioteca local; el listado ahora muestra sus enunciados, alternativas y los datos disponibles de la revisión.
- El banco original de Duelos recibe IDs estables, tanto en duelos individuales como grupales. Las preguntas externas se pueden desmarcar desde la lista; el botón de repaso FSRS queda disponible para preguntas de la biblioteca.
- `git diff --check` y `npm run build` pasaron. No se ejecutaron pruebas automatizadas ni se hizo revisión visual en navegador.

## Post-its de Mi biblioteca · 10 de diciembre de 2026

- Anotaciones muestra el texto antes que el caso, con la especialidad al pie y un selector de cinco tonos por nota, guardado localmente por cuenta y navegador. Al abrir la tarjeta se ve la pregunta de origen.
- Conserva las páginas de 30 y la caché privada corta. Las notas largas o con imágenes se abren dentro del papel bajo demanda. No requiere migraciones.

- El post-it de una pregunta de Duelo usa el área de esa pregunta en el catálogo, incluso en partidas mixtas y notas previas. Si no hay datos suficientes, la tarjeta no inventa una especialidad.


## Hemostasia · integración sobre v214

- Integrado el minijuego nivel 1, sus controles y pruebas en la fuente actual del Site. La migración de puntuaciones se ordenó como `0011_hemostasis_scores.sql`, después de las migraciones existentes de v214 (`0009_duel_history_indexes.sql` y `0010_study_notes.sql`). El archivo de publicación debe incluir también la carpeta raíz `drizzle/` para que Sites aplique el esquema antes de subir el Worker.
- El endpoint requiere autenticación; la tabla registra el mejor resultado semanal por nivel y rango. Se mantienen el banco de preguntas y FSRS sin cambios.
- Sigue pendiente la revisión médica del contenido indicado en el documento y reforzar la verificación antitrampas del puntaje antes de usarlo en competición.

## Explicaciones sin texto repetido · 10 de diciembre de 2026

- Estudio, resultados de repaso rápido y ficha de pregunta comparten la presentación del comentario. Se omite el aviso de cotejo sin contenido y no se duplica la etiqueta de IA. Los comentarios auténticos y el texto explicativo se conservan.

### ENAM en un dispositivo nuevo
- Biblioteca carga el catálogo ENAM y su práctica compartida sin esperar la copia privada de la cuenta.
- Los intentos y ajustes siguen su canal de progreso: no vuelven a escribir la biblioteca si sus preguntas y revisiones siguen iguales.
- Si falla el guardado de una biblioteca, se conserva la copia que pudo leerse y se reintenta con pausa, sin bloquear el progreso.

### Descarga del Banco ENAM
- El catálogo cifrado conservó su formato y contenido. Para el navegador actual se entrega comprimido en partes de 512 KiB; si una parte falla, se solicita nuevamente sin repetir las que llegaron.
- Biblioteca muestra el avance y ofrece reintentar si la descarga no termina. El navegador anterior conserva el endpoint JSON.

### Monedas en el banco de errores
- Las rondas de preguntas falladas dan una moneda por primera corrección y una extra cada tres correcciones consecutivas, usando la regla de Duelos. El resultado muestra el bono en su misma tarjeta de recompensas.
- Los intentos sincronizados determinan las recompensas. Reabrir un resultado o repetir una corrección no vuelve a pagarla. La puntuación competitiva y FSRS no cambian.

## Escena temática en sesiones de Biblioteca · 10 de diciembre de 2026

- Las sesiones estándar iniciadas desde Biblioteca muestran en los márgenes el fondo equipado del jardín. Cada acierto agrega un detalle discreto; el resumen conserva la escena hasta aceptar o continuar.
- La barra de avance adopta el motivo del paisaje y un icono permite encender o apagar su música, apagada inicialmente y recordada en este dispositivo. La escena entra con un fundido breve y respeta movimiento reducido.
- La tarjeta de pregunta, la navegación y las sesiones de duelo y repaso rápido no reciben estos elementos. No cambian FSRS, respuestas, progreso, economía ni sincronización.
- Pendiente: la prueba móvil con una cuenta que tenga un fondo comprado y control de música real depende de acceso a sesión autenticada.

### Paisaje durante el riego
- El riego y la maduración iniciados desde Mi progreso → Jardín muestran también el fondo equipado y sus detalles por acierto; el resumen lo conserva hasta aceptar. La música continúa disponible solo en sesiones iniciadas desde Biblioteca.

### Control compacto de orden en Parcelas
- El orden de maduración queda en un icono discreto de filtro con una flecha pequeña que indica la dirección actual.
- El control ocupa la esquina superior derecha de la caja «Mis parcelas», separado de los filtros por banco.

### Fondo de Mi progreso
- Mi progreso reutiliza la capa de la sesión con la escena equipada. Clásico conserva el fondo azul pálido; las demás pantallas no cambian.

### Retiro del minijuego de Hemostasia
- Se retiran el juego, sus accesos desde navegación, inicio y resumen, y su marcador. El enlace anterior vuelve a Mi espacio.
- Se conservan las preguntas, el progreso académico y los datos históricos; no se modifican migraciones.

## Hemostasia como videojuego independiente · 11 de diciembre de 2026

- «Videojuegos» abre una ficha para Hemostasia. El HTML nuevo vive en `public/games/` y solo se monta en un iframe del mismo origen al iniciar la partida; el botón externo regresa a la ficha y el desmontaje libera el documento embebido.
- El documento original conserva su guardado local. Su único cambio es un mensaje al finalizar la partida con id, puntaje calculado por el propio juego, resultado, nivel, rango, paciente, tiempo, volemia, trombosis máxima y errores. El servidor valida el mensaje de entrada y lo guarda por cuenta con clave única por partida; no paga monedas ni altera progresión.
- Pruebas en Chromium de escritorio y móvil emulado cubren la entrada/salida, el ocultamiento del menú, el arrastre de una plaqueta, la inicialización de Web Audio y el ancho adaptable. Las pruebas de interfaz y endpoint cubren origen, ventana emisora, autenticación y deduplicación. Pendiente verificación en teléfono físico y de una partida completa con D1 real. Pendiente revisión médica antes de ampliar contenido. No publicado.

## Método de aprendizaje en sesiones de Biblioteca · 11 de diciembre de 2026

- Las preguntas iniciadas desde Biblioteca usan un solo intento inicial, corrección y explicación inmediatas, y tres controles compactos para registrar confianza retrospectiva. La confianza se mantiene separada del resultado objetivo y de FSRS.
- Tras la última pregunta original, los errores vuelven una vez en una fase separada. Sus alternativas se ocultan tras una superficie accesible e interactiva, y se reordenan de forma estable cuando el tipo de pregunta lo permite. La reevaluación conserva imágenes y explicaciones y no crea intentos, recompensas ni eventos FSRS adicionales.
- El resumen separa precisión inicial, recuperaciones, pendientes y perfil de confianza. El punto de control y la confianza opcional se guardan en el borrador local y en el canal de progreso existente para recuperar la sesión entre dispositivos; no requiere migración.
- El alcance se limita a sesiones iniciadas explícitamente desde Biblioteca. Duelos, simulacros, repaso rápido y banco de errores mantienen sus flujos.
- No se añadieron afirmaciones médicas ni se presenta el método combinado como validado. Pruebas automatizadas: 309/309; compilación correcta. Queda pendiente validación en teléfono físico. No fusionado ni publicado.

## Jardín sin mantenimiento · 11 de diciembre de 2026

- Se retiraron las sesiones de preguntas para regar, las recompensas de cuidado, las recomendaciones de estudio basadas en parcelas y el marchitamiento que altera el crecimiento. Se conservan alertas visuales leves para temas incompletos: gota tras 5 días sin repaso y marchitez visual tras 7.
- Se conservan plantas, especies, ilustraciones, cinco fases, compras, fondos, elecciones de maceta, animaciones, sonidos y monedas ya obtenidas. Los antiguos registros de riego se consultan solo para reconstruir hitos adultos y conservar pagos históricos; ya no crean tareas nuevas. No se requiere migración.
- Las fases acumulativas quedan en 5 % (brote), 25 % (crecimiento), 50 % (capullos) y 80 % (adulta). Aun marchita, la planta conserva su fase adulta, cobertura, monedas y compras. La señal desaparece cuando se vuelve a repasar ese tema; un banco ya completo no muestra la alerta.
- Las alertas no crean sesiones de riego ni recompensas; usan la fecha de los intentos existentes, no requieren migración ni generan actividad fuera de la app. No se restaura el ciclo diario anterior.
- Pruebas específicas del jardín: 18/18; suite completa: 229/244, con 15 fallos en imports/fixtures de ENAM y pruebas de navegador de otras áreas; compilación de producción correcta (con el aviso existente por el paquete principal grande). No fusionado ni publicado.

## Jardín guiado por necesidades de aprendizaje · 11 de diciembre de 2026

- La gota deja de depender de cinco o siete días: refleja repasos FSRS vencidos, retención estimada bajo el objetivo, errores sin resolver o recurrentes, aciertos con duda y errores incorrectos con alta confianza.
- La única fase visual marchita se activa por acumulación de errores prioritarios o por deterioro marcado de retención. El umbral se puede ajustar en Preferencias; es una heurística de interfaz, no un corte validado científicamente. No depende de la inactividad y no revierte fases ni progreso.
- Pulsar la gota o estudiar desde la ficha abre las preguntas prioritarias de esa parcela con el método adaptativo de Biblioteca. Sus respuestas actualizan las mismas tarjetas FSRS y los mismos registros compartidos; el Jardín no crea una cola ni un historial de mantenimiento propios.
- Se conserva el arte, la gota y el filtro de marchitez existentes. Los registros antiguos de riego se leen únicamente para mantener hitos y monedas históricas. No se requiere migración.
- No hay un Museo de Esculturas en esta rama. El cálculo de prioridades queda como módulo común (`learningPriorities.js`) para que el Museo pueda reutilizarlo cuando se implemente.
- `npm run build` correcto; conserva el aviso existente del paquete principal de más de 500 kB. No se ejecutó la suite de pruebas en esta intervención. No fusionado ni publicado.

### Icono de pistas del caso
- El resaltador queda al pie derecho del enunciado, sin texto visible. Solo se renderiza donde la lógica de pistas ya encuentra suficientes hallazgos.
### Guardar y cerrar el estudio
- La tarjeta de estudio permite cerrar la sesión y ver sus recompensas sin seguir respondiendo. Las omisiones cuentan al calcular estrellas, pero no crean intentos, tarjetas FSRS ni errores nuevos.

### Jardín: cambiar de planta y guardar refuerzos parciales
- El aviso al cambiar de planta confirma que se cierra la sesión pausada sin borrar respuestas guardadas. La nueva ronda toma hasta cinco conocimientos que requieren refuerzo.
- Al finalizar o guardar un refuerzo, cada acierto registrado suma una moneda si ese intento no la ganó ya. Las omisiones siguen contando solo para las estrellas.

### Tarjeta de estudio sin «Guardar y cerrar»
- Se retira el botón de cierre anticipado. Pausar sesión, el guardado de respuestas y las recompensas al terminar normalmente se conservan.

### Jardín: rondas nuevas del ENAM por especialidad
- La parcela prioriza hasta cinco preguntas ENAM no respondidas, alterna conceptos y evita la última tanda si hay otras disponibles. Si quedan menos de cinco, completa con los errores más frecuentes de ese mismo ENAM. No repite preguntas acertadas si no constan errores.
- El aviso de cambio de planta, la reevaluación final, el cálculo de monedas y las fases se conservan. Las parcelas de otros bancos solo enlazan un ENAM equivalente, sin mudar ni mezclar preguntas o progreso.

### Ficha compacta del Jardín y continuidad por especialidad
- La ficha muestra las respondidas y oculta el detalle del refuerzo tras la gota. Se retiró la explicación repetitiva; la etapa sigue visible en la planta y disponible para lectores de pantalla.
- Libro y cifra para rondas de 5 o 10, si hay suficientes preguntas. «Continuar» en el resumen de una práctica del Jardín abre otra ronda de la misma especialidad, con nuevas primero y errores frecuentes si faltan.

## Atelier del conocimiento (11 de diciembre de 2026, rama claude/inspiring-thompson-jriqxo, sin publicar)
- Nueva entrada «Atelier del conocimiento» en Mi progreso, junto al jardín. Se carga bajo demanda (chunk propio: JS 22 KB, CSS 14 KB); no modifica el jardín, Biblioteca ni Duelos.
- Identidad propia y aislada en `.at` (paleta Mármol de día #F2EEE7/#D9D2C5/#1E1C19/#8C6A3F, Cormorant Garamond OFL autoalojada, modo oscuro, escenarios Nocturno y Renacentista).
- Vistas: Mi taller (nichos por especialidad, placa con fase, pendientes, % superado y conservación; cinco órdenes), ficha museística (arte + datos académicos, gráfico con ≥ 3 puntos, aviso de que la obra no certifica dominio), ampliación retrato/obra completa, Mi museo (colección adquirida frente a obras terminadas) y Tienda (filtros, cinco fases bajo demanda, compra con oro compartido).
- Movimiento: revelado de 520 ms con opacidad y transformación; polvo como capa reutilizable. Con movimiento reducido se muestra el estado final.
- Ajustes: «Zona horaria de la cuenta».
- Comprobado con datos sintéticos `atelier-demo-*` en móvil 390 px, tableta 768 px y escritorio 1280 px, claro, oscuro y nocturno.
- Atelier, preparación para publicar: renders corregidos (Laocoonte de frente, Sócrates recto, sin puntas en las fases II–III), Sejmet disponible, tienda sin obras incompletas y precio visible en el botón de compra. Comprobado en 390, 820 y 1440 px, oscuro y nocturno.

## Atelier: sección propia y diseño depurado (11 de diciembre de 2026)
- El Atelier deja de estar dentro de Mi progreso: tiene su propia entrada «Atelier» en el menú lateral y en la barra móvil (seis columnas).
- La sala cubre toda el área de contenido, incluida la barra superior, sin márgenes del fondo de la app; sigue el escenario elegido.
- Se retiran el lema y los títulos repetidos: la vista empieza con «Mi taller · Mi museo · Tienda» y cada panel solo con sus controles.
- Tienda sin vista previa de las cinco fases, sin alegorías y sin textos explicativos; el saldo se muestra como moneda y cifra.
- Las esculturas se ven completas dentro del arco (contenidas y fundidas con el fondo del nicho), nunca recortadas por el marco.
- Todas las esculturas de pago cuestan más de 100 monedas; los precios anteriores se conservan en `prior` para los recibos existentes.
- Comprobado en 390 y 1440 px, en la app real (ruta #atelier con identidad simulada) y en el arnés; 0 imágenes fallidas, contraste correcto en los cuatro temas.

## Atelier: marcos, controles y cartela (11 de diciembre de 2026)
- Las fases se volvieron a renderizar con la cámara 1,3× más alejada y la misma base: cada obra cabe bajo el arco del nicho. La imagen 4:5 llena el nicho 4:5 con su propio fondo de estudio, sin degradados de relleno ni deformación.
- Ordenar y filtrar: botón con icono y valor actual que abre una lámina de opciones propia (sin menús nativos), con una flecha adyacente que invierte el orden. En Mi taller, Mi museo (filtro, orden y escenario), la Tienda (colección y estado, orden) y el cambio de escultura de la ficha.
- La acción académica es un icono: cincel y maza para las sesiones dirigidas, un ojo para contemplar.
- Ampliar desde la ficha muestra la fase actual (imágenes `faseN-grande.webp`) y una cartela de museo con autor, época, material, ubicación del original y una breve historia.
- La X de cerrar no tiene fondo; toma el color de la superficie.
- Comprobado en 390, 820 y 1440 px, claro, oscuro, nocturno y renacentista: 263 pruebas, build, 0 imágenes fallidas, 0 errores de consola, contraste correcto.

## Barra inferior móvil de vidrio (11 de diciembre de 2026)
- La barra de accesos rápidos del móvil flota sobre el contenido como un panel de vidrio: translúcida, con desenfoque del fondo, borde luminoso y sombra suave. Igual en todas las pestañas, en claro y oscuro (`src/mobile-glass.css`).
- Respaldo opaco si el navegador no admite desenfoque o si el usuario pide menos transparencia; sin animación con movimiento reducido; contorno de sistema en colores forzados.
- Comprobado a 390 px en Inicio, Atelier y modo oscuro; el desenfoque se verificó sobre un fondo de alto contraste.
- Ajuste: barra más transparente (fondo al 36 % en claro y 40 % en oscuro) y cinco accesos: Inicio, Progreso, Duelos (al centro), Atelier y Más. La Biblioteca sigue disponible en «Más».

## Rediseño visual B · Vidrio (12 de diciembre de 2026)

- Nueva identidad «Clínico sereno»: hueso, verde azulado, tinta y coral; modo nocturno propio, luz ambiental y grano sutil. Source Sans 3 y Source Serif 4 se sirven desde el bundle local.
- Navegación con controles flotantes de vidrio, panel lateral que se oculta por completo y dock inferior centrado. La entrada visual al Atelier mantiene su identidad propia.
- Inicio, Biblioteca, Jardín, Estudio/Revisión, Duelos, Perfil y diálogos se remaquetaron según `docs/rediseno-b-vidrio/capturas`. Tarjetas de pregunta, alternativas y explicaciones usan vidrio denso. El fondo equipado del vivero permanece detrás de sesiones de estudio compatibles; comprobé Patio zen y Claustro en sesiones abiertas desde Biblioteca.
- Se conserva la portada y los logros del perfil; la racha se muestra con su dato actual. No se inventó un nivel, pues no existe ese campo en el perfil actual. Se conservó el estado actual de los controles de sesión; no se añadió el interruptor de errores porque el modelo de sesión no tiene esa opción y este rediseño no cambia la lógica de estudio.
- Las preferencias de movimiento reducido y transparencia reducida tienen alternativas; los estilos del rediseño no alcanzan el Atelier ni el videojuego Hemostasia.
- Comprobado en Chromium con 54 capturas: nueve pantallas, tres tamaños (390, 768 y 1440 px) y dos temas. Resultado: sin desbordamiento horizontal. Galería: `docs/rediseno-b-vidrio/verificacion/README.md`. Pruebas: 292 aprobadas y los mismos 16 fallos preexistentes de v253; build correcto, con aviso existente de bundle principal grande.

### Aviso al salir con progreso pendiente
- Al pausar una sesión compatible o confirmar el cierre de sesión, el diálogo de vidrio permite esperar la confirmación o salir conservando el guardado local. Las secciones ordinarias y el resumen no esperan a la red.
- El aviso se activa por cambios de progreso locales, no por la descarga de la biblioteca. Al cerrar la pestaña, el navegador controla el aviso nativo cuando lo admite.

## Ajustes visuales de Biblioteca, Jardín y Atelier (12 de diciembre de 2026)
- El dock móvil ahora ordena Inicio · Biblioteca · Duelos · Jardín · Atelier; Biblioteca apila icono y rótulo dentro de su pastilla para que quepa sin desplazar Duelos del centro.
- Se restauran las cubiertas propias de los libros y se limita el texto de capítulos y cubiertas al ancho de las tarjetas con saltos de línea seguros.
- La portada del Jardín deja de repetir el nombre del fondo. En la cabecera aparecen plantas reales de la colección; en Inicio, la ilustración propia ocupa más espacio sin tapar el rótulo. La ficha centra la planta completa para mostrar su maceta.
- Tienda, música y sonido ya no usan círculos ni una cápsula común; sus iconos tienen colores propios. Los selectores del Atelier se mantienen dentro del área visible y sus iconos usan el mismo tamaño.
- Verificación local: `npm test` 380/380; `npm run build` correcto. No se publicó ni se comprobó con una cuenta real o teléfono físico.

### Taller: avance y repasos
- Distingue errores disponibles hoy de los programados para más adelante. La primera corrección y los pasos espaciados muestran avance visual; la fase final sigue exigiendo el ciclo completo.
- Cada escultura abre la misma cola que indica su ficha, sin retomar errores ya corregidos antes de su fecha.

- Taller: una ronda solo puede avanzar una fase. Un acierto diferido no cuenta dos veces para el tallado; la fecha de repaso y el ciclo académico no cambian.

- Taller: las copias del mismo intento no cuentan como otro repaso. La ficha distingue las preguntas distintas de las respuestas registradas.

## Repaso individual al terminar un duelo (12 de diciembre de 2026)
- Se quitó la revisión compartida que esperaba que ambos jugadores coincidieran en la misma alternativa. Al terminar, cada participante puede recuperar sus propios errores de forma independiente; no suma puntos ni monedas.
- Los errores y alternativas probadas se guardan por jugador en el registro JSON del duelo. Una respuesta incorrecta queda marcada y permite probar otra; la clave y el comentario se muestran al acertar. La revisión comparativa oculta la clave de los errores propios mientras sigan pendientes.
- Revisión visual en móvil, tableta y escritorio y pruebas automatizadas pendientes.

## Retroalimentación de error y motivos (12 de diciembre de 2026)
- Se quitó el rótulo visual «Respuesta incorrecta» tras seleccionar una alternativa. El anuncio permanece para lectores de pantalla; las discrepancias de clave y otros datos adicionales siguen visibles cuando corresponden.
- Los botones de «Motivo del error» usan superficies Glass y estados seleccionados diferenciados, con respaldo para transparencia y movimiento reducidos.
- La compilación pasó; revisión visual y pruebas automatizadas pendientes.

## Copiar pregunta desde estudio (12 de diciembre de 2026)
- Se añadió junto a la bandera un icono transparente para copiar el enunciado mostrado y sus alternativas, listo para pegarlo en una IA. Incluye confirmación accesible y respaldo de portapapeles.
- Disponible en estudio, repaso rápido y revisión; no aparece en duelos.
- `npm run build` pasó; revisión visual y pruebas automatizadas pendientes.

## Limpieza de etiquetas y barra de estudio centrada (13 de diciembre de 2026)
- En el detalle de opciones, «Alternativa por alternativa» y «Tu elección» dejan de ocupar espacio visual; el encabezado se conserva para lectores de pantalla.
- La pastilla superior de la sesión queda centrada en la pantalla y el texto de progreso alineado al centro, con el control de música equilibrado a un lado.
- El panel de confianza ahora combina reflejo superior, profundidad interior, desenfoque más definido y matices de cada nivel en ambos temas. La barra centrada y las etiquetas simplificadas se incluyen en el mismo cambio.
- `npm run build` correcto; la revisión visual interactiva queda pendiente.


## Vidrio reforzado en la calibración de confianza (13 de diciembre de 2026)
- El panel gana un reflejo interior más claro, un borde luminoso y sombra de profundidad; los botones Dudé, Seguro y Muy seguro reciben capas de vidrio con tintes ámbar, azul y verde.
- Los tonos se adaptan al tema oscuro; se conserva un fondo opaco cuando el dispositivo pide reducir transparencia.
- `npm run build` pasó; la revisión visual interactiva queda pendiente.

## Barra lateral más limpia (13 de diciembre de 2026)
- «Estudiar» se conserva como rótulo accesible para lectores de pantalla, oculto visualmente; «Mi espacio» inicia sin título redundante.
- Se ocultó el indicador visual de desplazamiento del panel lateral, conservando su desplazamiento vertical.
- Se corrigió el icono faltante en el resumen de recompensas, que podía dejar en blanco resultados con más de tres parcelas afectadas.
- `npm run build` pasó tras integrar el `main` actual. Las pruebas enfocadas de resultados y lanzamiento del simulacro pasaron (2/2). La suite completa registró 404 aprobadas y una prueba de archivo detenida con código 137 (`tests/study-render.test.js`, límite de memoria del proceso).

## Acceso y archivo de Simulacros ENAM (13 de diciembre de 2026)
- El botón «Simulacro ENAM» de Mi espacio abre un módulo propio con acciones para iniciar una evaluación nueva y revisar simulacros ENAM guardados. El historial excluye los repasos rápidos y permite reabrir el resultado con su detalle existente.
- Al salir de un resultado de simulacro se regresa al módulo de simulacros. La selección de preguntas, la puntuación y el almacenamiento siguen usando el flujo actual.
- Se corrigió un test de renderizado frágil: una comparación de nodos DOM fallaba tras cambiar los controles de la pregunta y Node intentaba volcar una rama con imágenes base64, agotando el límite de memoria. Ahora verifica estructura sin imprimir el DOM.
- `npm test`: 407/407. `npm run build`: correcto; persiste el aviso existente del paquete principal mayor de 500 kB. Sin migraciones ni cambios de datos.
- Pruebas de integración cubren navegación, inicio, retorno y reapertura del historial. No se hizo captura visual en dispositivo ni se publicó.

## Simulacro ENAM centrado en pantalla (13 de diciembre de 2026)
- Durante el simulacro, la pregunta ocupa un carril centrado respecto al viewport completo y puede usar el ancho disponible sin quedar desplazada por el espacio reservado al menú. El encabezado flotante y la navegación general no cambian.
- El estilo se activa únicamente para sesiones ENAM en modo simulacro; el repaso rápido y las demás sesiones conservan su composición.

## 2026-12-14 · Vidrio en Duelos, Perfil y Simulacros (rama claude/vidrio-duelos-perfil, sobre design/vidrio-v299)
- Nueva capa `src/vidrio-secciones.css` (importada tras `interface.css`); solo presentación.
- Global: el contenido principal ya no muestra un marco verde al recibir el foco programático al navegar; el foco por teclado de los controles se mantiene.
- Amigos y Duelos: paneles de vidrio, iconos en mosaico, botones en pastilla, avisos de vidrio, «Últimos duelos» como sección con separador.
- Perfil: métricas en tres mosaicos, accesos (Ajustes, Sincronización, Amigos, Marcadas) como lista de vidrio alineada, gráfico semanal sin cápsulas grises vacías y con estado «Sin respuestas esta semana.» (único cambio de JSX, en `MyProfile.jsx`).
- Privacidad: casillas convertidas en interruptores; «Guardar cambios» en pastilla con estado desactivado legible.
- Editar perfil, Tienda y Logros: selectores y filtros en pastillas segmentadas, tarjetas de recompensa de vidrio, precios de insignias en pastilla dorada, buscador de logros con un solo borde.
- Simulacro ENAM: acciones como mosaicos grandes (iniciar en verde profundo, historial en vidrio con contador).
- Sesión rápida/simulacro: la barra «Pausar y salir» y el reloj bajan bajo las herramientas flotantes (antes se superponían en móvil) y pasan a pastillas de vidrio.
- Comprobado: 390, 768 y 1440 px; claro y oscuro; sin desbordes horizontales; `npm run build` correcto; pruebas iguales a la v299 (26 fallos previos por archivos privados de ENAM/servidor; `duel-notifications-app` es intermitente bajo presión de memoria y pasa aislada).

## Fuentes del rediseño de vidrio

- Corregidos los nombres de Source Sans 3 Variable y Source Serif 4 Variable para usar las fuentes incluidas.

## Alternativas del duelo en móvil

- Se reserva espacio para tachar la alternativa y se elimina el fondo del icono, conservando su área táctil.

## 14 de diciembre de 2026 · Revisión de interfaz sobre v325

- El Vivero, la música y el sonido se integran en la escena sin placa. Se redistribuyeron el encabezado, las parcelas y los filtros. El selector de plantas abre como diálogo y devuelve el foco al botón que lo abrió.
- Se estabilizaron las cinco posiciones del dock, la navegación por teclado, los pies de los libros y la etiqueta del banco. Se recuperó la salida visible de Estudio y se aclaró el límite de 50 preguntas.
- Se aislaron los estilos de la sala de Duelos de los de juego y reintento, incluido el ajuste previo para tachar. Se reorganizaron las acciones de simulacros, sus resultados, el perfil y los selectores del Atelier.
- El anillo de sesión pausada usa la cola de esa sesión. El gráfico semanal respeta los días sin respuestas. Ambos cambios se limitan a la representación de datos existentes.
- La revisión de los 42 hallazgos, sus evidencias y las comprobaciones pendientes figura al final de VISUAL_AUDIT.md. No hay cambios en bancos, claves, reglas académicas o competitivas, persistencia, sincronización, economía, dependencias ni recursos gráficos.

| Comprobación local | v325 | Rama de revisión |
| --- | --- | --- |
| npm test | 407 de 407 | 412 de 412, incluidas cinco pruebas nuevas |
| npm run build | Correcto, 5,42 s | Correcto, 5,59 s |
| CSS principal comprimido con gzip | 94,44 kB | 96,78 kB |
| JavaScript principal comprimido con gzip | 364,23 kB | 364,86 kB |
| Caché sin conexión | 86 archivos | 86 archivos |

Los tiempos corresponden a ejecuciones individuales. Se mantiene el aviso previo de Vite sobre paquetes de más de 500 kB. Queda pendiente la verificación visual en navegador. Rama local sin despliegue.

## 14 de diciembre de 2026 · Vidrio y jardín sobre v326

- Separé ilustración, especialidad y fase en las parcelas y reservé espacio para la planta en el selector y el Vivero. Las escenas conservan sus motivos y su línea de suelo.
- En el jardín del perfil, tocar una planta muestra solo la especialidad encima de ella. Otro toque, Escape o tocar el terreno despeja la selección. El contador queda estable. La especie y la fase siguen disponibles para lectores de pantalla.
- Biblioteca ajusta la altura de las portadas al contenido y reserva un área para el avance y el lápiz. Los títulos aceptan varias líneas. Eliminé la tinta oscura forzada en los botones de estudio.
- Unifiqué el relieve, los contornos, el foco y los estados de los controles en Biblioteca, Jardín, Vivero, Perfil, Amigos y los menús de Duelos. Los paneles concentran el desenfoque. Las plantas y los iconos de sonido y tienda quedan sin placa.
- Sin cambios en datos, catálogo, ilustraciones, reglas de juego o estudio. Trabajo local pendiente de validación visual.

## 14 de diciembre de 2026 · Ajuste de alternativas en Pase de visita

- Fijé la cuadrícula de cada alternativa para reservar columnas al selector, la letra y el texto, y para mantener el ancho del texto flexible en pantallas estrechas.
- El análisis de alternativas, navegación y comportamiento clínico permanecen sin cambios.

## 14 de diciembre de 2026 · Inicio con simulacro y resultados por especialidad

- Añadí al Inicio una tarjeta principal de entrada a Simulacro ENAM y un gráfico Glass global por especialidad, con porcentaje y cantidad de preguntas.
- El gráfico usa el primer intento fechado de cada pregunta clasificada y omite la repetición anticipada del Atelier. Los cálculos se memorizan hasta que cambian preguntas o intentos.
- Extendí el tratamiento Glass común a los controles de contenido y a las alternativas sin respuesta, conservando los colores de estados correctos e incorrectos y las acciones iconográficas transparentes.
## 14 de diciembre de 2026 · Análisis del Inicio

- El gráfico global permite ordenar las especialidades por respuestas, fallos iniciales, precisión inicial y fallos con alta confianza. Cada valor conserva visible su muestra.
- El espacio amplio de la tarjeta de racha ahora muestra actividad real por día durante los últimos siete días, usando la zona horaria de la cuenta. La tarjeta se compone en dos columnas y se adapta a móvil.
- Las barras semanales incluyen cantidades y nombres de día; son datos de actividad, no un indicador decorativo.

## 14 de diciembre de 2026 · Repaso rápido de asociaciones

- «Repaso rápido» en Inicio ahora abre una herramienta de tablas de palabras clave y asociaciones, con filtro por capítulo, respuestas ocultables y orden barajado. En el modo de recuerdo se revela cada respuesta y el usuario se autoevalúa con Dudé, Seguro o Muy seguro; no se calcula si acertó ni se modifica el historial, FSRS o las recompensas.
- El contenido se limita al índice editorial actual de objetivos presentes en al menos tres exámenes oficiales ENAM. Si existe una discrepancia revisada, se muestran por separado la clave del banco, la respuesta adjudicada y las fuentes. Las tarjetas sin cita clínica vinculada se identifican como basadas en la clave del banco.
- El ejemplo de dos dosis de hierro no se incorporó: carece de unidades, edad, indicación y fuente suficiente para validar la asociación. No se hicieron cambios al banco ni a las claves.

## 2026-12-15 · Órbita 3D limitada en el visor ampliado de Mi museo (integrada sobre v334)
- La órbita se añade solo al visor ampliado desde Mi museo. Conservé el encuadre con límite de ancho del selector de obras que ya tenía v334; el taller, las fichas, la tienda y el diseño del museo siguen con la versión publicada.
- La obra abre de frente con la imagen original; el arrastre táctil, de ratón y las flechas del teclado giran la escena hasta 10° en total. El ángulo se conserva al soltar y cambiar encuadre, y se reinicia al cerrar y volver a abrir.
- Las escenas y la tabla de color se cargan al abrir el visor, excluidas de la caché inicial. Sin WebGL2, fallo de carga o falta de modelo, se conserva la imagen estática.
- Recursos y herramientas proceden de `claude/atelier-orbita` (36aa5b4). La lista contiene 13 esculturas con modelos de órbita. No se cambiaron datos, catálogo de ventas, monedas, jardín, biblioteca, FSRS ni duelos.

## 2026-12-15 · Auditoría integral, correcciones de presentación (rama claude/auditoria-integral)
- Nueva capa `src/auditoria.css`, importada al final; cada bloque está comentado y se puede revertir por separado.
- Pase de visita legible en móvil y escritorio; jardín visible en Inicio (gota solo si hay riego pendiente); `scroll-padding` para la barra y el dock flotantes; Atelier con el mismo dock de vidrio; selector de vidrio en Mi biblioteca; pestañas de Logros adaptables; contraste corregido en Amigos, Jardín, botones coral, antetítulos y avatar del duelo.
- Comprobado: 390, 768 y 1440 px; claro y nocturno; 407/407 pruebas; build correcto.

## 2026-12-15 · Propuestas de la auditoría (rama claude/auditoria-integral)
- «Lo que creías saber» en Errores → Hoy; mapa de calibración plegable en Mi progreso; sesión intercalada en Inicio → Otras formas de estudiar; diferenciales antes de las opciones en el Pase de visita; menú «Errores» con Revancha clínica; marcadas dentro de Mi biblioteca; carga diferida de Perfil y Amigos/Duelos.
- Estilos nuevos en `src/aprendizaje.css`, importado al final.
- Comprobado: 390 y 1440 px, claro y nocturno; 418/418 pruebas; build correcto; Perfil y Duelos idénticos píxel a píxel tras la carga diferida.

## 2026-12-15 · Revisión académica de la auditoría sobre v335
- Se conserva la prioridad de errores seguros en las colas pendientes, sin adelantar repasos que FSRS aún no da por vencidos. La reevaluación de Mi biblioteca ahora prioriza también el formato histórico numérico (≥80 %) cuando no hay confianza retrospectiva categórica.
- La interpretación de calibración mantiene 80 % («Muy seguro»), 70 % («Dudé») y tres respuestas por nivel. Solo muestra porcentajes desde tres respuestas y reserva «Confianza ajustada» hasta tener tres observaciones en los tres niveles. Se aclara que son señales orientativas, no diagnósticos.
- La sesión intercalada identifica el último intento por fecha, aunque los intentos lleguen desordenados tras la sincronización. Mantiene el orden de prioridad dentro del capítulo y no incluye CRIMED.
- El caso de avisos de duelo se actualizó para iniciar «Solo marcar claves» desde «Otras formas de estudiar», que es el flujo vigente; ya no intenta abrir un diálogo desde la pantalla independiente de Repaso rápido.
- Comprobación local: `npm ci`, 436/436 pruebas y build de producción correcto. No se modificaron el programador FSRS, las calificaciones registradas, la sincronización de intentos ni la economía.
