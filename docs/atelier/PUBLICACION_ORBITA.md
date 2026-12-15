# Publicación de la órbita 3D del museo

**Versión:** v335  
**Proyecto:** Site existente de PathoMaster  
**URL:** https://pathomaster-cris.leaflessdell4.chatgpt.site  
**Commit desplegado:** `e1d189df844efbcfbcebf8481540120b6f7805a5`

## Publicación

La versión v335 se desplegó en el mismo proyecto de Sites. Se mantuvieron la configuración de autenticación, los bindings y la revisión de configuración de producción. No se creó una base de datos, no se reimportaron datos y no se ejecutaron migraciones.

El cambio incorpora el visor orbital al museo, con carga diferida del bloque 3D. El taller, las fichas y la tienda no recibieron cambios funcionales ajenos al visor.

## Pruebas y compilación

- `npm ci`: correcto.
- `npm test`: 421 aprobadas y 1 fallida de 422.
- La prueba fallida es `tests/duel-notifications-app.test.js`, caso «global solo and group invitations let players pause and resume the same study question». Falla al consultar un elemento nulo (líneas 51/58).
- Se ejecutó la misma suite sobre la base v334 antes de integrar la órbita: 417 aprobadas y la misma prueba fallida. No apareció una nueva falla; las cuatro pruebas nuevas de órbita y las pruebas de renderizado del Atelier pasan.
- `npm run build`: correcto. Vite advierte que el bloque orbital supera 500 kB sin comprimir; se carga de forma diferida y el service worker lo excluye de la caché inicial.

## Recursos publicados

- `/atelier/gato-egipcio/orbita.glb`: HTTP 200.
- `/atelier/orbita-lut.png`: HTTP 200, `image/png`.

Las pruebas de geometría verifican el límite de giro de 10° y el retorno al frente; las pruebas del componente verifican el visor y su alternativa estática.

## Verificación visual y límites

No pude abrir la app en navegador móvil ni escritorio: el entorno informó «Browser runtime unavailable». Por eso no pude comprobar de forma interactiva el gesto de arrastre, el cierre y reapertura desde la interfaz, ni comparar visualmente el taller, ficha, tienda, saldo, jardín, Biblioteca y Duelos después del despliegue. La publicación y las respuestas HTTP de los recursos sí quedaron verificadas.

## Rama de código fuente en GitHub

Se creó [`sites-v335`](https://github.com/cristophed16/PhatoMaster/tree/sites-v335) con los cambios del visor y el código seguro disponible. El control de publicación rechazó el archivo `server/enam.js` al detectar un correo personal y un identificador interno; además, se omitió `.openai/hosting.json` por contener configuración interna. Por ese bloqueo, la rama no es una copia byte por byte del código desplegado. No se subieron esos datos.

