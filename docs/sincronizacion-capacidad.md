# Incidente de capacidad de sincronización
En producción, D1 registró `Exceeded maximum DB size` al escribir progreso. La v243 verifica el catálogo ENAM; no amplía el espacio de D1. Tener el catálogo visible no significa que la copia de cuenta se haya guardado.

La biblioteca privada conservaba todas las versiones precedentes en `sync_parts`. En cambio, `sync_progress_parts` ya intentaba retirar la versión sustituida. Los datos existentes no se han modificado. No se ha medido cuánto ocupan versiones no vigentes en producción.

## Prevención preparada
Se retira solo la versión exacta que dejó de ser vigente tras confirmar el reemplazo. Esto no altera las tarjetas ni los registros del respaldo nuevo. Se comprime antes el progreso (el guardado rechazado observado rondaba los 0,88 MB sin comprimir) y un error de capacidad conserva el aviso de guardado local. La prevención sola no recupera el espacio ya ocupado.

## Recuperación sin borrar D1
El almacenamiento privado de objetos de Sites recibe las nuevas copias completas de biblioteca y progreso. Durante la transición, si la cuenta no tiene copia nueva, se lee la copia anterior en D1. Cuando una cuenta comienza a guardar en el nuevo almacenamiento, se lee de allí: si falla, no se sirve una copia vieja como si estuviera al día. Las escrituras conservan el control por versión, son condicionales y no usan datos de otra cuenta. No se cambian las tablas, sus contenidos, el banco ENAM ni el algoritmo de repaso. Por cada cuenta y canal se guarda un objeto activo (no una cadena de revisiones nuevas).

Se probaron las operaciones contra una base que rechaza escrituras, dos operaciones simultáneas, lectura de clientes viejos, aislamiento de cuentas y conservación de las copias anteriores. La publicación debe comprobar el acceso al almacenamiento administrado y luego confirmar escrituras reales en ambos canales. No volver a una versión que solo lea D1 después de que existan guardados en el nuevo almacenamiento.

## Mantenimiento opcional de D1
La reparación anterior recupera la sincronización, pero otros apartados que escriben en D1 todavía pueden fallar si sigue al límite. Liberar espacio en D1 sigue siendo una tarea distinta, que requiere respaldo verificado y autorización.
1. Obtener un respaldo recuperable de D1 o marcador de recuperación administrado y verificarlo. Registrar los respaldos exportados por el usuario sin leer contenido innecesario.
2. Pausar temporalmente escrituras de sincronización; dejar lectura y estudio local disponibles, esperar el fin de las escrituras en curso. Sin esa pausa no clasificar como obsoleta una versión no vigente: podría estar preparándose.
3. Medir por lotes bytes/filas de versiones fuera de los punteros vigentes; inspeccionar metadatos, no enunciados ni respuestas. Si hay capacidad recuperable, retirar por lotes solo versiones no vigentes, revalidando la exclusión contra el puntero a la versión vigente en cada operación. No tocar intentos, FSRS, notas, partidas ni las copias vigentes.
4. Reanudar y probar guardar y leer en una cuenta de prueba. La igualdad entre los dispositivos del usuario se confirma aparte, después de sincronizar y comparar los pendientes con los mismos filtros.

Si el proveedor no permite verificar un respaldo o consultar/modificar D1 de forma controlada, no ejecutar la limpieza. La herramienta de lectura de Sites solo expone inventario y filas, no SQL administrativo ni restauración.
