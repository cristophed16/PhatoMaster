# Sistema de diseño de PathoMaster

El verde del producto identifica acciones y navegación. El bronce y el oro pertenecen a las recompensas. El perfil combina papel cálido (#faf7ef), tinta (#182d28), texto secundario (#4c5d55), línea (#c9cfc1) y verde de acción (#1d5649). En oscuro usa pizarra verde (#182723), tinta marfil (#eeefe4), texto secundario (#b8c8bd), línea (#40564d) y verde claro (#a1d7c2). Las piezas de colección conservan sus colores en ambos temas.

- **Tipografía.** Serif del sistema de PathoMaster para la identidad y los títulos de sección. Sans de la aplicación para lectura y controles, con cifras tabulares para métricas.
- **Escala.** Módulo de 4 px con pasos de 8, 12, 16, 24, 32 y 48 px. Texto funcional desde 14 px, cuerpo desde 16 px y titulares de identidad entre 32 y 56 px.
- **Composición.** Portada, identidad y registro forman una unidad. La vitrina sigue debajo, con una jerarquía independiente. Las listas usan divisores antes de recurrir a superficies separadas. Las siguientes áreas deben conservar el orden de lectura correspondiente a su tarea.
- **Iconografía.** Mantener la familia lineal existente en acciones. Usar geometría grabada, siluetas y esmalte para piezas de colección. Las etiquetas textuales comunican el significado de los iconos.
- **Material.** La interfaz general usa vidrio translúcido sobre una luz ambiental fija (ver `src/glass.css`); el texto largo se apoya en vidrio denso. Papel mate para texto en las piezas de perfil, metal para bordes de recompensas y esmalte para portadas. Filetes de 1 px, esquinas contenidas y una sombra de contacto bajo la portada. El ornamento permanece dentro de las piezas.
- **Rareza.** Inicial usa un sello sencillo, Bronce un aro, Plata un doble contorno, Oro un perfil facetado, Élite un facetado con grabado y Especial una silueta propia. Cada pieza conserva la rareza del catálogo y la muestra por escrito.
- **Estados.** En transición, conservar el ancho del control y el foco. Usar texto e icono para bloqueo, éxito y error. Los controles principales del perfil tienen un objetivo de 44 px y foco destacado. La navegación y el diálogo conservan controles nativos.
- **Responsive.** Desde 720 px de ancho disponible, identidad y registro comparten fila. Debajo se apilan en orden de lectura. Las vitrinas pasan de tres piezas a una según su contenedor.
- **Accesibilidad.** Probar teclado, zoom, contraste claro y oscuro, movimiento reducido y colores forzados. Los SVG ornamentales quedan fuera del árbol accesible. Ver las reglas de movimiento en MOTION_GUIDELINES.md.

## Portada de perfil

La portada reúne la identidad y el arte en un mismo plano. Usar tinta marfil #faf4e2, texto secundario #ccdbcc y latón #e4ca89 sobre una base oscura. El nombre admite hasta 4.75 rem en escritorio. El grabado propio se aplica a las cuatro variantes base y a sus muestras de edición. Las ilustraciones especiales ocupan el mismo espacio cuando se equipa una portada. En móvil se reserva una zona ilustrada arriba y se sitúa la identidad sobre el tramo inferior de la placa. Las métricas y las acciones usan superficies de papel.
