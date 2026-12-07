# Plan Entity

## 1. Entidad

La entidad `Plan` representa un nivel de servicio global definido por la plataforma, con un conjunto de límites de recursos predefinidos que determinan qué puede consumir un `Tenant` dentro de Neltrik.

Cada `Plan` constituye una unidad independiente dentro del dominio Billing y es el catálogo de niveles de servicio disponibles en la plataforma.

Un `Plan` no conoce el significado de negocio de los recursos que limita (storage, usuarios, emails): solo conoce su identidad, su nombre y los límites que define. La aplicación de esos límites (bloqueo de acciones, conteo de uso) es responsabilidad de los módulos dueños de cada recurso.

## Atributos

### Plan

| Campo            | Descripción                                                          |
| ---------------- | -------------------------------------------------------------------- |
| `id`             | Identificador único del plan (UUID).                                 |
| `code`           | Código semántico del plan (ej: free, pro, enterprise).               |
| `name`           | Nombre legible del plan.                                             |
| `storageBytes`   | Límite de storage en bytes (`null` = ilimitado).                     |
| `maxUsers`       | Máximo de usuarios (`null` = ilimitado).                             |
| `emailsPerMonth` | Máximo de emails por mes (`null` = ilimitado).                       |
| `isDefault`      | Indica si este plan es el asignado por defecto a los nuevos Tenants. |
| `createdAt`      | Fecha de creación del plan.                                          |
| `updatedAt`      | Fecha de la última actualización del plan.                           |

### Consideraciones

- Todo `Plan` posee un id único (UUID generado automáticamente).
- Todo `Plan` posee un code único (ej: free, pro, enterprise).
- Todo `Plan` posee un `name` válido (no vacío y con longitud definida).
- Todo `Plan` define sus límites de recursos (`storageBytes`, `maxUsers`, `emailsPerMonth`).
- Todo `Plan` puede indicar si es el plan por defecto para nuevos `Tenants`.
- Existe exactamente un `Plan` marcado como por defecto en la plataforma.
- Los `Plans` son globales: no pertenecen a ningún `Tenant`.
- Los `Plans` son definidos y mantenidos únicamente por la plataforma.
- Los `Plans` nunca se eliminan físicamente; pueden quedar inactivos, pero se conservan por historial.
- Un `Plan` puede tener sus límites modificados en el tiempo.
- Los límites de un `Plan` pueden ser finitos o ilimitados (valor `null` = ilimitado).
- El `Plan` no conoce el significado de negocio de los recursos que limita.
- El `Plan` es la raíz de su propio agregado.

## 2. Relaciones

La entidad **Plan** mantiene las siguientes relaciones:

```text
Plan

1 ─────── N TenantSubscriptions

TenantSubscription

1 ─────── 1 Tenant

Tenant

1 ─────── N Companies
```

## Descripción

- Un `Plan` puede tener múltiples `TenantSubscriptions`.
- Una `TenantSubscription` pertenece a un único `Tenant`.
- Una `TenantSubscription` referencia a un único `Plan`.
- Un `Tenant` tiene exactamente una `TenantSubscription` activa en cualquier momento.
- Los límites del `Plan` referenciado por la `TenantSubscription` se comparten entre todas las `Companies` del `Tenant`.
- El `Plan` es global: no pertenece a ningún `Tenant`.

> **Nota:** El `Plan` es el catálogo de niveles de servicio disponibles en la plataforma. La `TenantSubscription` es el vínculo entre un `Tenant` y un `Plan`. Todo `Tenant` tiene exactamente una `TenantSubscription` activa que determina qué plan está usando y qué límites puede consumir. Los límites del plan se aplican a nivel de `Tenant` y se comparten entre todas las Companies que pertenecen a ese `Tenant`. El `Plan` no conoce el significado de negocio de los recursos que limita; esa responsabilidad pertenece a los módulos dueños de cada recurso (`File Storage` para storage, `Identity` para usuarios, `Notifications` para emails).

## 3. Tipos

### 3.1 Enums

> **Nota:** La entidad `Plan` no define enums propios en el MVP.

## 4. Reglas de negocio

### 4.1 Creación

- El `Plan` debe poseer un `code` único (no vacío, formato simple).
- No puede existir más de un `Plan` con el mismo code.
- El `Plan` debe poseer un `name` no vacío (entre 1 y 100 caracteres).
- El `Plan` debe definir sus límites de recursos (`storageBytes`, `maxUsers`, `emailsPerMonth`), los cuales pueden ser un valor válido o `null` (`null` = ilimitado).
- Si `storageBytes` no es `null`, debe ser un valor no negativo.
- Si `maxUsers` no es `null`, debe ser un valor mayor o igual a 1.
- Si `emailsPerMonth` no es `null`, debe ser un valor no negativo.
- El `Plan` puede indicar si es el plan por defecto (`isDefault`).
- Debe existir exactamente un `Plan` marcado como por defecto en la plataforma.
- No puede existir más de un `Plan` con el mismo `UUID`.

### 4.2 Gestión

- Solo un `PlatformAdmin` puede gestionar `Plans` de la plataforma.
- Ningún otro actor puede crear, modificar ni desactivar `Plans`.
- Un `Plan` puede modificarse en cualquier momento (cambiar nombre, límites, flag `isDefault`).
- Los `Plans` nunca se eliminan físicamente; pueden quedar inactivos, pero se conservan por historial.
- Al modificar los límites de un `Plan`, los nuevos límites aplican inmediatamente a todos los `Tenants` suscritos a ese `Plan`.
- Al cambiar el Plan por defecto, solo un `Plan` puede tener `isDefault = true` en cualquier momento.

### 4.3 Aislamiento

- Un `Plan` es global: no pertenece a ningún `Tenant`.
- Un `Plan` es visible para todos los `Tenants` de la plataforma.
- Un `Plan` nunca puede pertenecer simultáneamente a múltiples `Tenants` (no aplica aislamiento multi-tenant a nivel de `Plan`).
- Las `TenantSubscriptions` que referencian a un `Plan` sí respetan el aislamiento multi-tenant (cada `Tenant` tiene su propia suscripción).

### 4.4 Campos actualizables

Los siguientes campos pueden modificarse mediante casos de uso del dominio:

- `code`
- `name`
- `storageBytes`
- `maxUsers`
- `emailsPerMonth`
- `isDefault`
- `updatedAt`

### Campos no actualizables

Los siguientes campos no pueden modificarse mediante ningún caso de uso del dominio:

- `id`
- `createdAt`

### 4.5 Restricciones generales

- Solo el `PlatformAdmin` puede gestionar `Plans`.
- Debe existir exactamente un `Plan` marcado como por defecto en la plataforma.
- Los `Plans` son globales y visibles para todos los `Tenants`.
- Toda operación sobre un `Plan` debe respetar las 8 capas de autorización del sistema.
- Los módulos consumidores (File Storage, Identity, Notifications) solo pueden consultar los `Plans` a través del contrato `BillingApi`; no pueden modificarlos directamente.

## 5. Modelo físico (Base de datos)

### 5.1 Tabla

Nombre sugerido:

`plans`

### 5.2 Columnas

| Columna            | Tipo         | Null | Default             | Observación                                          |
| ------------------ | ------------ | ---- | ------------------- | ---------------------------------------------------- |
| `id`               | UUID         | ❌   | `gen_random_uuid()` | PK                                                   |
| `code`             | VARCHAR(30)  | ❌   | `—`                 | Código semántico único (ej: free, pro, enterprise)   |
| `name`             | VARCHAR(100) | ❌   | `—`                 | Nombre legible del plan                              |
| `storage_bytes`    | BIGINT       | ✅   | `NULL`              | Límite de storage en bytes (`null` = ilimitado)      |
| `max_users`        | INTEGER      | ✅   | `NULL`              | Máximo de usuarios (`null` = ilimitado)              |
| `emails_per_month` | INTEGER      | ✅   | `NULL`              | Máximo de emails por mes (`null` = ilimitado)        |
| `is_default`       | BOOLEAN      | ❌   | `FALSE`             | Indica si es el plan por defecto para nuevos Tenants |
| `created_at`       | TIMESTAMP    | ❌   | `NOW()`             | Fecha de creación                                    |
| `updated_at`       | TIMESTAMP    | ❌   | `NOW()`             | Fecha de última actualización                        |

### 5.3 Restricciones

- `id` es la clave primaria (UUID generado automáticamente).
- `code` es obligatorio, único y sigue un formato simple (minúsculas, números, guiones).
- `name` es obligatorio (no puede estar vacío, entre 1 y 100 caracteres).
- `storage_bytes` es opcional; si no es `NULL`, debe ser un valor no negativo.
- `max_users` es opcional; si no es `NULL`, debe ser un valor mayor o igual a 1.
- `emails_per_month` es opcional; si no es `NULL`, debe ser un valor no negativo.
- `is_default` es obligatorio; exactamente un `Plan` debe tener `is_default = TRUE` en la plataforma.
- Los `Plans` nunca se eliminan físicamente; pueden quedar inactivos, pero se conservan por historial.
- Los `Plans` son globales: no tienen `tenant_id` (no pertenecen a ningún `Tenant`).

### 5.4 Índices

- `PK (id)`
- `UNIQUE (code)`
- `UNIQUE (is_default) WHERE is_default = TRUE` (índice parcial para garantizar un solo plan por defecto).
- `INDEX (is_default)`
