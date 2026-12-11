# Historial de diseño

## 9 de diciembre de 2026 — Plantas de especialidad

- 13 plantas nuevas que no se compran: cada una se gana al acertar 30 preguntas distintas de una especialidad y llega con un logro de perfil («Especialidades», nivel Plata). Medicina interna: árbol de la quina; Infectología: hongo de Fleming; Cardiología: dedalera (digital); Neumología: pulmonaria; Neurología: mimosa sensitiva; Hematología: drago; Pediatría: manzanilla; Nefrología: cola de caballo; Gastroenterología: hepática; Endocrinología: planta de la insulina; Dermatología: caléndula; Ginecología y obstetricia: peonía; Psiquiatría: hierba de San Juan.
- Cada una con anatomía, maceta con guiño a su especialidad, cinco fases (semilla, brote, desarrollo, capullos, madurez) y ambiente propio: esporas, resina que gotea, gotas de agua, chispas, pétalos que caen.
- Vivero: filtro «Logros»; las bloqueadas se ven en sepia con la especialidad y una barra «n/30 aciertos»; las ganadas dicen «Ganada». Una parcela de la especialidad luce su planta automáticamente si el estudiante no eligió otra.
- Perfil: la medalla del logro es la propia planta y la recompensa dice «<planta> para tu jardín».
- Capturas: `docs/botanical-redesign/especialidades/`.
- Animación propia por especie, además del viento y el ambiente: esporas que salen de las láminas (hongo), campanas que oscilan y ECG que se traza en la maceta (dedalera), flores que viran de rosa a azul (pulmonaria), foliolos que se pliegan como al tacto (mimosa), vetas de lava que laten (drago), lígulas que respiran y curva de crecimiento trazada (manzanilla), ondas donde caen las gotas (cola de caballo), tépalos que se abren y cierran (hepática), flores crepé que aletean y celdas de miel que brillan (insulina), capítulos que siguen al sol (caléndula), copas y capullos que se abren (peonía), florecillas por turnos y tira de corteza que cuelga (quina), estambres que laten y sol que brilla (hierba de San Juan). Solo en la planta en foco; 60 fps por planta; nada con movimiento reducido. GIF: `docs/botanical-redesign/especialidades/animaciones.gif`.

## 9 de diciembre de 2026 — Viento en el jardín

- Ráfagas de viento cada 5–10 s que cruzan las plantas visibles de izquierda a derecha. La copa se dobla a favor del viento con un desplazamiento que es nulo en el sustrato y crece con la altura: tronco bajo y maceta quietos, sin inclinar la planta.
- Las hojas aletean con un rebote amortiguado, más en lo alto de la copa; los sauces barren sus cortinas.
- Árboles y arbustos sueltan hojas de su propia especie que caen volteando y se posan en el sustrato o la repisa.
- Cada ráfaga mueve como mucho cinco plantas (siempre la del detalle). 59–60 fps en Chromium sin interfaz durante la ráfaga. Sin ráfagas con movimiento reducido.

## 9 de diciembre de 2026 — Rediseño botánico

- Motor SVG procedimental nuevo para las 23 especies del vivero y del jardín (`src/components/botanical/`), con troncos de grosor variable, ramificación natural, hojas paramétricas, flores con anatomía propia y macetas con material y perspectiva.
- Fases anatómicas por especie: semilla, brote, crecimiento, capullos y adulto. Las reglas de maduración y los identificadores no cambian.
- Animación orgánica local (hojas, ramillas, pétalos, partículas y brillos) solo en la planta enfocada o en detalle; la planta y la maceta no se inclinan. Sin animación con movimiento reducido.
- La sed se indica solo con la gota; la planta no cambia de dibujo.
- Ficha de detalle con la ilustración ampliada y acciones a todo el ancho en móvil.
- Comparativas en `docs/botanical-redesign/`. Pendiente de aprobación antes de publicar.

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

### Segunda intervención botánica

- Agujas en mechones para el bonsái lunar, alas y cresta para el fénix, diferencias de silueta para ceibo y sauce y mayor presencia en el crecimiento vegetativo de la lavanda.
- Cabecera del jardín con especies del motor botánico. El vivero monta sus plantas al abrirse y las retira del DOM al cerrarse.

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

## Atelier: El pensador (Rodin) y Medusa (Bernini)

- Dos obras nuevas a partir de escaneos de Scan the World: El pensador del Museo Rodin (Grandes obras, 160 de oro, con retrato) y el busto de Medusa de Bernini de los Museos Capitolinos (Mitología griega, 150 de oro).
- Cinco fases con el encuadre de arco (ninguna toca el borde), vista ampliada y cartela histórica.
- Las pruebas que usaban El pensador como obra «sin recursos» pasan a usar El pensador (Zikaras), que sigue sin escaneo y oculto en la tienda.
- Comprobado: 263 pruebas, build, 33 imágenes sin fallos ni errores de consola, contraste en los cuatro estilos de sala, tienda en móvil y escritorio.
- Sin verificar: licencias de los dos escaneos y la app publicada con una cuenta real.

## Apariencia de vidrio en toda la app

- `src/glass.css`, importado al final de `src/main.jsx`. Añade un fondo de luz ambiental fijo (azul, menta, lavanda y un toque cálido) y convierte en vidrio translúcido la barra lateral, la barra superior (ahora fija al desplazarse), las tarjetas, los paneles, los botones de práctica, las opciones de estudio, los campos y los diálogos.
- Claro y oscuro con valores propios en `light-dark()`, que el plugin de paleta oscura respeta.
- Los diálogos usan un vidrio casi opaco: su fondo ya está desenfocado y actúa como raíz del desenfoque, así que un cuadro más transparente dejaba ver el contenido de detrás.
- El Atelier conserva su sala; el jardín, los duelos y el héroe de «Tu próxima sesión» conservan su arte interior.
- Respaldo opaco sin `backdrop-filter`, con transparencia reducida y con colores forzados.
- Comprobado: 263 pruebas, build, inicio, biblioteca, banco de errores, ajustes, duelos, progreso, Atelier, diálogo de sesión y una pregunta, en móvil y escritorio, claro y oscuro.
- Sin verificar: rendimiento del desenfoque en un teléfono real y lectores de pantalla.
