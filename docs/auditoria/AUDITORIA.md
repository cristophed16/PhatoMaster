# Auditoría integral de PathoMaster

Rama `claude/auditoria-integral`, a partir de `sites-v324` (e5e2d7b). Fecha: 15 de diciembre de 2026.

## 1. Método

- **App en ejecución.** Servidor de desarrollo de Vite y navegador Chromium automatizado (Playwright).
- **Datos aislados e identificados.** Cuentas de prueba `aud-*` con almacenamiento local vacío. Las llamadas a `/api/*` responden vacías: no hay servidor, ENAM, CRIMED ni amigos reales.
- **Tamaños y modos.** 390 × 844 (móvil), 768 × 1024 (tableta) y 1440 × 900 (escritorio), en claro y nocturno.
- **Recorridos:**
  - 22 rutas con capturas, errores de consola, desbordes horizontales, controles sin nombre accesible, zonas táctiles pequeñas e imágenes rotas;
  - medición de contraste de todo el texto visible, comparando píxeles de la captura con el color del texto;
  - pulsación de cada control de cada pantalla, salvo los destructivos;
  - sesiones de estudio completas, banco de errores, recarga y persistencia, Pase de visita, Repaso rápido, Revancha, Videojuegos y Atelier;
  - teclado: Escape, retorno del foco y menú lateral.
- **Leyenda de la columna «Prueba»:**
  - **App:** reproducido y verificado en la app en ejecución.
  - **Código:** solo examinado en el código.
  - **No verificado:** requiere servidor, cuenta real o dispositivo físico.

## 2. Registro de hallazgos

| # | Módulo | Problema | Evidencia | Gravedad | Solución | Estado | Prueba |
|---|---|---|---|---|---|---|---|
| 1 | Pase de visita | Las alternativas se mostraban con una letra por línea en móvil y en escritorio; el módulo quedaba inutilizable. | El `radio` heredaba `width:100%` de una regla global con la misma especificidad, y el texto quedaba con 0 px de ancho. | Crítica | Selector más específico para el radio y `flex:1` para el texto. | Corregido (c442675) | App |
| 2 | Inicio | La ventana del jardín siempre decía «Tus plantas aparecerán aquí al añadir un libro», aunque el jardín tuviera plantas. | En Inicio no se calculaba el estado del vivero (`gardenWalletVisible` no incluía `home`). | Alta | Calcularlo también en Inicio. | Corregido (c442675) | App |
| 3 | Inicio | Una vez visible el jardín, el rótulo blanco no se leía sobre la escena clara y la gota «●» no significaba nada. | Captura 390 px. | Media | Rótulo en pastilla de vidrio oscuro. La gota aparece solo si una planta pide riego, con texto para lectores de pantalla. | Corregido (c442675, ajustado en la tanda 3) | App |
| 4 | Estudio | Al fallar, la vista se desplazaba y la barra flotante tapaba la alternativa marcada en rojo. | `scrollIntoView` sin margen para la barra fija. | Alta | `scroll-padding` en el documento. | Corregido (c442675) | App |
| 5 | Estudio | «Reevaluación de errores · n/N» aparecía dos veces. | Píldora superior y aviso `role=status`. | Baja | El aviso queda solo para lectores de pantalla. | Corregido (c442675) | App |
| 6 | Amigos | Sin conexión mostraba «Cargando tu círculo de estudio» para siempre. | Estado `null` sin distinguir el error. | Media | Mensaje de error y botón Reintentar. | Corregido (c442675) | App |
| 7 | Amigos | El título de la cabecera azul tenía un contraste de ≈1,2:1. | El vidrio aplicaba tinta oscura sobre fondo azul marino. | Alta | Título y antetítulo claros. | Corregido (c442675) | App |
| 8 | Atelier | La barra inferior conservaba el estilo antiguo, con texto bajo cada icono, distinto del resto de la app. | Capturas móvil, claro y nocturno. | Media | El mismo dock de vidrio; la identidad del Atelier no cambia. | Corregido (c442675) | App |
| 9 | Jardín | En móvil y modo claro, el título tenía un contraste de 1,7:1 y los contadores eran invisibles. | Franja oscura de la versión anterior bajo la tinta del vidrio. | Alta | Se quita la franja en vidrio y los contadores pasan a tinta. | Corregido (c442675) | App |
| 10 | Global | Los botones principales coral llevaban texto blanco, con 3,2:1. | `button.primary`. | Media | Tinta oscura, como el botón principal de Inicio (≈5:1). | Corregido (c442675) | App |
| 11 | Global | Los antetítulos `.eyebrow` de 12 px daban 3,6:1. | Medición de contraste. | Baja | Gris secundario del sistema. | Corregido (c442675) | App |
| 12 | Duelos | En nocturno, las iniciales del avatar daban 1,8:1. | Medición de contraste. | Baja | Tinta oscura fijada en una variable, para que la paleta nocturna automática no la aclare. | Corregido (c442675) | App |
| 13 | Ciencia | El título decía «La ciencia detrás de Phato Master». | Texto. | Baja | «PathoMaster». | Corregido (c442675) | App |
| 14 | Navegación | El acceso «Más» del dock móvil recibe el foco pero es invisible. | `pm-sr-only` sin estilo de foco. | Baja | Se ve al recibir el foco con el teclado. | Corregido (c442675) | Código y CSS |
| 15 | Mi biblioteca | Pestañas subrayadas antiguas, con zonas táctiles de 15 × 41 px en móvil. | Barrido de zonas táctiles. | Media | Selector de vidrio de ≥44 px. | Corregido (865660a) | App |
| 16 | Logros | En 390 px, «Pendientes 115» salía del selector y de la pantalla. | Medición: borde derecho en 404 px con una pantalla de 390 px. Lo causaba mi tanda anterior (`vidrio-secciones.css`). | Media | Las pestañas pueden encogerse. | Corregido (865660a) | App |
| 17 | Perfil | «1 días de racha». | Captura tras la primera sesión. | Baja | Singular y plural. | Corregido (865660a) | App |
| 18 | Inicio | La tarjeta Racha ocupa una fila entera en móvil con un solo número; queda mucho espacio vacío. | Captura 390 px. | Baja | Agrupar Racha y Errores en una fila de dos (propuesta de composición). | Propuesta | App |
| 19 | Estudio | Tras fallar se repite la clave: alternativa en verde y además «La respuesta correcta es C: …» en un recuadro rojo. Cada alternativa repite «Nota de estudio». | Captura. | Baja | Dejar la frase solo para lectores de pantalla, quitar la etiqueta repetida y abrir las alternativas bajo demanda, como pediste para Revisión de respuestas. | Propuesta: requiere decidir el texto con EDITH | App |
| 20 | Pase de visita | Mantiene los botones de texto «Volver al inicio» y «Volver a los casos», que pediste sustituir por iconos flotantes. | Captura. | Baja | Volver con el botón flotante. | Pendiente | App |
| 21 | Ajustes | «Sincronizar ahora» no muestra un resultado nuevo si el estado no cambia. | Prueba de botones. | Baja | Indicar la hora de la última sincronización. | Propuesta: la sincronización es de EDITH | App y código |
| 22 | Amigos | La cabecera es un bloque azul marino saturado, ajeno al lenguaje de vidrio. | Captura. | Baja | Cabecera de vidrio con escena propia de comunidad. | Propuesta de diseño | App |
| 23 | Rendimiento | El JavaScript inicial pesa 1,13 MB (363 KB comprimido) y el CSS 513 KB (96 KB comprimido). Duelos, Duelos grupales, Perfil y Amigos van en el paquete principal. | `npm run build`. | Media | Carga diferida de esos módulos y consolidación de capas CSS superpuestas (styles, product-v2, appearance, glass, vidrio-secciones, auditoría). | Propuesta | Código |
| 24 | Banco IFOM | No existe en el repositorio. | `grep` sin resultados. | — | Definirlo antes de evaluarlo. | Sin evaluar | Código |

Botones probados uno a uno: 106. Ninguno lanzó errores. Los que no cambian nada visible son pestañas ya seleccionadas o acciones de red sin servidor (Reintentar, Actualizar duelos), que en la app real dependen de la respuesta.

## 3. Evaluación por módulo

- **Inicio.** «Hoy toca» y «Sesión de hoy» dan un propósito claro, y empezar cuesta un toque. Problemas:
  - **Rutas que se superponen:** «Practicar» ofrece cinco caminos (Biblioteca, Solo claves, Repaso rápido, Pase de visita, Revancha), y el diálogo vuelve a pedir un modo.
  - **Recomendación:** que Inicio decida por defecto y deje las variantes en un segundo nivel.
- **Biblioteca y Mi biblioteca.** Libros con avance, buscador e índice: correctos.
  - Mi biblioteca reúne Marcadas, Anotaciones y Colecciones. Se solapa con **Preguntas marcadas** (ruta propia en el menú) y con el panel **Mis notas** del estudio.
  - Propuesta: una sola puerta, Mi biblioteca, y retirar «Preguntas marcadas» del menú dejando el acceso directo.
- **Estudio guiado.** Es el núcleo pedagógico y está bien resuelto:
  - recuperación escrita antes de ver alternativas, con razonamiento;
  - confianza previa o retrospectiva;
  - motivo del error;
  - tachado de alternativas;
  - análisis por alternativa;
  - reevaluación inmediata que no reemplaza el repaso espaciado.
  - Problema de presentación: demasiados textos al corregir (hallazgo 19).
- **Banco de errores.** Las pestañas Hoy, Historial, Confusiones y Duelos se entienden. Bien el aviso «acertarlas ahora no reemplaza el repaso de otro día». Pero Revancha, Reevaluación, Banco de errores y Confusiones son cuatro nombres para variantes de «aprender del error»; conviene presentarlos como un solo espacio, «Errores», con modos.
- **Pase de visita.** Es el mejor módulo de razonamiento clínico: decisiones secuenciales y análisis al final. Estaba roto en presentación (hallazgo 1, ya corregido).
- **Repaso rápido y Solo claves.** Útiles para el volumen, pero no piden recuperación libre. Ya se presentan como variantes del mismo diálogo.
- **Simulacro ENAM.** Correcto en vacío. El historial y la sesión con banco real no se verificaron (no hay servidor).
- **Jardín.** Funciona como mapa de repaso (riego = pendientes, marchitez = señal con motivos, entre ellos los errores con alta confianza). Identidad respetada.
- **Atelier.** Es el espacio de errores superados. Identidad respetada; solo se igualó el dock.
- **Duelos y Duelos grupales.** Solo se examinaron con el código y los estados vacíos o de error. Hace falta probarlos con dos cuentas reales.
- **Amigos.** Los estados vacíos y de error ya son claros. No se pudo probar con amigos reales.
- **Perfil, Tienda, Logros y Monedas.**
  - Hay una sola moneda con tres destinos cosméticos (vivero, Atelier y tienda de perfil): coherente.
  - 116 logros es una cifra grande frente al estudio diario. Conviene destacar en Inicio solo el siguiente logro alcanzable.
- **Notas personales.** Editor y lista funcionan dentro de Mi biblioteca y del estudio. Solapamiento indicado arriba.
- **Videojuegos (Hemostasia).** Identidad propia y nivel diario. Valor pedagógico bueno para la cascada de coagulación; está aislado del resto (no alimenta el banco de errores).
- **Repetición espaciada (FSRS).** ts-fsrs 6.0.1 con pesos por defecto y retención configurable. No se tocó.
- **CRIMED.** Solo para el propietario; sin invitación muestra el aviso correcto.

## 4. Psicología del aprendizaje

**Lo que ya existe y se conserva:**
- recuperación activa escrita;
- FSRS;
- confianza previa y retrospectiva;
- errores con alta confianza como motivo de marchitez;
- motivo del error;
- confusiones recurrentes;
- reevaluación inmediata separada del repaso diferido;
- casos clínicos secuenciales;
- transferencia clínica (`clinical-transfer.js`).

**Lo que falta o está poco visible:**
1. **Calibración visible.** Los datos de confianza se guardan, pero el estudiante no ve su curva confianza → acierto. Es la herramienta más directa de metacognición.
2. **Errores con certeza como prioridad explícita.** Hoy solo marchitan una planta. Deberían encabezar «Errores» con su propio nombre (por ejemplo, «Lo que creías saber») y entrar primero en la reevaluación.
3. **Intercalado.** Las sesiones se arman por capítulo. Falta un modo que mezcle capítulos ya iniciados, sobre todo los que forman pares de confusión.
4. **Transferencia.** La Revancha ofrece un caso nuevo del mismo concepto. Conviene programarla también a días de distancia, no solo al momento.
5. **Carga extrínseca.** El exceso de textos de estado en la corrección y la cantidad de rutas de entrada compiten con la tarea.

## 5. Motivación

- **Lo que funciona:**
  - el jardín y el Atelier premian la retención y la superación del error, no el tiempo de uso;
  - no hay castigo por ausencia;
  - el tiempo no deteriora nada.
- **Riesgos:**
  - 116 logros y tres tiendas pueden desviar la atención hacia lo cosmético;
  - la racha en días es una métrica de presencia, no de aprendizaje.
- **Propuesta:** mostrar junto a la racha «conceptos recuperados esta semana», es decir, errores que pasaron a superados.

## 6. Funcionalidades propuestas

Aprobadas por el usuario el 2026-12-15 («sube los 6»): mapa de calibración, «Lo que creías saber», sesión intercalada, diferencial antes de alternativas, simplificación y carga diferida. Ver la sección 10. «Fragilidad» y «Hemostasia conectada» siguen pendientes.

| Propuesta | Utilidad pedagógica | Viabilidad y coste | Valor diferencial |
|---|---|---|---|
| **Mapa de calibración** en Mi progreso: confianza declarada frente a acierto real, por especialidad. | Metacognición; detecta el exceso de confianza. | Alta: los datos ya existen. Coste bajo (1 vista). La lógica la valida EDITH. | Pocas plataformas lo muestran. |
| **«Lo que creías saber»**: errores con confianza ≥ 80 % como primera fila del banco de errores y de la reevaluación. | Corrige conocimientos falsos, que son los más peligrosos clínicamente. | Alta: filtro sobre los intentos. Coste bajo. Cambia el orden de la cola, así que lo decide EDITH. | Alto. |
| **Sesión intercalada** de capítulos iniciados y pares de confusión. | Discriminación entre conceptos parecidos. | Media: un modo nuevo en la cola. Coste medio. Es lógica de estudio (EDITH). | Medio. |
| **Diferencial antes de alternativas** en el Pase de visita: escribir 2 o 3 diagnósticos antes de ver opciones. | Razonamiento clínico real. | Media: reutiliza el campo de razonamiento. Coste medio. | Alto. |
| **Fragilidad**: un concepto acertado con duda o solo una vez se marca como «frágil» y vuelve como caso nuevo a los 3 a 7 días. | Detecta dominio aparente. | Media: requiere una regla nueva (EDITH). | Alto. |
| **Hemostasia conectada**: los errores del juego entran al banco como conceptos. | Transferencia del juego al estudio. | Media. | Medio. |

**Para simplificar** (cambios estructurales, esperan tu aprobación):
1. Unificar «Errores» (Banco, Revancha, Reevaluación, Confusiones) en un solo espacio con modos.
2. Quitar «Preguntas marcadas» del menú y dejarlas dentro de Mi biblioteca.
3. Reducir «Practicar» de Inicio a la acción recomendada más un «Otras formas de estudiar».

## 7. Rendimiento y calidad técnica

- **Carga.**
  - El JavaScript inicial pesa 363 KB comprimido; Atelier, StudyScene, PDF y DOCX ya se cargan bajo demanda.
  - Siguiente paso de bajo riesgo: cargar con `React.lazy` Duelos (50 KB de fuente), Duelos grupales, Perfil y Amigos. Requiere ajustar las pruebas que renderizan la app de forma síncrona, así que lo propongo en lugar de aplicarlo directamente.
- **CSS.** 513 KB sin comprimir, con capas superpuestas (styles → product-v2 → appearance → glass → vidrio-secciones → auditoría) y reglas con `!important`. La consolidación reduciría peso y conflictos como el del hallazgo 1.
- **Sincronización (solo código).**
  - Hay estados claros: sin conexión, servidor sin espacio y biblioteca pendiente.
  - Se guarda primero en local y se reintenta en `online` y `visibilitychange`.
  - No se probó entre dos dispositivos.
- **Accesibilidad.**
  - Sin controles sin nombre; Escape y retorno del foco correctos en el diálogo de sesión y en el menú.
  - Contraste corregido en los puntos señalados.
  - Hay que medirlo de nuevo con lector de pantalla real y teléfono físico.
- **Persistencia.** El banco de errores y la sesión pausada se conservan tras recargar (probado en la app).

## 8. No verificado

- Duelos, Duelos grupales, Amigos, Simulacro ENAM, CRIMED y la sincronización con servidor y cuentas reales.
- Rendimiento del desenfoque en teléfonos de gama baja.
- Lectores de pantalla reales.
- Banco IFOM: no existe en el código.

## 9. Cambios de esta rama

- `c442675`, Auditoría 1: hallazgos 1 a 14. Archivos: `src/auditoria.css` (nuevo), `src/main.jsx`, `src/App.jsx` (una condición), `StudyHome.jsx`, `Friends.jsx`, `Evidence.jsx`, `ward-round.css`.
- `865660a`, Auditoría 2: hallazgos 15 a 17. Archivos: `src/auditoria.css`, `MyProfile.jsx`.
- Auditoría 3: ventana del jardín en tableta y escritorio, y este informe.

En todas las tandas pasan las 407 pruebas y el build de producción funciona. No se cambian datos, FSRS, sincronización, reglas de duelo ni economía.

## 10. Propuestas implementadas (2026-12-15)

Cada propuesta es un commit independiente en `claude/auditoria-integral`, así que se puede revertir por separado.

| # | Commit | Qué hace | Probado en la app | Solo código o sin verificar |
|---|---|---|---|---|
| 1 | `0c6ea37` | «Lo que creías saber»: los errores cometidos con mucha seguridad (`verySure`, o confianza ≥ 80 si no hay valoración retrospectiva) van primero en el banco de errores y en la reevaluación de Mi biblioteca. Nuevo panel en Errores → Hoy con «Revisar primero». | Sí: datos sintéticos `aud-seed-*`, 5 errores seguros en primera fila; 390 y 1440 px. | Orden de cola: lo valida EDITH. FSRS no cambia. |
| 2 | `06f4332` | Mapa de calibración en Mi progreso: por especialidad (o capítulo), acierto real según la seguridad declarada, con veredicto «Más seguro que certero», «Sabes más de lo que crees», «Confianza ajustada» o «Pocas respuestas» (mínimo 3 por nivel). | Sí: 390 y 1440 px, claro y nocturno, sin desbordes. | Umbrales (80 % y 70 %) a confirmar por EDITH. |
| 3 | `42c84a8` | Sesión intercalada: alterna capítulos ya empezados (primero vencidas falladas, luego vencidas, luego nuevas) y pares de confusión repetidos. Requiere al menos dos grupos. Excluye CRIMED. | Sí: la sesión alternó capítulos 4/3/4/3. | Es un modo de estudio nuevo: lo valida EDITH. No modifica FSRS: las respuestas se registran igual que en cualquier sesión. |
| 4 | `4dc1d09` | Pase de visita: antes de ver las opciones se escriben 2 o 3 diagnósticos diferenciales; se pueden saltar. En la revisión se comparan con el diagnóstico. No se guardan. | Sí: 390 claro y 1440 nocturno; botón desactivado hasta 2 diferenciales. | — |
| 5 | `23387f0` | Simplificación: el menú dice «Errores» y desde ahí se abre la Revancha clínica; «Preguntas marcadas» sale del menú y se abre desde Mi biblioteca («Repasar las marcadas»); Inicio muestra la acción recomendada y el resto bajo «Otras formas de estudiar». | Sí: Inicio, Errores y Mi biblioteca. | — |
| 6 | `e59d772` | Carga diferida de Perfil y de Amigos/Duelos. JS inicial de 363 a 337 KB gzip; CSS inicial de 96 a 80 KB gzip. | Sí: comparación píxel a píxel antes/después de Perfil, Tienda, Editar perfil, Privacidad, Logros, Amigos, Duelos y Duelos grupales (390 y 1440, claro y oscuro): idénticas salvo arte animado de la Tienda. | La consolidación de capas CSS queda pendiente. |

Pruebas: 418/418 y build correcto tras la propuesta 6. Pruebas modificadas por cambios de comportamiento aprobados: `ward-round` (ahora salta los diferenciales), `new-study-modes-render`, `study-modes-render`, `study-flags-render` y `crimed-render` (Revancha y marcadas cambian de lugar en la navegación).

Sin verificar: servidor real, sincronización entre dispositivos, teléfono físico y lector de pantalla.
