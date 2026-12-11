# Producción de esculturas del Atelier

Scripts de desarrollo, no se ejecutan en la app. Requieren Blender 5.3 como módulo de Python (`pip install bpy`).

1. Descarga el paquete libre de MakeHuman (CC0) y descomprímelo en `tools/atelier/makehuman/` (o indica la carpeta con `MAKEHUMAN_ASSETS`). No se guarda en el repositorio porque pesa 280 MB:
   `https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip`
2. Render de una figura y sus fases:
   `python render_figura.py <carpeta> <muestras> p1,p2,p3,p4,p5,c2,c3,d5 atlas`
   - `p1`…`p5`: fases (bloque, silueta, tallado, refinado, obra).
   - `c2`, `c3`: necesita limpieza y necesita restauración.
   - `d5`: obra en el museo nocturno.
   - Con `TRANSP=1` el fondo es transparente (para la app).

`figuras.py` coloca el cuerpo muscular de MakeHuman en la pose de cada obra con un esqueleto propio y pesos por hueso cercano, y añade los elementos de la escultura (esfera, paño). `maqueta_atlas.py` contiene la escena común (luz, pedestal, cámara), los materiales y la derivación de las fases y del polvo.
