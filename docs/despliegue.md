# Configuración y continuidad

El snapshot corresponde a Sites v161. No exporta cuentas, historial, respaldos, progreso,
sesiones, invitaciones ni datos de D1. ENAM y CRIMED se conservan cifrados, con los
identificadores y revisiones originales; no se copiaron las claves.

## Servidor

- **DB**: binding de D1. El esquema está en `drizzle/`; no es una copia de la base.
- **ASSETS**: binding de los recursos estáticos de `dist/client`.
- **PATHOMASTER_OWNER_EMAIL**: correo de la cuenta propietaria. Configurarlo en el
  entorno privado del servidor; la copia de Git no contiene el valor. Sin este
  binding las funciones de propietario se mantienen cerradas.
- **ENAM_BANK_KEY_REV45**, **CRIMED_BANK_KEY_REV1**, **CRIMED_BANK_KEY_REV2**:
  valores gestionados por el alojamiento. Deben conservarse los originales para
  leer los bancos y revisiones actuales. No pedir ni pegar sus valores en una
  conversación, archivo versionado o descripción de PR.
- La autenticación de producción depende de la pasarela de Sites; el Worker espera
  las cabeceras de identidad inyectadas por esa pasarela. No exponer el Worker tras
  un proxy que acepte cabeceras de identidad proporcionadas por el navegador.

## Flujo de trabajo

Usar ramas y PR para Claude Code y Codex. Para desarrollo, usar datos sintéticos y
una base aislada. Para una publicación posterior, vincular el artefacto al proyecto
de Sites existente, con su binding **DB**, autenticación y secretos existentes más
**PATHOMASTER_OWNER_EMAIL**. La plantilla de hosting no apunta a producción. No
crear otra base, cambiar el origen, reimportar datos ni volver a ejecutar todas las
migraciones sobre producción. Si en el futuro hay migraciones nuevas, revisarlas,
ensayarlas aparte y aprobarlas explícitamente.

La exportación a GitHub no cambia el alojamiento en vivo ni activa despliegues.
