# Capa de estudio colaborativo (notas, Mi biblioteca, comentarios)

Módulos aislados: si fallan o se apagan, el estudio, FSRS, los bancos, los duelos y la sincronización siguen igual. No modifican `sync_*`, `duels`, `profiles` ni el banco.

## Interruptores

| Ámbito | Cómo apagar | Efecto |
| --- | --- | --- |
| Todo el despliegue, notas y biblioteca | variable `STUDY_NOTES=off` | `/api/notes` responde 503 `collab-off`; el cliente oculta la pestaña «Mis notas» durante la sesión |
| Todo el despliegue, comentarios | **apagados por defecto**. Para encenderlos: `QUESTION_COMMENTS=on` y `window.__PM_FEATURES__={comments:true}` | sin `on`, `/api/comments` responde 503 y no aparece «Comentarios» |
| Un dispositivo (soporte) | `localStorage['pm-features']='{"notes":false,"comments":false,"library":false}'` | oculta la función solo ahí |
| Página anfitriona | `window.__PM_FEATURES__={...}` | igual que el anterior para todos |

Valores por defecto en `src/core/features.js`: notas, comentarios y biblioteca activos; imágenes de notas apagadas.

## Migraciones

- `drizzle/0009_study_notes.sql`: `question_notes`, `question_marks`, `study_collections`, `study_collection_items`, `note_images`.
- `drizzle/0010_question_comments.sql`: `question_comments`, `comment_votes`, `comment_saves`, `comment_reports`, `question_follows`, `comment_notifications`.

Solo tablas e índices nuevos (`IF NOT EXISTS`); no alteran tablas existentes ni datos.

Aplicar con el flujo habitual de D1 antes de publicar el código que las usa. Si el código se publica sin la migración, las rutas nuevas fallan con 503 y el resto de la app funciona.

## Imágenes en notas privadas (R2, desactivado)

El código está listo pero apagado. Para activarlo:

1. Crear un bucket R2 (el plan gratuito incluye 10 GB y operaciones suficientes para este uso).
2. Enlazarlo al Worker con el nombre `NOTE_IMAGES`.
3. Definir `NOTE_IMAGES_ENABLED=on`.
4. En el cliente, activar `noteImages` (por defecto `false` en `src/core/features.js`).

Sin los tres pasos de servidor, `/api/notes/image` responde 503 `images-off` y el editor no muestra el botón de imagen.

- Compresión en el dispositivo (`src/core/noteImages.js`, se descarga solo al añadir una imagen): WebP calidad 0,9 y lado mayor ≤ 2400 px; opción «HD» en PNG sin pérdida para detalle médico. Miniatura WebP de 360 px.
- La nota muestra la miniatura con `loading="lazy"`; la imagen completa se descarga solo al ampliarla.
- Nunca Base64 en la base de datos: D1 guarda solo id, propietario, pregunta, tamaño y tipo.
- Cuotas: 6 MB por imagen ya comprimida, 300 imágenes y 150 MB por cuenta, entrada máxima 40 MB.
- Huérfanas: al guardar una nota se borran (R2 y D1) las imágenes de esa pregunta que la nota ya no referencia, pasada una hora de gracia; al borrar la nota se borran todas.
- Solo notas privadas: los comentarios públicos aceptan texto y enlaces.

## Notas y biblioteca

- Todo va por `uid` autenticado; ninguna consulta devuelve datos de otra cuenta.
- Conflictos entre dispositivos: cada guardado lleva la versión que vio el editor; si otro dispositivo guardó después, el servidor responde 409 y la persona elige «Usar esa versión» o «Conservar la mía».
- Borradores: el texto sin enviar se guarda en `localStorage` por cuenta y pregunta y se recupera al volver.
- Autoguardado con espera de 1,2 s, solo si hay cambios; también al salir del campo y al ocultar la pestaña. Sin sondeos en segundo plano.
- Límites: nota de 20 000 caracteres, 5000 notas, 10 000 marcadas, 100 colecciones, 2000 preguntas por colección. Listas paginadas de 30 en 30.
- Borrar una colección solo borra la agrupación.
- Los filtros de Mi biblioteca (especialidad, tema, fuente, fecha) y el buscador se aplican en el dispositivo sobre las preguntas locales: no envían datos de las preguntas al servidor. Filtran lo ya cargado; «Cargar más» trae la página siguiente.

## «Preguntas marcadas» existentes

En `main` y en `sites/v185` no hay una sección «Preguntas marcadas». Si v190/v191 añadió una, hay que migrar sus marcas a `question_marks(uid, qid, created)` o enlazarla con Mi biblioteca. Este código no borra ni lee ninguna marca anterior.

## Comentarios públicos (apagados)

Decisión de diciembre de 2026: se publican solo las notas privadas. Los comentarios públicos exigen moderación activa (errores médicos, spam, datos personales), así que el código queda listo pero apagado. La migración 0010 puede aplicarse o no; sin ella y con el interruptor apagado no pasa nada.


- Solo en preguntas universales con id estable: ENAM (`enam-<32 hex>`) y CRIMED (`crimed-2026-…`), regla en `server/public-question.js`. Las preguntas importadas tienen id aleatorio y nunca abren discusión pública.
- La misma pregunta tiene la misma discusión en estudio, repaso rápido (al ver resultados), Mi biblioteca y revisión de duelos terminados.
- Duelos: mientras la persona tenga un duelo abierto que contenga esa pregunta (`ends` en el futuro), `/api/comments` responde 423 al leer o publicar. En la app, la pestaña solo existe en la revisión de un duelo terminado. Limitación: un duelo por correspondencia terminado antes de su plazo mantiene la discusión cerrada hasta `ends`.
- `server/duels.js`: la revisión de un duelo **terminado** incluye ahora `id` de cada pregunta de banco (ENAM o CRIMED) para enlazar su discusión. No cambia preguntas, puntos, monedas ni el desarrollo del duelo.
- Texto y enlaces https (máximo 5); sin imágenes ni HTML. El cliente lo muestra con elementos React, nunca `innerHTML`.
- Respuestas de un nivel; quien responde a una respuesta lo hace al comentario raíz. Al publicar se sigue la discusión.
- Autor: nombre y avatar del perfil social si es visible; si no, el alias de Amigos o «Estudiante». La tarjeta del autor muestra aportes, votos útiles y si es amigo; no expone el perfil privado.
- Votos «útil» únicos por cuenta (clave primaria); no se vota lo propio. Guardar aportes ajenos.
- Reportes: inapropiado, científicamente incorrecto o spam; uno por cuenta. Con 3 reportes de cuentas distintas el comentario se oculta a los demás (el autor lo sigue viendo). La cuenta propietaria puede ocultar o mostrar (`moderate`) y eliminar.
- Antispam: 5 comentarios por minuto, 30 por hora, sin repetir el mismo texto en la misma pregunta durante 10 minutos; entre 2 y 4000 caracteres.
- Edición y borrado solo por el autor (verificado en el servidor). Borrado lógico: si tiene respuestas queda «Comentario eliminado».
- Notificaciones: al responder a un comentario ajeno se crea un aviso; `/api/me` (petición que la app ya hace al iniciar) devuelve el número de no leídos con un `count` indexado. Se ve en «Mi biblioteca» del menú y en la sección «Respuestas». No hay sondeo en segundo plano.
- Paginación de 20; orden por relevancia (útiles, respuestas, fecha), recientes o antiguos.
