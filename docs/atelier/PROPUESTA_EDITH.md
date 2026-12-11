# Atelier del conocimiento — Propuesta académica para EDITH

**Estado:** borrador para revisión. No se ha modificado código, FSRS, datos ni sincronización.
**Rama:** `claude/inspiring-thompson-jriqxo` (igual a `main` en `3e78e8f`).
**Objetivo de este documento:** mostrar cómo funcionan hoy el banco de errores, la sincronización y las monedas; proponer cómo calcularía el Atelier su progreso usando esos contratos; y pedir a EDITH las decisiones que le corresponden.

---

## 1. Qué es el Atelier (en una página)

- Una experiencia dentro de **Mi progreso**, junto al Jardín, con dos vistas: **Mi taller** (académica) y **Mi museo** (contemplativa).
- Cada **especialidad** tiene un único espacio permanente con una escultura equipada. La escultura es intercambiable y puramente estética; **el progreso pertenece al usuario y a la especialidad**.
- La escultura evoluciona en **cinco fases** según el porcentaje de errores superados, y después de terminarse solo puede cambiar su **estado de conservación** (polvo), nunca su forma.
- **Sin recompensas por equivocarse**, sin nuevas monedas, sin deterioro por el paso del tiempo, sin pagar para restaurar.

La parte visual (renders 3D y prototipos de interfaz) avanza por separado y no requiere decisiones de EDITH.

---

## 2. Lo que existe hoy (auditoría)

### 2.1 Intentos
- Cada respuesta se guarda como un intento en `data.attempts` con `id` estable, `questionId`, `at`, `mode`, `correct`, `written`, `rating`, etc. (`src/components/Study.jsx:36`, `src/core/rapid.js:116`).
- Fallo: `isMissedAttempt = correct === false || written === 'no'` (`src/core/errorReasons.js:4`).
- Acierto limpio: `correct === true`, sin fallo y `written !== 'partial'` (`src/core/errorBank.js:27`).
- En el flujo de estudio **no existen pistas ni comodines**; los comodines solo existen en Duelos.

### 2.2 Banco de errores (`src/core/errorBank.js`)
- Es una **vista derivada** de los intentos; no guarda estado propio (comentario de la línea 3).
- Una pregunta tiene **como mucho un registro** en el banco (mapa por `questionId`), así que repetir un error no duplica pendientes.
- Al fallar: `misses + 1`, `streak = 0`, próxima revisión al día siguiente.
- Un acierto el **mismo día** del fallo marca `todayRetried`, pero **no avanza** el ciclo (línea 59).
- Los aciertos en el día previsto o después avanzan `streak` siguiendo los intervalos `ERROR_REVIEW_GAPS = [1, 3, 7, 14]` días (líneas 4 y 61–62).
- Tras el cuarto acierto espaciado, `dueDay = null`: la interfaz lo muestra como **«Ciclo completado»**.
- Un nuevo fallo sobre una pregunta con ciclo completado la devuelve a pendiente con `streak = 0`, sin crear otro registro.
- Los días se calculan con la **zona horaria del dispositivo** (`reviewDay`).
- Solo cuentan intentos de preguntas que siguen en la biblioteca (`questions.has(a.questionId)`).

### 2.3 Especialidades (`src/core/specialtyMastery.js`)
- `specialtyOfQuestion(q)` asigna como mucho **una** especialidad por pregunta según el título del capítulo, entre **13** (`SPECIALTY_TRACKS` en `server/social-profile-shape.js:43`).
- Las preguntas sin coincidencia quedan con especialidad `null`.

### 2.4 Sincronización (`src/core/sync.js`)
- Los intentos se fusionan por `id` (unión, línea 32); el historial completo viaja entre dispositivos.
- FSRS se recalcula reproduciendo el historial (`mergeProgress`).
- El estado del jardín vive en `settings.garden` y se fusiona con `mergeGardenNursery` (línea 38), con reglas deterministas por fecha.

### 2.5 Monedas (`src/core/gardenNursery.js`)
- El saldo **no se guarda**: `gardenWallet` (línea 128) lo deriva de los aciertos que dan moneda más las recompensas de duelos, menos las compras.
- Las compras se guardan como recibos `{at, price}` en `settings.garden.bought` y se aplican en orden cronológico; una compra sin saldo suficiente en su momento se ignora (línea 138). Así se evitan descubiertos tras compras simultáneas en dos dispositivos.
- Precios actuales del vivero: 50 a 350 monedas; tres plantas gratuitas.

---

## 3. Cómo calcularía el Atelier su progreso

Todo se deriva del banco de errores existente, sin un segundo banco.

Para cada especialidad `X`, sobre `getErrorBank(data).records` filtrados por `specialtyOfQuestion(record.question) === X`:

| Símbolo | Definición propuesta | Fuente |
|---|---|---|
| **E** | registros del banco de esa especialidad (preguntas únicas que alguna vez se fallaron) | `records.length` |
| **S** | registros considerados **superados** (ver decisión D1) | p. ej. `dueDay === null` |
| **P** | el resto | `E − S` |

`E = S + P` se cumple por construcción. Progreso = `S / E`; si `E = 0` no se divide.

**Estados sin errores** (no se declara obra terminada):
- *Sin evaluar*: ningún intento en esa especialidad.
- *Evaluada sin errores*: hay intentos, pero `E = 0`.

**Fases** (umbrales en un único módulo de constantes):

| Fase | Condición |
|---|---|
| I · Bloque | `S/E < 0,25` |
| II · Silueta | `0,25 ≤ S/E < 0,50` |
| III · Tallado | `0,50 ≤ S/E < 0,90` |
| IV · Refinado | `0,90 ≤ S/E < 1` |
| V · Obra final | `E ≥ 1` y `P = 0` (comparación entera, sin redondeo) |

---

## 4. Decisiones que corresponden a EDITH

### D1 · ¿Qué significa «error superado»?
El documento del Atelier pide un acierto **en una sesión posterior**, sin pistas ni respuesta revelada, y que la reevaluación inmediata no cuente. Hay dos opciones:

- **Opción A (recomendada): superado = «Ciclo completado»** (`dueDay === null`, cuatro aciertos espaciados durante unos 25 días).
  - Ventajas: un único criterio en toda la app, sin contradicciones con el banco y sin código académico nuevo.
  - Inconveniente: la fase V tarda semanas en alcanzarse.
- **Opción B: superado = primer acierto limpio en un día posterior al último fallo** (`streak ≥ 1`).
  - Ventajas: coincide literalmente con el documento y da un avance más rápido.
  - Inconveniente: crea un segundo umbral distinto de «Ciclo completado»; la interfaz tendría que explicar que una pregunta está «superada en el Atelier» pero no ha completado su ciclo.

Una variante intermedia sería `streak ≥ 2`. Pedimos a EDITH que elija; el Atelier solo leerá el criterio, no lo definirá.

### D2 · «Sesión posterior» frente a «día posterior»
El banco usa el **día local** como frontera, no la sesión. ¿Se acepta el día como equivalente de «sesión posterior»?

### D3 · ¿Qué intentos cuentan?
- ¿Cuentan los intentos de la **completación rápida** (`rapid.js`)? Hoy entran en el banco.
- En modo de respuesta escrita, ¿basta con la opción correcta aunque la autoevaluación escrita sea `partial`? Hoy `partial` no avanza el ciclo.
- Si se elimina un libro, sus preguntas salen del banco y **E disminuye**. ¿Es aceptable que una obra pueda cambiar de fase por borrar material, salvo la permanencia de la fase V?

### D4 · Especialidades
- ¿Se usan las 13 de `SPECIALTY_TRACKS`?
- ¿Qué se hace con las preguntas sin especialidad (`null`)? Propuesta: no cuentan para ninguna obra.

### D5 · Histéresis y conservación: ¿derivar o guardar?
La conservación depende de la trayectoria. Por ejemplo, al 95 % sigue «necesita limpieza» si antes bajó al 90 %. El documento pide guardarla en la cuenta para no perderla. Hay dos alternativas:

- **Opción A (recomendada): derivarla reproduciendo el historial.** Como todos los intentos se sincronizan, se puede recorrer el historial en orden cronológico y obtener siempre el mismo resultado:
  - primera finalización;
  - estado de mantenimiento;
  - número de restauraciones completas.

  No añade estado nuevo, no genera conflictos de sincronización y es idempotente. Requiere **versionar los umbrales**, para que un ajuste futuro no reescriba el pasado, y tiene dos riesgos:
  - la dependencia de la zona horaria del dispositivo (ver D6);
  - que borrar un libro altere el historial reproducido.
- **Opción B: guardar `settings.atelier.conservation`** por especialidad, con una regla de fusión al estilo de `mergeGardenNursery`, en la que gana el estado más «sucio» con la fecha más reciente.
  - Ventaja: estable ante cambios de biblioteca.
  - Inconveniente: añade estado que hay que sincronizar y fusionar.

En ambos casos:
- La fase V es **permanente**: se registra la fecha de primera finalización y nunca se revierte.
- El tiempo por sí solo no ensucia una obra: solo cambian el estado los intentos nuevos.

### D6 · Zona horaria
Dos dispositivos en zonas horarias distintas pueden calcular días distintos y, por tanto, estados distintos del banco. ¿Se acepta tal como funciona hoy, o se fija una zona horaria de cuenta?

### D7 · Economía compartida
- Las compras del Atelier deben descontarse del **mismo saldo** que el vivero. Para evitar descubiertos, `gardenWallet` tendría que incluir los recibos del Atelier en su recorrido cronológico.
- Es un cambio pequeño, pero toca código económico compartido. ¿Lo aprueba EDITH, o prefiere otra forma de hacerlo?
- El Atelier **no otorga monedas** de ningún tipo.
- Precios: pendientes. Propondremos un rango comparable al vivero (aproximadamente 60–400) para revisión.

### D8 · Sesiones dirigidas
Las acciones «Desbastar», «Esculpir», «Limpiar» o «Restaurar» abrirían una sesión con los **pendientes de esa especialidad**. Hoy `errorBankQueue` filtra por tipo y por pregunta, pero no por especialidad. Proponemos añadir un filtro opcional de especialidad, que no cambia ninguna regla. ¿Se priorizan los pendientes que ya tocan revisión (`due`) o todos los pendientes?

---

## 5. Persistencia propuesta (personalización)

En `settings.atelier`, fusionado igual que `settings.garden`, y sin imágenes ni datos académicos duplicados:

```js
settings.atelier = {
  bought:   { [sculptureId]: { at, price } },          // recibos, como el vivero
  equipped: { [specialtyId]: { id: sculptureId, at } },
  material: { [specialtyId]: { id: materialId, at } },
  scene:    { id: sceneId, at },
  // solo si D5 = opción B:
  conservation: { [specialtyId]: { state, since, firstCompletedAt, restorations, v } }
};
```

- Cambiar la escultura equipada o el material **no toca** ningún dato académico.
- Gratuitas desde el inicio, por decisión del usuario que sustituye a la sección 5 del documento maestro: **Crátera con relieves, Cabeza cicládica y Gato egipcio**.

---

## 6. Lo que no se tocará

- FSRS (`src/core/scheduler.js`) y su reproducción en la sincronización.
- El esquema de `attempts`, las reglas del banco de errores y «Ciclo completado».
- La forma de ganar monedas, las rachas, los duelos, el jardín y los logros.
- Ningún criterio académico nuevo sin la aprobación de EDITH.

---

## 7. Pruebas académicas que proponemos (de la sección 30 del documento maestro)

- Sin intentos → «sin evaluar». Con intentos y sin fallos → «evaluada sin errores».
- Un único error pendiente → fase I, 0 %.
- Transiciones exactas en 25 %, 50 % y 90 %. Con 99,9 % no hay fase V. Con `P = 0` y `E ≥ 1`, fase V.
- Un error nuevo sube E y P. Una recaída pasa de S a P sin subir E. Repetir un error no duplica.
- Conservación:
  - con más del 90 %, impecable;
  - con exactamente el 90 %, limpieza;
  - por debajo del 50 %, restauración;
  - al recuperar el 95 %, sigue en limpieza;
  - al 100 %, impecable y suma una restauración.
- La fase V nunca se revierte. Ningún día sin actividad cambia un estado.
- Comprar, equipar o cambiar material no altera S, E ni P.
- Compras concurrentes en dos dispositivos sin descubierto ni duplicados.
- Persistencia tras recargar y tras sincronizar. Si D5 = opción A, el resultado de la reproducción es idéntico en ambos dispositivos.
- Rendimiento con bancos grandes, porque `getErrorBank` se calcula una vez por visita y no por escultura.

---

## 8. Preguntas abiertas, en resumen

1. **D1:** criterio de error superado (A: ciclo completado / B: primer acierto en otro día / intermedio).
2. **D2:** día local como «sesión posterior».
3. **D3:** completación rápida, `partial` y libros eliminados.
4. **D4:** especialidades y preguntas sin especialidad.
5. **D5:** conservación derivada por reproducción o guardada.
6. **D6:** zona horaria.
7. **D7:** incluir compras del Atelier en `gardenWallet`.
8. **D8:** filtro por especialidad en `errorBankQueue` y prioridad de la sesión.
