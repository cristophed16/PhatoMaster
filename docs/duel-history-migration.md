# Historial de Duelos: migración sin copiar partidas

El cambio parte de Sites v203. Crea índices parciales para partidas individuales y grupales usando las filas existentes; no copia, cambia ni elimina partidas. Los ocho índices grupales corresponden al máximo de ocho jugadores y permiten conservar el historial histórico sin migrar sus datos. El Worker anterior sigue siendo compatible con los índices nuevos.

En un D1 aislado con 10.000 salas existentes se verificaron el journal, igualdad de filas antes y después, ocho búsquedas por índice y lectura de 130 filas para un lote de candidatos de historial; activos sin partidas vigentes leyó 4 filas. La API limita el resultado público de cada página a 5 partidas.

## Contrato

- `GET /api/duels?scope=active` / `GET /api/group-duels?scope=active`: partidas potencialmente vigentes, filtradas por estado real de juego y permisos. No consulta el historial.
- `scope=invites`: solo invitaciones recibidas y vigentes, sin tener que puntuar partidas ni cargar un banco.
- `scope=history[&cursor=…]`: cinco partidas finalizadas reales por página como máximo, ordenadas por creación e ID descendentes. Las invitaciones expiradas y los retos cancelados siguen en la base y permanecen accesibles mediante su ID con los permisos de siempre, pero no ocupan la página de resultados. El cursor es exclusivo. Si hay demasiadas filas sin acceso, antiguas con banco inaccesible, partidas vigentes o turnos caducados, una página puede contener menos de cinco resultados y ofrecer continuación. El servidor nunca barre sin límite para completar una página.
- `?id=…`: se conserva la consulta detallada por partida. En vivo no revela la pregunta antes del inicio confirmado por el servidor, ni el historial de respuestas del rival antes de terminar.
- GET sin alcance conserva el contrato de los clientes antiguos. No se cambió ninguna regla de resultado, comodines, puntuación, recuperación, recompensas, sincronización ni FSRS. Los logros siguen usando su cálculo autoritativo al abrir el perfil; la entrada a Duelos ya no solicita esa recomputación histórica.
