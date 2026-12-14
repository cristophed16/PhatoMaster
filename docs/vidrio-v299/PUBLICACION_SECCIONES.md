# Duelos, Perfil y Simulacros · publicación v324

Sites confirmó el despliegue público de [PathoMaster](https://pathomaster-cris.leaflessdell4.chatgpt.site) el 14 de diciembre de 2026. La base publicada era v323 (`5c706ce`). La versión v324 corresponde a `83ee05eb1a39d9c24c61b7e37d0a034eb2fcf6e5`. La [copia de GitHub](https://github.com/cristophed16/PhatoMaster/tree/sites-v324) omite el manifiesto privado y sustituye el correo del propietario por un marcador. Los otros 663 archivos coinciden byte a byte con los originales.

## Integración

Se integraron los cambios de `22f075e` y `72069d6`. Solo cambiaron `src/vidrio-secciones.css`, `src/main.jsx`, el gráfico semanal de `src/components/MyProfile.jsx`, `DESIGN_CHANGELOG.md` y `VISUAL_AUDIT.md`. Se conservaron las entradas anteriores de los dos documentos.

La base de Sites no incluía `interface.css`. La importación se añadió tras `glass-redesign.css`. Las referencias a `--pm-ease` usan como respaldo la curva del diseño de origen. No se incorporó el resto del rediseño de la rama v299.

Se conservó el proyecto, el dominio, el binding DB y la configuración de autenticación. La revisión del entorno de Sites se mantuvo igual. El servidor compilado coincide con el anterior. El paquete contiene el manifiesto de Sites y la compilación, sin migraciones. No se reimportaron datos.

## Comprobaciones

| Comprobación | Resultado |
| --- | --- |
| `npm test` en v323 y v324 | Las mismas 407 pruebas aprobadas, sin fallos ni omisiones. |
| `npm run build` en ambas versiones | Correcto. Vite avisa del tamaño de algunos paquetes. |
| Perfil con datos aislados | Tres métricas, cuatro enlaces, siete días, barra de actividad y mensaje de semana vacía comprobados. |
| Privacidad con datos aislados | Se activaron los tres interruptores, se guardaron mediante el callback de prueba y se volvió a abrir la vista. Se comprobó también la desactivación. |
| Dominio publicado | HTTP 200 y contenido idéntico a la compilación para el HTML, CSS, JavaScript, servicio sin conexión, módulo del Atelier, fase 5 de David y música de Patio zen. |
| Hoja servida | Se comprobaron las reglas de foco del contenido, vidrio, accesos del perfil, gráfico semanal, privacidad, simulacro y separación superior de la sesión. |

## Límites de la verificación

El navegador compartido falló al iniciarse, incluso tras reiniciarlo. La comprobación HTTP de `/api/me` sin sesión devolvió 401. No se usaron credenciales de otra cuenta ni se modificaron preferencias reales.

Queda pendiente observar en móvil y escritorio, en claro y nocturno, la navegación sin marco verde, los paneles con amigos y duelos reales, la distribución del perfil, el guardado de privacidad en el servidor, el historial de simulacros y la posición del reloj y de «Pausar y salir» en una sesión. Tampoco se pudo comparar el saldo real ni recorrer Jardín, Biblioteca y Atelier con la cuenta del propietario. Las comprobaciones locales y de recursos no acreditan esos resultados.
