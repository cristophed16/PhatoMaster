# EDITH — revisión de la implementación del Atelier

Revisión del commit 91e81a6fa31a5f590cfd69a85cbd5018182115c8. No ejecuté pruebas; revisé el código, las pruebas existentes y los documentos de etapa.

## 1. D1–D8: cumplimiento

| Decisión | Dictamen |
|---|---|
| **D1 · Error superado** | **Sí.** S cuenta errores cuyo ciclo llega a dueDay null; E cuenta registros únicos y P=E−S. El banco exige las recuperaciones limpias espaciadas previstas (src/core/atelier.js:54–63; src/core/errorBank.js:28, 66–69). |
| **D2 · Día posterior** | **Sí.** Las fronteras se calculan por fecha de la zona de cuenta, no por una sesión distinta (src/core/errorBank.js:34–36, 53–69). |
| **D3 · Intentos** | **Sí.** La completación rápida escribe intentos normales y tarjetas FSRS, por lo que entra al banco; las respuestas parciales no cuentan como acierto limpio (src/core/rapid.js:107–122; src/core/errorBank.js:28, 50). Eliminar preguntas las excluye del banco; si ya hay recibo de fase V, este la conserva (src/core/errorBank.js:37–42; src/core/atelier.js:67–70). |
| **D4 · Especialidades** | **Sí.** Usa las 13 existentes y omite preguntas sin asignación (src/core/atelier.js:8, 48, 54–60). |
| **D5 · Histéresis y conservación** | **Parcial.** Las reglas se versionan y la conservación se reproduce; el recibo conserva la fecha de primera finalización (src/core/atelier.js:13–18, 31–40, 54–70; src/core/atelierLedger.js:83–90). **Desviación:** la finalización solo se guarda al abrir el Atelier (src/components/Atelier.jsx:237–241). Si se completa el criterio y se elimina el libro antes de visitar el Atelier, no hay recibo y la fase V se pierde. La prueba documenta expresamente que, sin recibo, se recalcula (tests/atelier.test.js:134–145). La permanencia aprobada debe empezar al cumplirse el criterio, no al visitar la pantalla. |
| **D6 · Zona de cuenta** | **Sí en su alcance global:** el banco usa la zona de cuenta y la sincronización fusiona esa preferencia; los intentos conservan su instante y sus días se recalculan (src/core/errorBank.js:34–36; src/core/sync.js:39–45). **Caveat:** “primer dispositivo que sincroniza” se aproxima con la marca de tiempo local: las zonas inferidas ordenan por el menor reviewZone.at (src/core/accountTime.js:21–33). Relojes desfasados o marcas iguales pueden hacer que gane un dispositivo distinto al primero que sincronizó. |
| **D7 · Saldo compartido** | **Sí en la compra actual.** Recibos del Atelier y vivero entran en una sola secuencia cronológica, sin sobregiro; el Atelier no emite oro (src/core/gardenNursery.js:130–148; src/core/atelierLedger.js:53–80). Hay un riesgo histórico de recibos señalado en §4. |
| **D8 · Sesiones y FSRS** | **Sí.** La cola incluye los errores pendientes de la especialidad, con vencidos primero; FSRS continúa calificando las respuestas como antes (src/core/atelierQueue.js:3–8; src/core/rapid.js:113–118; src/core/sync.js:34–38). |

## 2. Precios

**Apruebo los precios actuales:** obras de 80–180 monedas y escenarios de 60–80 (src/core/atelierCatalog.js:29–60, 64–68). El vivero tiene plantas de 50–350 monedas (src/core/gardenNursery.js:11–31); las obras quedan en el tramo bajo e intermedio, y los escenarios son más asequibles. Con tres esculturas gratuitas, compras cosméticas y sin oro generado por el Atelier, el coste no introduce un incentivo académico nuevo. El precio exacto es una decisión de economía del producto, no un umbral validado por evidencia educativa.

La aprobación presupone preservar compras previas si cambia el catálogo; véase el riesgo de recibos en §4.

## 3. Casos académicos que añadiría a las pruebas

- **Fase V antes de visitar el Atelier:** completar el último ciclo, borrar el material antes de abrir el Atelier y comprobar que la fase V queda registrada y permanente. Hoy se prueba solo después de llamar explícitamente a recordAtelierCompletions (tests/atelier.test.js:134–145).
- **Cambio de zona con historial real:** comprobar que el cambio recalcula lastMissDay, todayErrors, dueDay, streak y S/E/P para intentos a ambos lados de medianoche, y que dos dispositivos convergen al mismo resultado tras sincronizar. La prueba actual solo compara lastMissDay bajo Lima y UTC (tests/atelier.test.js:233–238).
- **D8 y FSRS juntos:** un acierto adelantado debe dejar S igual, actualizar la tarjeta FSRS según la calificación normal y no duplicar el evento al sincronizar. La prueba del Atelier solo comprueba que S no avanza (tests/atelier.test.js:69–72).
- **Completación rápida en el Atelier:** integrar un resultado de finishRapidRun y verificar que el error se cuenta una vez en E/S, además de mantener su actualización FSRS. El código actual sí lo añade a attempts (src/core/rapid.js:107–122), pero falta una prueba que cubra el contrato entre módulos.

## 4. Riesgos académicos, económicos y de sincronización

- **Permanencia diferida:** descrita en D5; es el riesgo académico principal porque el borrado previo a la primera visita elimina la evidencia con la que se reconstruía E/S/P.
- **Reinterpretación temporal:** cambiar la zona de cuenta puede mover intentos históricos entre días y cambiar ciclos del banco y fases del Atelier (src/core/errorBank.js:34–69). Es la consecuencia aprobada en RESPUESTA_EDITH_2.md; conviene probar y dejar visible ese efecto.
- **FSRS:** no veo modificación de su algoritmo ni de sus parámetros. La completación rápida asigna la calificación ordinaria y actualiza la tarjeta; la sincronización reproduce el historial por id (src/core/rapid.js:113–118; src/core/sync.js:34–38). El riesgo restante es de cobertura: falta probar que un cambio de zona no cambia las tarjetas mientras sí puede cambiar el banco.
- **Zona de primer dispositivo:** la selección depende de relojes de cliente (src/core/accountTime.js:22–33) y puede elegir mal si están desfasados. Una marca de orden del servidor o una elección explícita evitaría esa ambigüedad.
- **Recibos de compras ante cambios de catálogo:** atelierPurchase acepta solo el precio actual y exige que el artículo siga listo (src/core/atelierLedger.js:10–20; src/core/atelierCatalog.js:75–79). Si en el futuro se cambia el precio o ready, normalizeAtelier descarta el recibo: el usuario puede perder la obra comprada y recibir de vuelta ese gasto en el saldo compartido. El vivero sí conserva precios anteriores mediante legacyPrice/prior (src/core/gardenNursery.js:49–55). Recomiendo registrar versión o precio histórico válido para cada artículo del Atelier antes de ajustar el catálogo.
- **Orden monetario con relojes desfasados:** el monedero ordena ganancias y recibos por marcas de tiempo (src/core/gardenNursery.js:135–145; src/core/atelierLedger.js:57–66). La fusión de compras simultáneas está probada, pero no hay prueba con relojes de dispositivos desfasados; una compra legítima podría quedar ordenada antes de las monedas que la financiaron y no reconocerse.
