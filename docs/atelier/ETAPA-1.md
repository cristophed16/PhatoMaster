# Atelier del conocimiento · Etapa 1

Auditoría del repositorio y propuesta artística y de arquitectura. Este documento **no implementa** el sistema: espera aprobación antes de la etapa 2.

- Prototipo navegable: `docs/atelier/prototipo/index.html` (`?v=taller|museo|tienda|ficha`, `&theme=dark`). Datos ficticios.
- Flujo de render: `tools/atelier/maqueta_atlas.py` (Blender 5.3 como módulo de Python).
- Capturas: `docs/atelier/imagenes/`.

## 1. Auditoría

### Banco de errores (`src/core/errorBank.js`)

- No guarda datos propios. Se **deriva** de `data.attempts` y `data.questions` cada vez que se consulta. No existe un segundo banco y el Atelier no debe crearlo.
- Cada fila se identifica por `questionId`, el identificador estable de la pregunta. Una pregunta aparece una sola vez, aunque se haya fallado varias veces (`misses` cuenta las recaídas).
- La fila nace con el primer fallo y **nunca desaparece**. Por eso, el número de filas de una especialidad es exactamente **E** (errores únicos históricos).
- Un fallo nuevo reinicia `streak` a 0 y fija `dueDay` al día siguiente.
- Un acierto limpio (correcto, no parcial, no fallo) solo suma si ocurre en un día igual o posterior a `dueDay`. El acierto del mismo día solo marca `todayRetried`. **El banco ya distingue «práctica inmediata» de «recuperación en otra sesión»**.
- Tras 4 recuperaciones espaciadas (intervalos de 1, 3, 7 y 14 días), `dueDay` pasa a `null`: la pregunta sale de la cola de repaso.
- Los intentos no registran pistas ni comodines: esa función no existe en la app. Las respuestas del repaso rápido sí entran como intentos (`src/core/rapid.js`), con la clave oculta hasta el final. **Los duelos no generan intentos locales**, así que sus fallos no llegan al banco.

### Especialidades (`src/core/specialtyMastery.js`)

- `specialtyOfQuestion` asigna cada pregunta a una de las **13 especialidades** de `SPECIALTY_TRACKS` según el título del capítulo. Una pregunta sin coincidencia queda sin especialidad.
- **No existe Cirugía**, ni un grupo «Otras». Las preguntas de cirugía, traumatología, oftalmología, etc. no tendrían escultura. Hay que decidir (ver §8).

### Monedas y tienda (`src/core/gardenNursery.js`)

- El saldo se calcula a partir del registro `settings.garden`: ingresos (estrellas de estudio y recompensas de duelos) menos recibos de compra.
- Las compras son recibos `{at, price}`. `gardenWallet` los ordena de forma determinista y descarta los que dejarían el saldo en negativo. Esto ya resuelve las **compras concurrentes desde dos dispositivos**: no puede haber sobregiro.
- Precios actuales: plantas de 50 a 350 monedas y fondos a 500. Una sesión de estudio da pocas monedas (las estrellas de la sesión), así que 500 es una meta de semanas.

### Sincronización (`src/core/sync.js`)

- Los intentos se unen por `id`, con duplicados eliminados, y FSRS se recalcula a partir del historial.
- `settings` usa «el último gana» según `settingsUpdatedAt`. La excepción es `settings.garden`, que se **fusiona** (`mergeGardenNursery`) para no perder compras ni ingresos.

## 2. Decisión de arquitectura principal

**El progreso académico y la conservación se derivan del historial de intentos, no se guardan.**

Para cada especialidad, el Atelier recorre los intentos en orden cronológico, con las mismas reglas del banco de errores, y en cada evento recalcula E, S y P. Con ese recorrido obtiene de forma determinista:

- la fase actual;
- la fecha de la primera finalización (el primer momento con E > 0 y P = 0);
- el estado de conservación **con histéresis**, porque se recorre toda la historia y no solo el porcentaje actual;
- las restauraciones completas (cada vez que una obra en mantenimiento vuelve a P = 0);
- la evolución para el gráfico de la ficha.

Ventajas:

- **Sin migraciones ni tablas nuevas**, y sin tocar la sincronización de datos académicos.
- **Idempotente**: dos dispositivos con los mismos intentos calculan exactamente el mismo estado. No puede haber duplicados ni conflictos.
- Si se cierra sesión o se cambia de teléfono, el estado se reconstruye solo.

Límites que hay que aceptar:

- Si se cambian los umbrales, el estado se recalcula con la historia completa. Eso es coherente, pero una obra podría cambiar de estado de conservación. **La fase V nunca se pierde**, porque la primera finalización es un hecho del historial.
- Si una pregunta se elimina del banco, sus errores dejan de contar.

El coste es un recorrido O(n log n) sobre los intentos, el mismo que ya hace el banco de errores. Solo se calcula al abrir el Atelier y se memoriza por versión de los datos.

**Lo único que se guarda es la personalización:**

| Dato | Dónde | Por qué |
|---|---|---|
| Esculturas, materiales, pedestales y escenarios comprados | Recibos dentro de `settings.garden` (mismo monedero) | Las compras deben descontar del mismo saldo y beneficiarse de la protección contra sobregiro. Requiere ampliar `mergeGardenNursery` y `gardenWallet`: **cambio de economía que revisa EDITH**. |
| Escultura y material equipados por especialidad, escenario del museo | `settings.atelier` | Son preferencias; «el último gana» es correcto. |

Nada de imágenes en los datos del usuario.

## 3. Reglas académicas propuestas

### Criterio para «superado» (decisión pendiente)

Para no crear un criterio contradictorio con el banco de errores, propongo reutilizar exactamente sus eventos:

- **Opción A (recomendada).** Superada = al menos una recuperación limpia en un día posterior al último fallo (`streak ≥ 1`). Es el primer repaso que el banco ya programa. Cumple «acierto en una sesión posterior, sin ver la respuesta». El banco sigue programando los repasos siguientes sin cambios.
- **Opción B (estricta).** Superada = completó los 4 repasos espaciados (`dueDay === null`). Terminar una obra tardaría al menos 25 días desde el último fallo.

En ambos casos, un fallo nuevo devuelve la pregunta a pendientes sin aumentar E.

### Fórmula y estados

- E = filas del banco en la especialidad. S = filas superadas. P = E − S. Progreso = S / E.
- E = 0 sin preguntas respondidas: «Aún sin evaluar».
- E = 0 con preguntas respondidas: «Sin errores registrados». Se muestra el bloque, sin declarar la obra terminada.
- Umbrales centralizados en un único módulo: Bloque < 25 %, Silueta < 50 %, Tallado < 90 %, Refinado < 100 % y Obra solo con P = 0.
- La comparación se hace con enteros (`S * 100 >= umbral * E`), para que un 99,9 % nunca se redondee a 100 %.

### Conservación con histéresis

Para cada especialidad terminada, al recorrer el historial:

1. **Impecable** mientras el progreso sea > 90 %.
2. Al bajar a ≤ 90 %, pasa a **Necesita limpieza**.
3. Al bajar a < 50 % (configurable), pasa a **Necesita restauración**.
4. Desde restauración, al volver a ≥ 50 %, pasa a limpieza.
5. Solo vuelve a **Impecable** con P = 0. Cada regreso suma una restauración.
6. Dentro del mantenimiento, la cantidad de polvo es proporcional a P, así que se reduce a medida que se resuelven errores.

El tiempo no ensucia nada. Equivocarse no da monedas ni ventajas, y restaurar tampoco da bonificaciones.

## 4. Dirección artística

El jardín es orgánico, verde, ilustrado y cálido. El Atelier es **mineral, monumental y en penumbra**:

- **Paleta.** Modo claro «Travertino»: suelo `#ebe5da`, muro `#e1d9cb`, tinta `#201c18`, bronce `#7d5530`. Modo oscuro «Museo de noche»: `#11100f`, `#191715`, `#ece4d6` y bronce `#c99a66`. No usa ningún verde del jardín.
- **Tipografía.** *Cormorant* para los títulos y las alegorías, en cursiva. *Marcellus SC* para las placas, como letras de inscripción. Open Sans, que ya tiene la app, para los datos. Las dos primeras tienen licencia libre SIL OFL y se alojarían en la propia app.
- **Composición.** Cada obra vive en un **nicho con arco** de muro de piedra, iluminado desde arriba como en un museo. La placa va debajo, con una línea fina, sin tarjetas ni cajas. En el museo, los arcos son más altos y la luz cae en cono.
- **Materia.** Mármol estilizado de película de animación: volúmenes suaves, sombras blandas, luz cálida principal y contraluz frío.
- **Iconos.** Pequeños y propios: cincel (esculpir), pincel (limpiar) y ojo (contemplar). Una sola acción principal, en la ficha.
- **Movimiento (etapa 6).** Fundidos lentos entre fases, polvo de piedra breve al subir de fase y recuperación del brillo al restaurar. Siempre se muestra al abrir el Atelier, nunca durante una sesión. Con movimiento reducido no hay animación.

## 5. Producción de las esculturas: limitación honesta

**Desde este entorno no puedo esculpir figuras humanas con la calidad de una película de animación.** Instalé Blender y probé a modelar Atlas con primitivas: el resultado es un maniquí sin anatomía. Sirve como maqueta técnica, no como obra. Tampoco pude descargar escaneos 3D libres, porque la red de esta sesión bloquea esos sitios.

Lo que sí está resuelto y probado es **el flujo de producción**. A partir de *un solo modelo final*, el script genera:

1. Las **5 fases**, con la misma cámara, pedestal, escala y luz:
   - bloque irregular del tamaño de la figura;
   - silueta facetada con la mitad inferior aún en bloque;
   - tallado con marcas de cincel;
   - refinado con imperfecciones finas;
   - obra pulida.
2. Los **3 estados de conservación**, con una capa de polvo que se posa en las superficies que miran hacia arriba, sin grietas ni roturas.
3. Placas WebP con fondo transparente, de unos **40 kB** cada una a 640×800.

![Fases](imagenes/fases-atlas-maqueta.webp)
![Conservación](imagenes/conservacion-atlas-maqueta.webp)

Para las obras reales propongo uno de estos caminos (o ambos):

- **A. Escultor 3D.** Un artista modela cada figura final en estilo de animación (ZBrush o Blender) y entrega el archivo. El script genera las fases y los estados. Tiene coste, así que **requiere tu autorización**.
- **B. Escaneos 3D de obras en dominio público, reinterpretados.** El David y la Piedad (Miguel Ángel), El pensador y El beso (Rodin), el Discóbolo, la Venus de Milo, el Laocoonte, la Victoria de Samotracia, etc. Las obras originales están en dominio público, pero **cada escaneo tiene su propia licencia**: hay que verificarla una a una. Se restilizan en Blender (material, luz y proporciones de animación), así que no son fotos recortadas. Atlas, Atenea, Sísifo, Prometeo y Temis no tienen un original único y probablemente necesiten el camino A.

Las capas de polvo pueden producirse como una **máscara reutilizable** por escultura y mezclarse en el navegador, en lugar de tres imágenes completas.

Peso estimado del catálogo completo: 55 obras × 5 fases × unos 40 kB, es decir, **11 MB en el servidor**. Nada se precarga: se descarga solo la fase visible, y la alta resolución solo al ampliar.

### Actualización: cuerpo humano libre (MakeHuman, CC0)

Con acceso a `files.makehumancommunity.org`, el flujo usa el cuerpo muscular de MakeHuman, publicado como dominio público (CC0). Un esqueleto propio lo coloca en la pose de cada obra y se le añaden los elementos escultóricos. Atlas ya tiene sus 5 fases y sus 3 estados de conservación con anatomía real:

![Atlas, fases](imagenes/fases-atlas-makehuman.webp)
![Atlas, conservación](imagenes/conservacion-atlas-makehuman.webp)

Limitaciones: cara y cabello sencillos; los paños (Atenea, Temis) serán más simples que en una talla real. Instrucciones en `tools/atelier/README.md`.

## 6. Interfaz (prototipo)

- **Mi taller.** Cuadrícula simétrica de nichos: 2 columnas en móvil y 4 en escritorio. Cada placa muestra la especialidad, el porcentaje, la fase y los pendientes. Debajo hay una acción pequeña que cambia con el estado: Desbastar, Dar forma, Esculpir, Pulir, Limpiar o Contemplar. Las especialidades sin evaluar o sin errores aparecen atenuadas. Se puede ordenar por pendientes.
- **Ficha.** Obra grande y alegoría. Las 5 fases con la actual marcada. Un registro académico en líneas finas. Una aclaración: «superados» no es la tasa de aciertos, y terminar no certifica toda la especialidad. Una sola acción principal: *Esculpir · N preguntas*.
- **Mi museo.** Arcos altos con luz cenital. Primero las obras terminadas y después la colección. Indica «Adquirida no significa terminada».
- **Adquisiciones.** Catálogo por colecciones con filtros en texto, sin colores comerciales. Cada obra muestra su vista previa, alegoría, miniaturas de las 5 fases y precio. Prometeo y Temis aparecen como «En validación» y no se pueden comprar hasta tener su arte definitivo.

![Taller móvil](imagenes/taller-light-390.webp) ![Taller oscuro](imagenes/taller-dark-390.webp) ![Ficha](imagenes/ficha-light-390.webp) ![Museo oscuro](imagenes/museo-dark-390.webp) ![Tienda](imagenes/tienda-light-390.webp)

## 7. Plan de etapas (cada una en su PR)

2. **Arquitectura académica.** Módulo puro `src/core/atelier.js` (recorrido, fórmula, umbrales, histéresis), sin interfaz, con pruebas de los 45 casos que se puedan automatizar: 99,9 %, exactamente 90 %, recuperar el 95 %, recaídas, sin duplicados, permanencia de la fase V, etc.
3. **Interfaz funcional.** Mi taller, Mi museo y ficha dentro de «Mi progreso», en un fragmento cargado bajo demanda. Las sesiones dirigidas reutilizan `errorBankQueue` filtrado por especialidad.
4. **Economía y personalización.** Recibos en el monedero, equipamiento, materiales y escenarios. Precios propuestos para revisión de EDITH: esculturas de 400 a 900 según su complejidad, materiales 300, pedestales 200 y escenarios 500.
5. **Catálogo por colecciones**, a medida que llegue el arte definitivo.
6. **Animaciones, accesibilidad y rendimiento.**

## 8. Decisiones que necesito

1. ¿Criterio A o B para «superado»?
2. ¿Qué hacemos con las preguntas sin especialidad (cirugía, traumatología, oftalmología…)? ¿Añadimos especialidades (lo revisa EDITH, porque afecta a los logros) o un espacio «Otras especialidades» solo en el Atelier?
3. ¿Qué camino seguimos para producir el arte: escultor (A), escaneos libres (B) o ambos? Para B necesito que permitas el acceso de red a los repositorios de escaneos.
4. ¿Apruebas la dirección visual (nicho con arco, travertino y museo de noche, Cormorant y Marcellus)?
