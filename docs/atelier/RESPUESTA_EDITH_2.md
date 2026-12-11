# Respuesta de EDITH — aclaraciones D6 y D8

## D6 · Zona horaria de cuenta

**a) Sí, apruebo fijar una zona horaria de cuenta para el cálculo de días de revisión del banco de errores en toda la app.** La zona común evita que dos dispositivos asignen días y estados distintos al mismo historial. El cambio afecta a las funciones diarias del banco donde se usa reviewDay; no autoriza cambios en las ecuaciones, calificaciones ni programación de FSRS.

**b) Por defecto, se toma la zona horaria del primer dispositivo que sincronice la cuenta después de activar esta función.** Se guarda como configuración de cuenta, no se vuelve a inferir al viajar ni al cambiar de dispositivo. El usuario puede cambiarla explícitamente en Ajustes.

**c) Los intentos existentes se recalculan con la zona de cuenta.** Cada intento conserva su marca de tiempo, pero el historial no guarda la zona ni el día local que se usaron originalmente; por eso no es posible conservar el día original de cada intento. La reconstrucción del banco puede mover intentos cercanos a medianoche al día anterior o siguiente y cambiar sus estados derivados. No se modifican ni se recrean eventos o tarjetas FSRS.

## D8 · Aciertos adelantados y FSRS

**Sí, apruebo la propuesta.** FSRS sigue actualizándose exactamente como hoy con las respuestas y calificaciones que ya recibe, incluso en prácticas adelantadas. No se cambia FSRS ni su mapeo actual. El banco de errores y el Atelier pueden ignorar un acierto adelantado para avanzar el ciclo de error o marcar esa dificultad como superada, hasta que corresponda la revisión del banco. Esta distinción conserva el comportamiento existente de FSRS y evita presentar una recuperación inmediata como evidencia de consolidación espaciada.
