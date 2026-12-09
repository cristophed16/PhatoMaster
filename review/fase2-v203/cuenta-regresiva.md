# Auditoría de cuenta regresiva y memoria del duelo

**Línea de base:** candidato integrado de fase 1, commit `0976627`. Prueba en Chromium de escritorio con viewport de 390 × 850, controlando tiempo y latencia en localhost. Sin acceso a producción.

## Causa reproducida

Ambos componentes tenían un sondeo de 1.500 ms y un temporizador que apuntaba al inicio. Sin embargo, la función que ejecutaba el temporizador rechazaba solicitudes cuando ya había otra en curso. Si el sondeo de 500 ms antes del inicio tardaba más de esos 500 ms, descartaba la consulta exacta sin reprogramarla al terminar. El siguiente sondeo útil llegaba un segundo más tarde. El grupo además usaba `Date.now()` para compensar el reloj del servidor, en vez del reloj monotónico del navegador.

## Cambio

- El reloj de pantalla se ancla al tiempo del servidor con `performance.now()` y se actualiza en los límites de cada segundo solo cuando se ve. La lectura del duelo usa un único temporizador para el inicio; no consulta repetidamente durante la cuenta. Una lectura obsoleta (por ejemplo, solicitada al volver a enfocar) se cancela si coincide con la de inicio.
- No se desbloquea una pregunta localmente. Si el servidor responde que aún no se inicia, se corrige la referencia de tiempo; ante error de red hay reintentos acotados y un botón para reconectar. Salir de la pantalla o ponerla en segundo plano libera lecturas, temporizadores y listeners según el alcance. Los POST que modifican la partida no comparten la cancelación del sondeo. La carga de detalle y las acciones tienen prioridad alta del navegador; el sondeo de cosméticos no compite en la cuenta regresiva ni después del final.
- Durante juego se conserva una sola pregunta activa confirmada por el servidor. Ninguno de los dos endpoints envía el mazo futuro mientras se juega. No se añadió precarga de preguntas: un comodín, abandono, reloj o resultado puede alterar la siguiente; esa descarga adelantaría información innecesaria. En recuperación individual siguen disponibles únicamente los errores autorizados (limitados por vidas), y al finalizar, se conserva la revisión normal del mazo acotado del duelo. No se borró historial ni se tocaron reglas, D1, FSRS, puntos ni sincronización.

## Reproducción

Ejecutar `npm run build` en los dos checkouts y `python scripts/benchmark-duel-deadline.py /base/dist/client /candidato/dist/client --chromium /ruta/chromium`. Playwright es solo herramienta local de pruebas. El servidor simula una respuesta obsoleta de 850 ms que cruza el cero; la métrica es desde el inicio estimado en el servidor de pruebas hasta que la pregunta aparece en el DOM. No son cifras de producción. Las pruebas temporales deterministas reproducen también una lectura iniciada por foco, suspensión y reanudación, y no cancelan escrituras en curso.

| Duelo | Mediana antes | Mediana después | Lecturas intermedias antes → después |
|---|---:|---:|---:|
| Individual | 1.002,5 ms | 49,5 ms | 3 → 0 |
| Grupal | 1.009,0 ms | 24,5 ms | 3 → 0 |

Dos ejecuciones por variante. La respuesta inicial y la del plazo no se cuentan como lecturas intermedias.
