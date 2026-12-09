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
