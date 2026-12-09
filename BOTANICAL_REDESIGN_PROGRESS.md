# Rediseño botánico del vivero y del jardín

Rama: `feature/botanical-art-redesign` (desde `c030341`; integra `main` hasta `bb09265`, PR #12 y #13). Estado: **lista para revisión de EDITH, con defectos menores pendientes** (ver «Pendiente»).

## Qué cambió

El renderizador anterior (`GardenBotanicalEdition`, `GardenBranch`, `GardenCollectorTree`, `garden-woody-plates`, `garden-branch.css`) se sustituyó por un motor SVG procedimental en `src/components/botanical/`:

| Archivo | Función |
| --- | --- |
| `geom.js` | Curvas Catmull-Rom, splines por longitud de arco, cintas con grosor variable (base ensanchada, estrechamiento, luz y sombra), perfiles de hoja paramétricos (lanceolada, ovada, cordada, espatulada, acicular…, con dentado, ondulación, torsión y asimetría). |
| `kit.jsx` | API de especie: `limb` (tronco o tallo con corteza, pelos y sombreado), `leaf`, `part`, `base`; orden de profundidad y clases de animación. |
| `pot.jsx` | Macetas con perspectiva, borde, pared interior, sustrato con textura (guijarros, musgo, corteza, arena), labio frontal sobre la planta y decoración propia de cada especie. |
| `species/*.jsx` | 23 especies, cada una con su arquitectura, paleta, maceta, semilla, fases y animación ambiental. |
| `BotanicalPlant.jsx` | Composición, caché de escenas, recorte de la planta por el cuerpo de la maceta, observador de visibilidad. |
| `botanical.css` | Animaciones orgánicas (balanceo local de hojas y ramillas, brillo, parpadeo de brasas, caída de pétalos, partículas) y entrada de crecimiento. |

`GardenPlant.jsx` conserva su interfaz (`id`, `stage`, `animate`) y añade `ambient`. Los identificadores de especie, la economía, las compras, FSRS, las reglas de maduración y la sincronización no se tocaron: `src/core/*` no tiene cambios.

### Reglas respetadas

- Fases: 0 sin sembrar (semilla en el sustrato), 1 brote, 2 crecimiento vegetativo, 3 capullos o primera floración, 4 adulto/fruto. Completar un banco sigue dejando la planta en la fase 3; la 4 depende del repaso de maduración existente. El girasol muestra capullos en la fase 3 y cabezas abiertas solo en la 4 (`data-sunflower-head`, prueba existente).
- No se inclina ni rota la planta completa: tronco y maceta son estáticos; se animan hojas, ramillas, flores y partículas.
- La sed se indica solo con la gota, como fijó EDITH en `main` (#12, #13): la planta se dibuja igual con o sin riego pendiente. Una primera versión de esta rama dibujaba hojas caídas y tonos de paja; se retiró al integrar `main`.
- `prefers-reduced-motion`: sin animaciones; pétalos y partículas ocultos.

## Especies

Todas implementadas y revisadas visualmente (fases 0–4, tema claro y oscuro, tarjeta y detalle).

| Especie | Id | Dirección artística |
| --- | --- | --- |
| Tomatera | `tomato` | Tallo en zigzag con pelos glandulares, tutor de bambú, hojas compuestas, racimos de flores amarillas y frutos en maduración del verde al rojo. |
| Fresa | `strawberry` | Roseta trifoliada dentada, estolón que cae por el borde, frutos con aquenios colgando fuera de la maceta. |
| Lavanda | `lavender` | Matas grisáceas de hojas lineales, espigas con verticilos, abeja en el ambiente. |
| Girasol | `sunflower` | Hojas cordadas que cuelgan, capullos con brácteas, cabeza principal con flores liguladas y disco en espiral, dos cabezas laterales. |
| Arándano | `blueberry` | Cañas leñosas rojizas, flores en urna, racimos de bayas con pruina. |
| Tulipán granate | `tulip` | Hojas glaucas acanaladas, copas de seis tépalos con interior oscuro. |
| Iris cobalto | `iris` | Abanico de hojas ensiformes, caídas con barba amarilla y estandartes erguidos. |
| Aloe de coral | `aloe` | Roseta carnosa con dientes y manchas, escapos con racimos tubulares. |
| Planta de jade | `jade` | Tronco grueso de suculenta, cinco brazos, hojas en cuchara con borde rojizo, flores estrelladas. |
| Olivo | `olive` | Tronco retorcido y hueco, hojas plateadas estrechas, aceitunas del verde al negro. |
| Dalia carmesí | `dahlia` | Flores pompón de pétalos en capas, hojas pinnadas, tutor. |
| Buganvilla | `bougainvillea` | Guiada en un aro, brácteas fucsia con flor blanca central. |
| Camelia de porcelana | `camellia` | Arbusto de hojas lustrosas, flores dobles rosadas en macetero de porcelana azul y blanca. |
| Jacarandá | `jacaranda` | Tronco esbelto, follaje bipinnado plumoso, panículas lilas. |
| Hortensia celeste | `hydrangea` | Varas con hojas aserradas, cabezas de florecillas de cuatro sépalos. |
| Magnolia rosada | `magnolia` | Ramaje gris abierto con flores en copa antes que las hojas. |
| Arce de cobre | `copper-maple` | Estilo bonsái, hojas palmeadas cobrizas con sámaras. |
| Ginkgo dorado | `ginkgo` | Abanicos bilobulados, verdes en crecimiento y dorados en la madurez. |
| Baobab esmeralda | `baobab` | Tronco en botella, copa en ramas cortas, flores colgantes blancas. |
| Ceibo coral | `ceibo` | Tronco sinuoso, hojas trifoliadas, racimos de flores coral en quilla. |
| Sauce de plata | `willow` | Tronco arqueado, cortinas de ramillas con hojas estrechas plateadas, amentos. |
| Bonsái lunar | `moon-bonsai` | Pino en almohadillas de nube, flores luminosas, luna creciente. |
| Fénix de otoño | `phoenix` | Ramas como plumas de fuego, grietas de brasa en el tronco, resplandor y chispas. |

## Revisiones visuales

Herramientas: `tools/garden-gallery/` (galería por especie y fase, rejilla de catálogo, `shoot.mjs`) y `app-fixture.cjs` (la app real con un perfil sintético en IndexedDB y API simulada; no usa datos de cuentas reales).

1. **Ronda 1 — especie por especie, ampliada.** Defectos corregidos: macetas demasiado grandes y anillo negro en el sustrato; hojas triangulares, peciolos en escuadra y cabezas laterales «en brazos» del girasol; fresas centradas sobre la tierra; sombras grises de la tomatera; hojas plegadas y brazos cruzados del jade; motivos de maceta que se leían como caras o corazones (camelia, ginkgo); ramillas finas y flores en bulbo del baobab; hebras puntiagudas del sauce; luna invisible; plántula de ginkgo dorada; corteza visible a través de la maceta (recorte por el cuerpo de la maceta).
2. **Ronda 2 — catálogo completo a tamaño de tarjeta** (fases 3 y 4, claro y oscuro) y app real. Rendimiento: 11 fps con todas las hojas animadas; se limitó la animación ambiental a la planta enfocada o en detalle y a una de cada tres hojas (49 fps escritorio, 52 fps móvil).
3. **Ronda 3 — fases 1–2, marchitez y encuadre.** La marchitez apenas se distinguía: filtro de color de paja solo sobre la planta. Los brotes medían ~10 % del marco: se muestran a 1,45× desde el punto de siembra. Ceibo con racimos en bloque: racimos abiertos sobre raquis. Sauce con muñones grises en las hebras: hojas desde el arranque. Luna creciente que se dibujaba como un trazo: arcos corregidos. Comparativa antes/después: las plantas nuevas ocupaban menos marco que las antiguas; `viewBox` ajustado a `12 0 108 116` (≈22 % más grandes, sin recortes medidos con `getBBox`). Ficha de detalle en móvil: el selector de planta quedaba cortado («Lava»); ahora ocupa todo el ancho.
4. **Integración con `main`.** Se adoptó la regla de EDITH (sin cambios de dibujo por sed). Su prueba de regresión, que compara dos renderizados de cada especie y fase, reveló tres especies con tamaños de hoja aleatorios calculados al pintar (arce, ginkgo, fénix): ahora se calculan una vez. También apareció un color inválido (`#321dNaN`) en el sustrato y bordes de varias macetas porque el mezclador no admitía colores de tres cifras (`#000`): corregido. Nueva prueba `tests/garden-botanical-render.test.js`: 23 especies × 5 fases sin `NaN` y con salida estable.

Capturas: `docs/botanical-redesign/before/`, `after/` (filas por especie y hojas de catálogo `_catalog-stage1..4.png`), `compare/` (antes y después por especie) y `app/` (móvil, tableta).

## Pruebas

| Prueba | Resultado |
| --- | --- |
| `npm test` | 211/211 (incluye la prueba de EDITH sin cambios por sed y la nueva prueba de render) |
| `npm run build` | Correcto. Bundle principal 846,9 kB (273,4 kB gzip) frente a 786,8 kB (256,3 kB gzip) en la rama principal: +17 kB gzip. |
| App a 320, 390, 768 y 1280 px | Sin errores de página ni desbordamiento horizontal. Jardín, vivero y detalle se muestran. |
| Rendimiento (Chromium sin interfaz, 47 plantas, ~36 000 nodos SVG) | 49–58 fps con animación; 61 fps con movimiento reducido; primer render del jardín 1,2–1,6 s. |
| Movimiento reducido | Sin animaciones, sin pétalos ni partículas. |
| Recompensas de sesión (`SessionGardenRewards`) | Usa el mismo `GardenPlant`; revisado por código, **no capturado en una sesión real**. |

## Puntuación (1–10)

Criterios: R ramas y troncos · A anatomía · S silueta · C color · V volumen · O originalidad · M animación · F fases · L legibilidad pequeña · K atractivo coleccionable. Basada en las capturas de `after/` y `app/`. La animación se valoró en Chromium sin interfaz y no en dispositivos reales, por eso ninguna supera el 8.

| Especie | R | A | S | C | V | O | M | F | L | K |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tomatera | 8 | 9 | 9 | 9 | 8 | 8 | 7 | 9 | 9 | 8 |
| Fresa | 8 | 9 | 8 | 9 | 8 | 8 | 7 | 8 | 8 | 8 |
| Lavanda | 8 | 8 | 9 | 9 | 8 | 8 | 8 | 7 | 9 | 8 |
| Girasol | 8 | 9 | 9 | 9 | 8 | 8 | 7 | 9 | 9 | 9 |
| Arándano | 8 | 8 | 8 | 9 | 8 | 8 | 7 | 8 | 8 | 8 |
| Tulipán granate | 8 | 8 | 9 | 9 | 8 | 7 | 7 | 8 | 9 | 8 |
| Iris cobalto | 8 | 9 | 9 | 9 | 8 | 8 | 7 | 8 | 9 | 9 |
| Aloe de coral | 8 | 8 | 8 | 8 | 8 | 8 | 7 | 8 | 8 | 8 |
| Planta de jade | 8 | 8 | 8 | 8 | 8 | 8 | 7 | 8 | 8 | 8 |
| Olivo | 9 | 9 | 9 | 8 | 8 | 8 | 7 | 8 | 8 | 8 |
| Dalia carmesí | 8 | 8 | 8 | 9 | 8 | 8 | 7 | 8 | 9 | 8 |
| Buganvilla | 8 | 8 | 9 | 9 | 8 | 9 | 7 | 8 | 9 | 9 |
| Camelia de porcelana | 8 | 8 | 8 | 9 | 8 | 8 | 7 | 8 | 8 | 9 |
| Jacarandá | 9 | 8 | 9 | 9 | 8 | 8 | 7 | 8 | 8 | 8 |
| Hortensia celeste | 8 | 8 | 9 | 9 | 9 | 8 | 7 | 8 | 9 | 9 |
| Magnolia rosada | 9 | 8 | 8 | 9 | 8 | 8 | 7 | 8 | 8 | 8 |
| Arce de cobre | 9 | 8 | 9 | 9 | 8 | 8 | 7 | 8 | 9 | 9 |
| Ginkgo dorado | 8 | 9 | 9 | 9 | 8 | 9 | 7 | 9 | 9 | 9 |
| Baobab esmeralda | 8 | 8 | 9 | 8 | 9 | 9 | 7 | 8 | 9 | 9 |
| Ceibo coral | 9 | 8 | 8 | 9 | 8 | 8 | 7 | 7 | 8 | 8 |
| Sauce de plata | 8 | 8 | 9 | 8 | 8 | 9 | 8 | 7 | 8 | 9 |
| Bonsái lunar | 9 | 7 | 9 | 9 | 7 | 9 | 8 | 7 | 9 | 9 |
| Fénix de otoño | 9 | 7 | 9 | 9 | 8 | 9 | 8 | 8 | 9 | 9 |

**El objetivo de 9 en todos los criterios no se alcanzó.** Los motivos de rechazo del encargo (ramas como líneas, troncos sin volumen, especies indistinguibles, crecimiento solo por escala) ya no se observan en las capturas. Las notas de 7 se explican en «Pendiente».

## Pendiente

1. **Animación (M):** no se grabó vídeo ni se probó en un teléfono real. Falta validar en iOS/Android la suavidad del balanceo y de la caída de pétalos.
2. **Diferencia entre fases 3 y 4** en árboles singulares (ceibo, sauce, bonsái lunar): la fase 4 añade flores o luz, pero la arquitectura apenas cambia.
3. **Bonsái lunar:** las almohadillas de follaje son elipses superpuestas; mejorarían con agujas en mechones.
4. **Fénix y bonsái** tienen anatomía fantástica (A=7) que puede refinarse.
5. **Lavanda en fase 2** es baja y se lee poco en tarjeta.
6. **Ilustración de la cabecera del jardín** (`GardenScene`): sigue siendo el dibujo vectorial anterior.
7. **Recompensas de sesión:** capturar el componente en una sesión de estudio real.
8. **Coste de nodos:** el vivero renderiza 23 plantas aunque esté cerrado (~36 000 nodos SVG en total). Se podría montar solo al abrirlo.

## Para continuar en otra sesión

```bash
npx vite --host 127.0.0.1 --port 5199 --strictPort
```

```bash
Q="zoom=1&st=1,2,3,4,w" node tools/garden-gallery/shoot.mjs /tmp/shots ceibo,willow 1400
```

```bash
Q="grid=4&cols=8&size=8rem" node tools/garden-gallery/shoot.mjs /tmp/grid "" 1400
```

```bash
DPR=2 node tools/garden-gallery/app-fixture.cjs /tmp/app 390 844
```

Parámetros de la galería: `only`, `size`, `animate=1`, `theme=dark`, `zoom=1`, `st=1,2,3,4,w`, `grid=<fase>`, `cols`, `w=1`.

## Segunda intervención artística · 9 de diciembre de 2026

La revisión partió de las 23 comparativas de la rama y volvió a renderizar las cinco fases de las 23 especies. Las dos rondas usaron Chromium y perfiles aislados. La primera sirvió para contrastar siluetas y encuadre. En la segunda se afinó la lectura del fénix, el sauce, las agujas del bonsái y la cabecera a tamaño móvil.

Las diferencias entre fases 3 y 4 se leen por estructura y madurez. El ceibo joven conserva capullos y una copa más recogida. El adulto ensancha la corona y abre racimos. El sauce joven deja ver más tronco bajo cortinas cortas. El adulto alarga, aclara y densifica las ramas colgantes. El bonsái pasa de cuatro pisos de follaje a cinco, con ramificación secundaria, agujas en abanico y floración blanca.

| Especie | Lectura en la revisión independiente |
| --- | --- |
| Tomatera | Tutor, tallo en zigzag y racimos se leen por separado. La estructura sigue identificable a tamaño de tarjeta. |
| Fresa | Roseta y estolón definen la silueta baja. El rojo de los frutos colgantes permite localizar la madurez con rapidez. |
| Lavanda | La fase 2 tiene tallos más altos y hojas opuestas visibles. Las fases posteriores conservan espigas de distinto tamaño y densidad. |
| Girasol | El disco y la posición de las cabezas dominan el adulto. Los capullos de fase 3 siguen cerrados. |
| Arándano | Las ramas rojizas se distinguen del follaje azul verdoso. La pruina aporta un plano de luz discreto al fruto. |
| Tulipán granate | El adulto se reconoce por tres copas elevadas sobre hojas basales. En el brote, prima la lectura de la maceta. |
| Iris cobalto | Las flores crecen por encima del abanico basal. Las barbas amarillas permanecen visibles en la rejilla pequeña. |
| Aloe de coral | El contraste entre roseta dentada y escapos verticales evita confundirlo con las demás suculentas. |
| Planta de jade | Hojas gruesas y tronco bifurcado mantienen el peso visual del adulto. Las flores claras acentúan la punta de cada rama. |
| Olivo | Corteza, torsión y hojas estrechas sostienen su identidad incluso en la fase sin fruto. |
| Dalia carmesí | Las cabezas tienen una lectura radial compacta. Tres alturas separan las flores y evitan una masa uniforme. |
| Buganvilla | El aro forma parte de la silueta y permite distinguir brácteas, hojas y soporte. |
| Camelia de porcelana | El contraste entre hojas oscuras, rosas y esmalte azul separa copa y maceta. |
| Jacarandá | El tronco delgado sostiene la copa más liviana de los árboles florales. Los bordes lilas dan ritmo a la silueta. |
| Hortensia celeste | Las cabezas redondas se distinguen por separación y textura de sépalos. Los pedúnculos siguen visibles. |
| Magnolia rosada | Las flores en copa conservan aire entre ramas. La fase vegetativa es deliberadamente más escultórica. |
| Arce de cobre | Ramas horizontales y follaje en cobre se distinguen del bonsái lunar. Las sámaras son más legibles en el detalle. |
| Ginkgo dorado | Los abanicos bilobulados son distinguibles en ampliación y su dorado forma la señal dominante de madurez. |
| Baobab esmeralda | La base en botella mantiene el centro de gravedad. La copa baja y las flores colgantes dejan visible el tronco. |
| Ceibo coral | Se abrieron la copa adulta y los racimos maduros. En fase 3 predominan los capullos y queda más hueco entre grupos. |
| Sauce de plata | Las ramillas arqueadas usan hojas alternas con extremos finos. Las cortinas más largas, plateadas y densas identifican al adulto. |
| Bonsái lunar | Los antiguos discos se sustituyeron por mechones de agujas, una capa posterior en sombra y pequeñas ramas de soporte visibles. |
| Fénix de otoño | Alas con plumas primarias y secundarias, cuello, cresta, pico y cola. La postura se construye con ramas y ninguna transformación inclina el árbol. |

La cabecera reutiliza ilustraciones del motor botánico. En escritorio presenta tres especies; en móvil, el ceibo y el bonsái aparecen detrás del grabado de invernadero y dejan espacio al título. El vivero usa la apertura nativa de `details` para montar el catálogo solo mientras se muestra. Las flores cabecean en su inserción, las hojas oscilan en su peciolo y las ramillas colgantes se arquean localmente. Las reglas de crecimiento, sed y compra siguen en los módulos existentes.

Las capturas actualizadas están en `docs/botanical-redesign/after`, `compare` y `app`. La comparación conserva los originales de `before`. La revisión visual refleja Chromium en un entorno aislado. La fluidez y el estado táctil en dispositivos iOS y Android reales quedan pendientes.

### Verificación de la segunda intervención

- `npm test`: 211 pruebas aprobadas. `npm run build`: correcto, con el aviso de tamaño de Vite.
- `app/mobile-recompensa.png` muestra el cierre de una sesión sintética de una pregunta. Se marcó la opción correcta, se guardó el intento y la pantalla de recompensas mostró el avance de semilla a brote y la moneda ganada.
- Vivero en el mismo perfil sintético: 0 plantas montadas al estar cerrado, 23 al abrirlo y 0 al cerrarlo otra vez. En ventanas de 390, 768 y 1280 px la página no desbordó horizontalmente. La prueba móvil sin otros navegadores de captura concurrentes registró 60 fps con el vivero cerrado. Esa cifra mide una sesión local y no se extrapola a teléfonos físicos.
- Para reproducir la captura de recompensas, usar el servidor de Vite y ejecutar `REWARD=1 node tools/garden-gallery/app-fixture.cjs /tmp/app 390 844`. Con Chromium del sistema se puede pasar `CHROMIUM_PATH=/usr/bin/chromium`.

## Viento (rama `feature/botanical-wind`)

- `BotanicalPlant.jsx`: planificador de ráfagas (máximo cinco plantas visibles por ráfaga), flexión de la copa con `feDisplacementMap` y un mapa en degradado vertical (nulo en el sustrato), y hojas desprendidas que copian hojas reales de la parte alta de la copa (`DRIFT`).
- `kit.jsx`: variables `--bp-ga` (amplitud según altura) y `--bp-wd` (retardo según posición, la onda cruza la copa). Una de cada dos hojas aletea.
- `botanical.css`: `bp-gust`, `bp-gust-strand`, `bp-drift`; la animación ambiental se pausa durante la ráfaga.
- Galería: `window.__blow()` dispara una ráfaga para capturas.
- Medido: 13 fps con las 23 especies sacudidas a la vez; con el límite de cinco, 59–60 fps en escritorio y móvil. Movimiento reducido: ninguna ráfaga.
- No verificado: Safari y Firefox (el filtro de desplazamiento es SVG estándar, pero no se probó), teléfonos reales.

## Plantas de especialidad (rama `feature/specialty-plants`)

**Lógica**
- `server/social-profile-shape.js`: `SPECIALTY_TRACKS` (13), `SPECIALTY_TARGET=30`, reglas `esp-<id>` en la serie «Especialidades». `validSocialMetrics` acepta `specialties` opcional (claves conocidas, cada valor ≤ `distinctCorrect`); `preserveSocialMilestones` las combina por máximo.
- `src/core/specialtyMastery.js`: capítulo → especialidad (CRIMED por su título de especialidad), conteo de preguntas distintas acertadas.
- `src/core/gardenNursery.js`: especies `tier:'logro'`, precio 0, `earn`; se poseen al llegar a 30; no se pueden comprar; la parcela de la especialidad las equipa si no hay elección.

**Dibujo**: `src/components/botanical/species/specialty.jsx` (13 especies). Revisión visual: 2 rondas sobre todas las fases, 3 sobre la mimosa.

**Animaciones propias**: clases `bp-bloom`, `bp-pend`, `bp-fold`, `bp-shift`, `bp-trace`, `bp-ripple`, `bp-puff`, `bp-turn` y `bp-twinkle` en `botanical.css`, con la misma condición que el ambiente (planta en foco, visible, sin ráfaga) y desactivadas con movimiento reducido. Medido: 60 fps con una planta en ambiente; las 13 a la vez en la galería bajan a 23 fps, caso que no ocurre en la app.

**Pruebas**: `tests/specialty-plants.test.js` (mapeo, distintas vs repeticiones, 29/30, no comprables, equipado automático, logros y validación del servidor). La prueba de render cubre las 36 especies × 5 fases. `tools/garden-gallery/app-fixture.cjs` comprueba 36 especies en el vivero y una planta de logro ganada.

**Pendiente**
- Revisión de EDITH: toca criterios de logros y métricas (su área).
- Tema oscuro, Safari/Firefox y teléfonos reales sin comprobar.
- Las preguntas de capítulos sin especialidad reconocible (Cirugía, Transversales) no cuentan para ninguna planta.
