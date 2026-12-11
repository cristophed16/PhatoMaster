# Atelier — Etapa 2: arquitectura académica

Implementa las decisiones de EDITH (`RESPUESTA_EDITH.md`, `RESPUESTA_EDITH_2.md`). Todavía no hay interfaz, tienda ni compras.

## Archivos

| Archivo | Cambio |
|---|---|
| `src/core/accountTime.js` | **Nuevo.** Zona horaria de cuenta (D6): validación, inferencia en la primera sincronización, cambio explícito y regla de fusión. |
| `src/core/errorBank.js` | Sin cambio de reglas. Usa la zona de cuenta cuando no se indica una, y admite un observador opcional (`observe`) que recibe cada cambio de registro en orden cronológico. |
| `src/core/progressGarden.js` | Usa la zona de cuenta para las fronteras de día. |
| `src/core/sync.js` | Fusiona `settings.atelier` y `settings.reviewZone` con reglas propias, igual que `settings.garden`. |
| `src/App.jsx` | Pasa los ajustes al banco de CRIMED. Tras la primera sincronización correcta sin zona, guarda la del dispositivo como inferida. |
| `src/core/atelier.js` | **Nuevo.** E/S/P por especialidad, fases, permanencia, conservación con histéresis por reproducción del historial, sesión dirigida y personalización. |
| `src/core/atelierCatalog.js` | **Nuevo.** Catálogo estático, con exactamente tres obras gratuitas. |
| `tests/atelier.test.js` | **Nuevo.** 23 pruebas con datos aislados (`atelier-test-*`). |

## Reglas implementadas

- **E, S y P** por especialidad, sobre los registros de `getErrorBank`. S es «Ciclo completado» (`dueDay === null`, D1). Las preguntas sin especialidad no cuentan (D4).
- **Fases:** 25 / 50 / 90 %, con comparaciones enteras. La fase V exige `E ≥ 1` y `P = 0`. El porcentaje mostrado se trunca, así que 99,96 % se muestra como 99,9 %.
- **Estados sin fase:** `sin-evaluar` (sin intentos) y `sin-errores` (con intentos, sin errores).
- **Conservación**, solo después de la fase V:
  - pasa de impecable a limpieza al bajar a ≤ 90 %, y a restauración por debajo del 50 %;
  - de restauración vuelve a limpieza al llegar a ≥ 50 %;
  - vuelve a impecable solo con `P = 0`, y entonces suma una restauración.
- **Reglas versionadas** (`ATELIER_RULESETS`, cada versión con fecha de inicio): un ajuste futuro no reinterpreta el pasado.
- **Por reproducción del historial (D5):** la conservación, la primera finalización y las restauraciones se derivan siempre del mismo historial, sin depender del orden de llegada ni del paso del tiempo.
- **Recibo de primera finalización** (`settings.atelier.completed`): es la única marca histórica guardada, con fusión en la que gana la más antigua. Si se elimina material (D3), la obra conserva la fase V y el progreso se recalcula sobre lo que queda.
- **Sesión dirigida:** `atelierQueue` toma los pendientes de la especialidad, primero los vencidos (D8). Un acierto adelantado no avanza el ciclo; FSRS sigue como hoy.
- **Personalización:** escultura equipada por especialidad, material y escenario, con fusión en la que gana el más reciente. No modifica ningún dato académico.

## Migraciones

No hay migraciones de base de datos ni de esquema. Los dos campos nuevos de `settings` son opcionales: los clientes anteriores los ignoran, y los datos existentes funcionan sin ellos.

## Verificación

- `npm test`: 243 de 244. La que falla, `tests/duel-notifications-app.test.js` («generated asynchronous activity after the test ended»), ya fallaba antes de los cambios: 220 de 221 en la línea base.
- `node --test tests/atelier.test.js`: 23 de 23.
- `npm run build`: correcto.

## Sin verificar o pendiente

- **Inferencia de la zona en la app real:** no se ha probado en un navegador con una cuenta. Solo están probadas sus funciones.
- **Ajuste para cambiar la zona de cuenta:** la función existe (`setAccountTimeZone`), pero falta la interfaz en Ajustes (etapa 3).
- **Recibos de finalización:** `recordAtelierCompletions` existe, pero se llamará al visitar el Atelier (etapa 3). Mientras tanto, la fase V se deriva del historial.
- **Compras y saldo compartido (D7):** etapa 4.
- **Cambio de días históricos:** con la zona de cuenta, algún intento cercano a medianoche puede cambiar de día en el banco de errores (aceptado por EDITH).
