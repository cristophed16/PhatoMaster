# PathoMaster 0.1 — documentación técnica

Aplicación educativa privada. MVP con progreso local en el navegador. No dispone todavía de un ensayo propio de eficacia ni certifica competencia clínica.

## Disponible

Biblioteca de 113 preguntas (63 capítulo 3, 50 capítulo 4) y 17 imágenes conservadas de los archivos aportados. Recuperación escrita, razonamiento, confianza antes de revelar opciones, corrección inmediata, feedback con procedencia, autoevaluación escrita y repetición espaciada real. Examen con opciones visibles y corrección al marcar; no cronometrado ni con corrección diferida al final. Revancha según último error, prioridad a vencidas y alternancia de temas de igual prioridad. Búsqueda, historial, estadísticas, confianza, dificultad, estabilidad, recuperabilidad y próximos repasos.

Importación con previsualización de TXT, texto pegado, CSV y JSON. PDF con capa de texto y DOCX se extraen como texto; las figuras se adjuntan manualmente. No incluye OCR ni DOC antiguo. Duplicados por enunciado normalizado, no análisis semántico. Cada pregunta original y complemento se guardan en campos independientes. Se conserva rawSource antes de la edición de validación.

## Arquitectura

React 19.2 y Vite 7.2.2. Contenido public/pilot.json; motor src/core/scheduler.js; IndexedDB en src/core/storage.js; importadores en importer.js y fileReader.js. Componentes Study, Importer, Library, Insights, Preferences y Evidence. Lucide para iconos. Dependencias fijadas mediante package-lock.json. No se usan servicios de IA para evaluar el razonamiento. No se carga analítica externa.

Base IndexedDB pathomaster-v1, schemaVersion=1, con almacenes state y draft. Escritura transaccional con revisión optimista para impedir sobrescrituras entre pestañas. Nunca borra datos ante un esquema incompatible. Las actualizaciones de interfaz conservan progreso; migraciones de modelo o esquema futuras deben ser explícitas. El estado se guarda al valorar FSRS y el borrador se guarda automáticamente con demora breve. No se garantiza conservar los últimos caracteres ante cierre abrupto antes de guardar el borrador.

## FSRS

Dependencia oficial ts-fsrs 6.0.1, modelo seleccionado explícitamente FSRS-6, pesos predeterminados. Retención inicial .90; rango .80–.97; enableFuzz=false; aprendizaje 1m/10m y reaprendizaje 10m. No optimiza pesos individuales. La biblioteca utiliza otros modelos por defecto, por eso se fija el modelo. Se preservan fechas y registros de revisión. La recuperabilidad se calcula con forgettingCurve del modelo y se registra antes de cada revisión.

Tres resultados separados: exactitud de alternativa, autoevaluación escrita y rating FSRS. Si falla o no recuerda antes de las opciones, Otra vez; si recuerda parcialmente, máximo Difícil. Esta política es una decisión de producto, no una validación independiente. El modo examen mide reconocimiento, no recuperación libre. La retención objetivo es una predicción, no un porcentaje medido ni garantía.

El basal 32/50 (64%) es agregado, sin fecha ni errores individuales; no inicializa dificultad, estabilidad o errores de preguntas particulares.

## Material y procedencia

Fuentes del usuario: Robbins_Cap3_63_Examen_CORREGIDO.html y Robbins_Cap4_50_Con_Imagenes.html. Son adaptaciones anteriores; no se afirma que sus enunciados sean transcripciones literales del libro. Las imágenes incrustadas se conservan sin transformar.

Capítulo 3: explicaciones resumidas previas, sin explicación bibliográfica completa ni análisis individual de distractores. Los faltantes se muestran como no disponibles. Capítulo 4: el campo source se conserva íntegro, pero el archivo lo identifica como extractos. No se presenta como explicación completa del libro. Los complementos y distractores están separados y etiquetados como IA de una versión previa, sin cotejo editorial.

Las letras de opciones se separan para presentación; el texto de origen permanece en rawSource. Las claves 33 y 40 del capítulo 3 se recuperan por letra, porque su descripción de respuesta añade un acrónimo. Las etiquetas de tema y concepto son organización derivada.

## Formatos y respaldo

Texto: separar bloques por ---; opciones A., B.; Respuesta: B; Explicación: texto completo de varios párrafos. Validar siempre el orden extraído de PDF/DOCX y la clave.

JSON: array o {questions:[...]}, con prompt, options (array), answer (índice desde 0). Opcionales: book, chapter, chapterTitle, topic, concept, originalExplanation, addedExplanation, distractors, images (data URL raster), provenance, variantOf. CSV: prompt,A,B,C,answer,originalExplanation,book,chapter,topic,concept; también puede tener options como array JSON.

Respaldo: format=pathomaster-backup, version=1, engine, exportedAt, data. Incluye texto, imágenes, progreso y registros. Se rechazan esquemas/modelos incompatibles o estados corruptos. Restaurar reemplaza el estado tras una confirmación y descarga una copia previa.

Límites: 20 MB por importación, 150 páginas por PDF, 3000 preguntas por lote, 5 MB por imagen y 100 MB por respaldo. Bibliotecas mayores pueden requerir almacenes por registro para mejorar rendimiento.

## Privacidad y offline

Datos en este navegador y origen; sin sincronización entre equipos, ni cifrado independiente con contraseña. Limpiar el navegador o cambiar de dispositivo puede perder el progreso; usar respaldos. No ingresar datos identificables de pacientes. El alojamiento gestiona el acceso privado.

Service worker almacena la aplicación y dependencias locales después de una primera carga completa. Su disponibilidad depende del navegador; el acceso privado puede requerir conexión en una sesión nueva. No se garantiza soporte completo en navegadores internos de apps. La validación offline se documenta aparte de las pruebas del algoritmo.

## Desarrollo y validación

Node >=24. npm ci, npm test, npm run build. Desarrollo con npx vite --host 0.0.0.0. El script dev vacío permite que la vista previa sirva dist, incluyendo el service worker.

Pruebas: integración FSRS contra dependencia oficial para 4 ratings, serialización y revisión posterior, retención configurable y recuperabilidad, políticas de calificación, integridad y procedencia del piloto, parsers, duplicados, respaldo/corrupción, persistencia y conflicto de revisión, borrador. Las comprobaciones UI están en docs/verification.md. Comparar contra la biblioteca verifica integración, no valida científicamente el modelo.

## Evidencia

La página Ciencia y método muestra hallazgo, decisión y límites de cada fuente:
- Yang et al. 2021. https://doi.org/10.1037/bul0000309
- Trumble et al. 2024 (online 2023). https://doi.org/10.1007/s10459-023-10274-3
- Cepeda et al. 2006. https://doi.org/10.1037/0033-2909.132.3.354
- Brunmair y Richter 2019. https://doi.org/10.1037/bul0000209
- Bisra et al. 2018. https://doi.org/10.1007/s10648-018-9434-x
- Pan y Rickard 2018. https://doi.org/10.1037/bul0000151
- Wisniewski et al. 2020. https://doi.org/10.3389/fpsyg.2019.03087
- Butler, Fazio y Marsh 2011 (experimental). https://doi.org/10.3758/s13423-011-0173-y
- Cook et al. 2013. https://doi.org/10.1097/ACM.0b013e31829a365d
- Implementación: https://open-spaced-repetition.github.io/ts-fsrs/guide/scheduler/default-scheduler

## Próximas etapas (no activadas)

Evaluaciones independientes 7/30/90 días, variantes revisadas, transferencia, árbol de dominio, experiencia y logros por retención; OCR y evaluación semántica revisable. Después detective anatomopatológico, laboratorio molecular, reconstrucción fisiopatológica, Feynman, paradojas, guardia y casos integradores. No se atribuyen funciones simuladas a esta versión.

## Sincronización por cuenta

Preguntas, imágenes, intentos, tarjetas y preferencias se sincronizan al abrir, guardar, recuperar conexión y al volver a la pestaña y cada 30 segundos con la app visible. API privada por identidad autenticada; D1 almacena snapshots fragmentados con control optimista de versiones. No se escriben snapshots idénticos. IndexedDB conserva cambios pendientes ante errores. Cada equipo antiguo debe abrir la aplicación con la misma cuenta para enviar su almacenamiento local.

Los intentos se unen por ID y FSRS se recalcula en orden cronológico; las ediciones de preguntas y preferencias usan la fecha más reciente del dispositivo. Relojes incorrectos pueden afectar esa elección. No hay propagación de borrados ni sincronización de sesiones incompletas. Las copias grandes se comprimen: hasta 16 MB comprimidos y hasta 36 MB en JSON UTF-8. Los clientes antiguos siguen admitidos con el formato sin compresión (12 MB). El progreso cuenta con su propio canal privado de sincronización, sin preguntas ni imágenes. Si la biblioteca supera el límite, se conservan los cambios locales y se reintenta sin frenar el progreso. El canal de progreso conserva la última versión; los snapshots completos anteriores se conservan.

Validación: pruebas automatizadas de unión idempotente, repetición FSRS, fragmentación, aislamiento por cuenta y rechazo de versiones obsoletas. La comprobación real entre dos dispositivos autenticados queda pendiente; no se presenta como realizada.
