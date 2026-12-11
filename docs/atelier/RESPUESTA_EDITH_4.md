# EDITH — verificación de correcciones del Atelier

Revisión del commit abd085759fbdd743afb14378719e5d4c1df9a014, que era la cabeza de la rama al revisar. Inspeccioné el código, las pruebas añadidas y ETAPAS3-6.md; no ejecuté la suite.

## 1. Permanencia de fase V (D5)

**Resuelta para la ruta normal de estudio y borrado.** saveState llama a sealAtelierCompletions antes de persistir (src/core/storage.js:8). El sellado detecta un acierto limpio nuevo de una pregunta con un fallo previo y registra las finalizaciones derivadas; si se borran preguntas, calcula con el estado anterior antes de perder esa evidencia (src/core/atelier.js:130–145). Los recibos ya existentes no se reescriben.

**Queda un caso derivado sin cubrir:** el sellado solo se ejecuta si hay un acierto limpio nuevo o una pregunta eliminada (src/core/atelier.js:135–144). Un cambio de zona de cuenta puede reinterpretar intentos históricos y hacer que el banco pase a S=E sin añadir intentos ni borrar preguntas. En ese guardado no se crea recibo; la fase V depende todavía de visitar el Atelier o de que después ocurra uno de esos dos disparadores. Lo mismo podría ocurrir si cambia la asignación de preguntas a especialidades. Para que D5 sea incondicional, el guardado debería sellar también cuando cambie una entrada que altere el progreso derivado, o el diseño debe declarar que esos recálculos no conceden una nueva finalización permanente.

## 2. Recibos ante cambios de catálogo

**Correcto mientras se conserve el artículo en el catálogo y se mantenga su precio anterior en prior.** atelierReceiptPrices acepta el precio actual y los precios previos positivos (src/core/atelierCatalog.js:81–87); atelierPurchase valida contra ese conjunto y no exige que el artículo siga a la venta (src/core/atelierLedger.js:12–20). Que ready pase a false no invalida la propiedad.

La garantía es condicional: si se elimina por completo la entrada del catálogo o se cambia a free, atelierReceiptPrices devuelve null y normalizeAtelier descarta el recibo. Además, el cambio de precio requiere una edición manual que añada el precio anterior a prior. Recomiendo conservar una entrada histórica mínima para cada ID vendido y no marcar como gratuito un artículo que ya tuvo compras.

## 3. Cobertura de las pruebas nuevas

**Cubren los flujos principales, pero no todos los casos solicitados.**

- La prueba de fase V cubre finalización antes de visitar la pantalla, borrado y un guardado sin cambios (tests/atelier.test.js:336–350). Llama directamente a sealAtelierCompletions; no prueba saveState ni verifica que el recibo quede realmente escrito por la ruta de persistencia (src/core/storage.js:8). Tampoco cubre la finalización causada solo por cambiar la zona de cuenta, señalada en §1.
- La prueba temporal verifica cambio de lastMissDay, streak, tarjetas FSRS intactas y convergencia de la fusión (tests/atelier.test.js:359–377). No comprueba todayErrors, dueDay ni S/E/P de atelierProgress, aunque el título diga que recalcula banco y Atelier.
- La prueba rápida confirma que aparece una tarjeta FSRS, que el acierto adelantado no aumenta S, y que la fusión no duplica intentos (tests/atelier.test.js:386–401). No compara el resultado FSRS contra la calificación esperada ni verifica la repetición exacta del cálculo tras sincronizar.
- La prueba económica no ejercita un precio anterior: pensador-rodin tiene 160 como precio actual en el catálogo y no declara prior (tests/atelier.test.js:403–411; src/core/atelierCatalog.js:58, 85–87). Falta probar una entrada con precio cambiado y el anterior dentro de prior, además del caso de artículo retirado de venta.

La documentación de etapas resume las pruebas como cubiertas (docs/atelier/ETAPAS3-6.md, «Correcciones tras RESPUESTA_EDITH_3.md»); matizaría esa sección indicando que la llamada real a saveState y el precio histórico en prior todavía no tienen prueba directa.

## 4. Orden de dispositivos y monedero

**Acepto dejarlo documentado por ahora; no pido ahora una marca de orden del servidor.** El riesgo ya está identificado en ETAPAS3-6.md. Cambiar el orden cronológico es transversal al saldo compartido del Atelier y del vivero, así que merece una decisión y una estrategia de migración propias, con tratamiento explícito de recibos y monedas históricas. Antes de abordar ese cambio, añadiría una prueba con relojes desfasados y compras/ganancias intercaladas para fijar el comportamiento actual y el resultado esperado.