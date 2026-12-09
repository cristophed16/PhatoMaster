# Capa de estudio colaborativo (notas, Mi biblioteca, comentarios)

Módulos aislados: si fallan o se apagan, el estudio, FSRS, los bancos, los duelos y la sincronización siguen igual. No modifican `sync_*`, `duels`, `profiles` ni el banco.

## Interruptores

| Ámbito | Cómo apagar | Efecto |
| --- | --- | --- |
| Todo el despliegue, notas y biblioteca | variable `STUDY_NOTES=off` | `/api/notes` responde 503 `collab-off`; el cliente oculta la pestaña «Mis notas» durante la sesión |
| Todo el despliegue, comentarios | variable `QUESTION_COMMENTS=off` | `/api/comments` responde 503 `collab-off`; se oculta «Comentarios» |
| Un dispositivo (soporte) | `localStorage['pm-features']='{"notes":false,"comments":false,"library":false}'` | oculta la función solo ahí |
| Página anfitriona | `window.__PM_FEATURES__={...}` | igual que el anterior para todos |

Valores por defecto en `src/core/features.js`: notas, comentarios y biblioteca activos; imágenes de notas apagadas.

## Migraciones

- `drizzle/0009_study_notes.sql`: `question_notes`, `question_marks`, `study_collections`, `study_collection_items`, `note_images`. Solo tablas e índices nuevos (`IF NOT EXISTS`); no altera tablas existentes ni datos.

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
