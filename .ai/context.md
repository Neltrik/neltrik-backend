# Neltrik - AI Context & Rules

## Arquitectura General

- **Patrón:** Clean Architecture + Domain-Driven Design (DDD) estricto.
- **Framework:** NestJS con TypeScript (modo estricto).
- **Base de Datos:** PostgreSQL con Row-Level Security (RLS) para multi-tenancy.
- **Comunicación entre módulos:** Solo a través de APIs públicas (`api/`). Prohibido importar directamente de otro módulo del Core.
- **Metodología:** Spec-Driven Development (primero DDD.md, luego SDD, luego código).

## Estructura de un Módulo (Ejemplo: `core/file-storage/`)

- `domain/`: Entidades, Value Objects, Errores, Interfaces (contratos), Tipos.
- `application/`: Use Cases (casos de uso), validaciones, compensaciones.
- `infrastructure/`: Implementaciones de repositorios (Prisma), mappers, adaptadores.
- `presentation/`: Controllers, DTOs, Guards.
- `api/`: Interfaces públicas para que otros módulos consuman este dominio.
- `docs/`: `DDD.md` y carpeta `sdd/` con las especificaciones.

## Reglas de Oro del Dominio (NO VIOLAR)

1. **Multi-tenancy:** Todo recurso debe tener `tenantId`. El aislamiento se garantiza con RLS de Postgres.
2. **No inventar entidades transversales:** No crear `User`, `Company` o `Tenant` dentro de un módulo de negocio. Solo se usan sus IDs (`userId`, `tenantId`).
3. **File Storage:**
    - No conoce el significado de negocio de los archivos (solo sabe de `purpose`, `mimeType`, `size`).
    - **NO existe la entidad `FileQuota`**. El uso de storage se calcula con `SUM(size)` excluyendo archivos `DELETED`.
    - Los límites de storage los define el módulo **Billing** (`plan.storageBytes`). File Storage solo valida contra ese límite.
4. **Idioma:** El código (variables, clases, archivos) va en **inglés**. La documentación y comentarios van en **español**.
5. **Errores:** Siempre usar clases de error de dominio personalizadas (ej: `StorageLimitExceededError`), nunca lanzar `Error` genérico o `HttpException` desde el dominio.

## Lo que la IA NO debe hacer

- ❌ No generar código que viole las capas de DDD (ej: que un Controller hable directo con Prisma).
- ❌ No inventar campos o entidades que no estén en el `DDD.md` o `SDD.md` del módulo.
- ❌ No usar `any` en TypeScript.
- ❌ No hardcodear IDs, nombres de tenant o rutas de storage.

## Flujo de Trabajo con IA

1. El humano provee el contexto (este archivo + el DDD.md del módulo).
2. El humano pide una tarea específica (ej: "Genera el UseCase de X").
3. La IA genera el código respetando las reglas de arriba.
4. El humano revisa el código como un Tech Lead antes de aceptarlo.

## Skills disponibles

El proyecto tiene skills en la carpeta `.ai/skills/`. Antes de ejecutar cualquier tarea repetitiva, lee los archivos `.md` de esa carpeta para identificar si existe un skill aplicable.

Cada skill tiene una sección "Cuando usar" que indica cuando debe aplicarse.

Skills actuales:

- `create-module.md`: Crear estructura de un nuevo modulo (core o modules)
