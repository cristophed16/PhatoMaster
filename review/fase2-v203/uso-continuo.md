# Uso continuo: resultado parcial

Dos corridas locales de Chromium con datos ficticios (3.254 preguntas), misma secuencia de pantallas, 79 navegaciones por variante al corte de cinco minutos. Medición en la Biblioteca tras recolectar basura. El navegador bloqueó el service worker para aislar el ciclo de vida de React; se probó por separado. No son datos de producción.

| A los 5 min | Base | Candidata |
|---|---:|---:|
| Memoria del heap tras GC | 14,212 MiB | 17,386 MiB |
| Temporizadores activos | 4 | 4 |
| Listeners JS | 677 | 674 |
| CPU acumulada del navegador (CDP) | 7,078 s | 8,618 s |
| Fetch acumulados | 376 | 418 |
| Fetch pendientes en el corte | 0 | 0 |
| p95 de navegación (incluye espera fija de 160 ms) | 253,86 ms | 247,90 ms |
| Errores | 0 | 0 |

Las corridas originales se interrumpieron antes de 15 minutos. El segundo intento llegó a arrancar con ambos bundles y dejó registros de inicio, pero volvió a interrumpirse sin producir los cortes faltantes. No hay mediciones válidas a 15, 30 y 60 minutos. Cinco minutos no confirman una fuga ni un consumo estable; la memoria y las peticiones iniciales más altas en la candidata merecen investigarse. Antes de publicar esta fase, repetir ambos ensayos en un ejecutor que garantice una hora continua y comparar tasas por navegación, peticiones por ruta y heap tras GC en cada corte.