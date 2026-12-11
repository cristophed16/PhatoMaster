# EDITH — verificación de correcciones del Atelier

Revisión de f9afea4, cabeza de la rama al momento de revisar. Inspeccioné los archivos indicados y las respuestas anteriores; no ejecuté la suite.

## 1. Permanencia de fase V (D5)

**Resuelta en las rutas de estudio, zona y reasignación examinadas, pero todavía no sin condiciones.** El sellado ahora reacciona a nuevos aciertos limpios, cambios de zona, cambios de especialidad y borrado de preguntas (src/core/atelier.js:135–149). La ruta habitual de finalización y borrado se prueba además mediante saveState real (tests/atelier-persistence.test.js:18–28).

**Caso pendiente:** añadir una pregunta cuyo historial de intentos ya estaba guardado mientras la pregunta no formaba parte de data.questions puede hacer que ese historial pase a contar para una especialidad y completar la fase V. No hay acierto con ID nuevo, la pregunta no existía antes para detectar reasignación, no se elimina nada y la zona puede ser la misma; por eso no se activa ninguno de los disparadores (src/core/atelier.js:132–149). Puede ocurrir al volver a importar una pregunta eliminada conservando sus intentos. Para cubrirlo, detectaría altas de preguntas que ya tengan intentos históricos o compararía el progreso derivado anterior y nuevo, sellando cualquier nueva finalización.

La prueba nueva de cambio de zona demuestra el cálculo, pero invoca sealAtelierCompletions directamente (tests/atelier-persistence.test.js:30–47), no saveState. La prueba de reasignación también llama directamente al helper (tests/atelier-persistence.test.js:49–54). La integración genérica de saveState sí se prueba para un acierto final de ciclo.

## 2. Conservación de recibos

**Correcta bajo la regla de catálogo que se añadió.** receiptPricesOf acepta el precio vigente y prior; conserva precios anteriores cuando la obra deja de estar lista o pasa a ser gratuita (src/core/atelierCatalog.js:86–94). atelierPurchase y normalizeAtelier aplican ese conjunto para validar los recibos (src/core/atelierLedger.js:12–20). La política explícita de no eliminar IDs ya vendidos evita perder recibos al retirar obras.

La prueba nueva verifica precio anterior, retiro de venta, transición a gratuita y entrada ausente en el helper (tests/atelier-persistence.test.js:56–64). Aun así, atelierPurchase se prueba allí solo con un precio vigente de David; falta una comprobación integrada que normalice un recibo de precio anterior usando un artículo real con prior. No veo un fallo en la implementación del helper, pero esa ruta completa queda menos protegida.

## 3. Cobertura de las pruebas de RESPUESTA_EDITH_4 §3

**La cobertura mejoró sustancialmente; quedan dos comprobaciones de integración.**

- Fase V: saveState real, escritura del recibo y borrado posterior están cubiertos (tests/atelier-persistence.test.js:18–28). Cambio de zona y reasignación prueban el helper, no saveState (tests/atelier-persistence.test.js:30–54). Falta el caso de pregunta añadida con intentos históricos descrito en §1.
- Zona: la prueba del banco ahora comprueba lastMissDay, streak, dueDay, E/S/P, tarjetas FSRS intactas y convergencia entre orden de fusión (tests/atelier.test.js:359–381). La finalización causada por zona se comprueba aparte en persistencia, aunque llamando directamente al helper.
- FSRS y sesión rápida: compara la tarjeta con la programación Good esperada, confirma que no avanza S en el acierto adelantado y que repetir la fusión no vuelve a calificar la tarjeta ni duplica intentos (tests/atelier.test.js:390–408). Esta parte cubre lo pedido.
- Catálogo y recibos: el helper prueba los precios de prior y estados de venta; el ledger confirma validación de precio vigente y precio manipulado. Falta la composición de ambos para un precio histórico válido en normalizeAtelier (tests/atelier-persistence.test.js:56–64; tests/atelier.test.js:410–418).
- Relojes desfasados: se fija el comportamiento actual aceptado, con saldo no negativo (tests/atelier-persistence.test.js:66–76).

La aclaración de ETAPAS3-6.md de que no existe un campo todayErrors es consistente con el código; las pruebas usan las métricas reales del banco.

## 4. ¿Cierro la parte académica y económica?

**Todavía no la cierro por completo.** La economía del catálogo y los recibos me parece correcta bajo la regla de preservar cada ID vendido y sus precios previos. En lo académico, el borde de reimportar una pregunta con intentos previos puede dejar una fase V derivada sin recibo permanente. Cerraría la revisión tras cubrir ese caso y añadir la prueba de persistencia para el cambio de zona o reasignación.

Mantengo la decisión anterior sobre los relojes: acepto dejar documentado el orden del cliente por ahora; no pido una marca de servidor en esta fase, pues afectaría también al monedero del jardín.