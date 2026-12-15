# Órbita del visor ampliado de Mi museo

Cada obra con órbita tiene en `public/atelier/<id>/` una escena horneada (`orbita.glb`) y sus cámaras
(`orbita.json`). La tabla de color compartida es `public/atelier/orbita-lut.png`. El visor
(`src/components/atelierOrbit.js`) solo mueve la cámara alrededor de la escultura, como máximo 10° en total.

## Producir la escena de una obra

Requisitos: el módulo `bpy` oficial de Blender (Python 3.13) y Node con `@gltf-transform/cli` y `playwright`.

1. Hornear la iluminación de Cycles de la obra final (mismo encuadre, luces y transformación de color que `render.py`):

   ```bash
   python bake.py -- <escaneo.stl> out 400 128 "<opciones de la obra>" <id> '<encuadres json>' 300000
   ```

   `<opciones de la obra>` y los encuadres (`tz`, `fh`, `asp`, `el`) son los mismos que se usaron para `detalle.webp`
   y `retrato.webp` (ver `build_assets.py`). Escribe `out/<id>.glb` (colores por vértice en coma flotante:
   radiancia difusa de la escultura, radiancia difusa + brillo del escenario y visibilidad de las luces clave y
   contraluz para el brillo especular en tiempo real) y `out/<id>.json`.

2. Comprimir:

   ```bash
   npx gltf-transform meshopt out/<id>.glb out/<id>-m.glb --level high --quantize-position 14 --quantize-normal 10 --quantize-color 12
   ```

3. Comprobar los bordes del anillo de 10° (servir esta carpeta en `http://localhost:8731` y copiar `out/<id>.json` como `out/<id>-m.json`):

   ```bash
   node encuadre.cjs <id> <detalle|retrato>
   ```

   Si la obra toca un borde en el límite, se guarda en la cámara `orbitZoom` (alejamiento suave y continuo,
   proporcional al ángulo, con 0,02 de margen). De frente el encuadre no cambia.

4. Copiar `out/<id>-m.glb` a `public/atelier/<id>/orbita.glb`, el JSON (sin `vertices`/`triangles`) a
   `orbita.json` y añadir el id a `ATELIER_ORBIT` en `src/core/atelierCatalog.js`.

## Tabla de color

`python lut.py -- out/orbita-lut.png` renderiza una rejilla de radiancias con la misma gestión de color que
`render.py` (en el Blender usado, Filmic sin look, exposición −1,6) y la guarda volteada (fila = verde,
columna = rojo + 33 × azul, dominio log2 de −12 a +10 EV). Debe generarse por render: `save_render` de una
imagen no aplica la transformación igual que el render.

`visor.html` compara lado a lado la imagen publicada con la escena en tiempo real (`?id=&f=&ax=&ay=`).
