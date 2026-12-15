# Publicación de la auditoría integral

## Publicación

- Versión: **v336**.
- Sitio: https://pathomaster-cris.leaflessdell4.chatgpt.site
- Código desplegado: `dcefc6676b23a8e49c3b60fd65653dc5b0896d6c`.
- Despliegue: completado en el proyecto de Sites existente. Se conservó la configuración del proyecto (revisión 42), la autenticación y el binding existentes. No se creó ni cambió una base de datos; no se ejecutaron migraciones.
- No se abrió un pull request ni se fusionó con `main`.

## Revisión académica

Conservé los umbrales solicitados: mínimo de **3 respuestas por nivel**, señal de posible exceso de confianza cuando «Muy seguro» acierta menos de **80 %**, y posible subestimación cuando «Dudé» acierta al menos **70 %**. Son reglas orientativas de diseño, no umbrales validados ni diagnósticos. El mapa oculta porcentajes y evita una conclusión global hasta que hay al menos tres observaciones en cada nivel.

Corregí dos detalles de priorización:

- El banco y la reevaluación consideran errores de alta confianza, incluyendo la confianza numérica heredada (≥80) cuando no hay una valoración categórica válida.
- La sesión intercalada toma el intento más reciente por fecha, no el último elemento del arreglo. Conserva el orden de grupos pedido: fallidas vencidas, vencidas y nuevas; incorpora pares de confusión documentados con al menos dos fallos, exige dos grupos y excluye CRIMED.

No cambié FSRS, sus parámetros, el registro de intentos ni la forma de programar repasos. La confianza solo complementa la priorización. Los diferenciales del Pase de visita permanecen en estado local de sesión y se pueden omitir; no se guardan.

Actualicé la prueba de invitaciones de Duelos para seguir el flujo vigente de Inicio: «Otras formas de estudiar» → «Solo marcar claves». No alteré la lógica de Duelos.

## Verificación

- `npm ci`: completado.
- `npm test`: **436 pruebas aprobadas, 0 fallidas**.
- `npm run build`: completado. Vite mantiene su aviso de chunks mayores de 500 kB (paquete principal ≈1,04 MB y órbita ≈654 kB; la órbita se carga de forma diferida).
- `git diff --check`: sin errores.
- Tras publicar: la página principal respondió HTTP 200; `/atelier/gato-egipcio/orbita.glb` respondió 200 y `/atelier/orbita-lut.png` respondió 200.

No pude realizar la comprobación visual interactiva con una cuenta en móvil/escritorio ni en claro/nocturno: el navegador de esta ejecución no estaba disponible. Por ello quedan sin confirmar manualmente las rutas de interfaz y la persistencia visual de los elementos enumerados en la solicitud.

## Ramas de código

Se creó `sites-v336` para el código público seguro de la versión. No incluye el manifiesto privado `.openai/hosting.json`; además, se omitió una copia interna de `server/enam.js` que contiene identificadores/datos privados. Por esta razón, esa rama no es un espejo byte por byte del árbol interno usado por Sites. El despliegue se generó del árbol interno autorizado, sin publicar esos datos sensibles. No se subieron secretos ni datos personales.
