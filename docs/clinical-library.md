# Biblioteca cl�nica privada

La p�gina Pase de visita admite una biblioteca jer�rquica Libro  cap�tulo  caso. No incluye transcripciones del libro de Samy Azer: la ficha bibliogr�fica se introduce con el material que el propietario aporte. No se descarga ni copia contenido desde ClinicalKey.

## Importar

1. Inicia sesi�n y abre **Pase de visita**.
2. Completa libro, autor, editorial, a�o, �ndice del libro y cap�tulo.
3. Selecciona un PDF con capa de texto, DOCX, TXT, Markdown o JSON; tambi�n puedes pegar el caso y a�adir im�genes.
4. Revisa la vista previa, los campos no reconocidos y los posibles duplicados antes de guardar.
5. Verifica manualmente cifras, unidades, orden de secciones y pies de figura. El detector no completa datos cl�nicos.

JSON: un objeto o una lista de objetos con `title`, opcional `patientAffiliation`, `sections` (claves `presentation`, `affiliation`, `chiefComplaint`, `timeline`, `history`, `exam`, `labs`, `imaging`, `questions`, `differential`, `diagnosis`, `treatment`, `evolution`, `discussion`, `references`) e `images` como URL de datos raster aportada por el usuario. Metadatos de libro admitidos: `book`, `author`, `publisher`, `year`, `index`, `chapter`, `chapterTitle`. No se admiten enlaces remotos como im�genes.

## Almacenamiento y l�mites

Los casos y sus notas se guardan en una base IndexedDB separada por perfil en el dispositivo actual, no se incluyen en la sincronizaci�n de preguntas y no se env�an a servicios de IA. La limpieza del almacenamiento del navegador puede borrar la biblioteca; no hay respaldo/transferencia entre dispositivos en esta entrega. La aplicaci�n exige iniciar sesi�n antes de abrir el perfil, pero el texto local no cuenta con cifrado de extremo a extremo.

PDF con texto y DOCX se procesan con los extractores existentes. No hay OCR para p�ginas escaneadas, lector EPUB, extracci�n fiable de figuras o interpretaci�n sem�ntica. Esas secciones requieren revisi�n manual. Para un EPUB sin restricciones, convierte/exporta las p�ginas autorizadas a PDF con texto o aporta el texto en Markdown/TXT.

## Modos

- **Lectura:** secciones originales en orden cl�nico.
- **Pase de visita:** revela una secci�n por avance y registra respuesta libre y confianza.
- **Discusi�n docente:** notas propias y anotaciones complementarias/evidencia en campos separados. No integra IA; no se transmite contenido cl�nico.

El progreso local admite No iniciado, En progreso, Completado, Pendiente de repaso y Dominado, m�s respuestas y confianza por etapa. A�n no alimenta FSRS, banco de errores por concepto, estad�sticas del servidor, retenci�n ni Jard�n. Antes de conectar esos mecanismos debe a�adirse una integraci�n de eventos que almacene �nicamente identificadores de concepto y resultados, sin copiar el texto editorial al banco sincronizado.

## Privacidad del repositorio

No guardes PDF, texto de casos, im�genes editoriales, exports ni datos de pacientes en Git. Solo esquema de datos, parsers sin fixtures editoriales y esta documentaci�n pertenecen al repositorio.

