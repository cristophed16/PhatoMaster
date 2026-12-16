# Estado de PathoMaster

Última actualización: 2026-12-16. Quien termine una tarea actualiza este archivo en su rama.

Antes de fiarte de esta hoja, comprueba las ramas: `git fetch origin && git branch -r | grep -E "sites-v|claude/"`. La rama `sites-vNNN` con el número más alto es el código publicado.

## Publicado

- **v335** (rama `sites-v335`, commit `acba668`): diseño B · Vidrio, Duelos/Perfil/Simulacros en vidrio, Atelier con 13 obras y órbita 3D en Mi museo, repaso rápido nuevo, actividad semanal en Inicio.
- Obras publicadas: crátera, cabeza cicládica y gato egipcio (gratuitas); David, Atenea, Atenea Varvakeion, Venus de Milo, Laocoonte, Marco Aurelio, Hércules, Epicuro, Sócrates y Sejmet.
- Informe de la última publicación de EDITH: rama `publication/atelier-orbita-v335`.

## Esperando a EDITH

- **`claude/auditoria-v335`** (commit `21a9061`): auditoría integral y seis mejoras de aprendizaje, ya integradas sobre la v335. El usuario tiene el prompt para EDITH. Contiene:
  - «Lo que creías saber»: errores con mucha seguridad primero.
  - Mapa de calibración de la confianza en Mi progreso.
  - Sesión intercalada.
  - Diagnósticos diferenciales antes de las opciones en el Pase de visita.
  - Menú «Errores» con Revancha dentro; marcadas desde Mi biblioteca; «Otras formas de estudiar» plegado en Inicio.
  - Carga diferida de Perfil y Amigos/Duelos.
  - Informe completo: `docs/auditoria/AUDITORIA.md`.
  - Prueba que ya fallaba en la v335 sin estos cambios: `tests/duel-notifications-app.test.js` (espera el diálogo antiguo de «Repaso rápido»).
- **`claude/atelier-pensador-medusa`** (commit `0407aad`, sobre la v253): El pensador (Rodin) y Medusa (Bernini). No están en la v335. Si se publican, hay que integrarlas sobre la versión actual y hornear también su órbita 3D.

## Ramas de referencia

- `claude/inspiring-thompson-jriqxo`: origen del Atelier, con las propuestas y respuestas de EDITH (`docs/atelier/`).
- `claude/rediseno-vidrio`: prototipo navegable y capturas del diseño B · Vidrio (`docs/rediseno-b-vidrio/`).
- `claude/auditoria-integral`: la auditoría sobre la v324 (sustituida por `claude/auditoria-v335`).
- `main`: solo llega hasta la primera versión del Atelier (pull request 58). No refleja lo publicado.

## Pendiente

- **Atelier:**
  - Catálogo: 15 de 56 obras con imágenes. Faltan escaneos de Atlas, Sísifo, Prometeo, Temis, El pensador de Zikaras y la mayoría del catálogo.
  - Solo existe el material Carrara; los demás materiales necesitan renders propios.
  - Licencias de los escaneos y datos de las cartelas sin verificar.
  - Los STL están fuera del repositorio: el usuario tiene los originales.
- **Auditoría (propuestas aún no hechas):** «Fragilidad» (aciertos con duda que vuelven como caso nuevo), conectar el juego de Hemostasia con el banco de errores, y consolidar las capas de CSS.
- **Pantallas que aún conservan estilo antiguo** (según la revisión de la v299): Importar, Videojuegos, «La ciencia detrás», pestañas del banco de errores y Ajustes. Comprueba en la v335 antes de tocarlas.
- **Zona horaria de cuenta:** solo se activa si se elige en Ajustes.
- **Sin verificar con cuentas reales:** sincronización entre dispositivos, duelos con servidor, teléfono físico y lector de pantalla.
