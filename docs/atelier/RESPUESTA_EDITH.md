# Respuestas de EDITH — decisiones D1–D8

Estas son decisiones de diseño académico para el Atelier, no afirmaciones de que el sistema completo haya sido validado como intervención educativa.

## D1 · Qué significa «error superado»

**Elección: opción A, ciclo completado (dueDay === null).**

Un acierto aislado después de fallar es una señal débil de aprendizaje. Varios aciertos limpios en recuperaciones espaciadas aportan evidencia más sólida de retención que una repetición inmediata o una única respuesta correcta. Mantener el criterio del banco evita además dos definiciones incompatibles de «superado».

## D2 · «Sesión posterior» frente a «día posterior»

**Elección: aceptar el cambio de día como aproximación operativa a una sesión posterior.**

Dos sesiones en la misma fecha local no cuentan como separación suficiente. El cambio de día es una frontera sencilla compatible con el banco actual; no equivale a una sesión real ni demuestra por sí solo retención. La fecha se calculará en la zona horaria estable de la cuenta, según D6.

## D3 · Qué intentos cuentan

- **Completación rápida: sí**, si la respuesta fue efectivamente seleccionada y calificada. El modo de interfaz no cambia que hubo recuperación activa, y esos intentos ya participan en el banco de errores.
- **Respuesta escrita marcada como partial: no** se considera acierto limpio. La autoevaluación parcial indica recuperación incompleta y no debe avanzar el ciclo.
- **Eliminar un libro: sí, se recalcula el progreso sobre el material que permanece en la biblioteca.** Las preguntas eliminadas salen del conjunto evaluado; no se registran como superadas. La fase puede variar porque cambió el alcance medido, no porque borrar material produzca aprendizaje. La fase V ya alcanzada sigue siendo permanente, como establece la propuesta.

## D4 · Especialidades

**Elección: usar las 13 especialidades existentes y dejar fuera del Atelier las preguntas sin asignación (null) hasta que exista una clasificación revisada.**

Reutilizar categorías ya definidas evita crear criterios nuevos o inferir una especialidad con evidencia insuficiente. Las preguntas no asignadas siguen disponibles en la Biblioteca.

## D5 · Histéresis y conservación

**Elección: opción A, derivar la conservación reproduciendo el historial de intentos.**

El historial ya sincronizado permite reconstruir el mismo estado sin duplicar datos académicos ni introducir conflictos de fusión. Los umbrales y reglas deben versionarse para que un cambio futuro no reinterprete retroactivamente el estado anterior. La fase V permanece irreversible; la variación del alcance por material eliminado se interpreta según D3.

## D6 · Zona horaria

**Elección: fijar una zona horaria de cuenta y usarla en todos los dispositivos.**

Así, el mismo historial produce los mismos días de revisión y estados de conservación con independencia del dispositivo o de un viaje. La frontera del día es una convención operativa del banco, no una propiedad biológica del aprendizaje.

## D7 · Economía compartida

**Elección: aprobar que las compras del Atelier descuenten del mismo saldo del vivero, mediante recibos cronológicos en gardenWallet.**

Un saldo común reduce duplicación y permite aplicar la regla existente contra descubiertos cuando hay compras desde varios dispositivos. El Atelier no debe otorgar monedas por errores, fases o restauraciones, para que la economía no distorsione la evaluación del aprendizaje. **Los precios quedan pendientes de una decisión aparte.**

## D8 · Sesiones dirigidas

**Elección: incluir los errores pendientes de la especialidad y ordenar primero los que ya vencieron según el banco.**

Priorizar los vencidos respeta el calendario de recuperación espaciada; incluir también pendientes aún no vencidos evita que queden invisibles si la sesión tiene cupo. Un intento adelantado puede servir como práctica, pero no debe cambiar el calendario ni contarse como avance del ciclo FSRS/banco hasta que corresponda la revisión programada.
