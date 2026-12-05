# TenantSubscription Entity

## 1. Entidad

La entidad `TenantSubscription` representa la suscripción activa de un `Tenant` a un `Plan`, definiendo qué nivel de servicio está usando el `Tenant` y qué límites de recursos puede consumir dentro de Neltrik.

Cada `TenantSubscription` constituye una unidad independiente dentro del dominio Billing y es el vínculo entre un `Tenant` (el cliente que paga) y un `Plan` (el nivel de servicio contratado).

Una `TenantSubscription` no conoce el significado de negocio de los recursos que limita: solo conoce a qué `Tenant` pertenece, qué `Plan` tiene asignado y su estado actual. La aplicación de esos límites (bloqueo de acciones, conteo de uso) es responsabilidad de los módulos dueños de cada recurso.

## Atributos

### TenantSubscription

| Campo         | Descripción                                                 |
| ------------- | ----------------------------------------------------------- |
| `id`          | Identificador único de la suscripción.                      |
| `tenantId`    | Identificador del `Tenant` al que pertenece la suscripción. |
| `planId`      | Identificador del `Plan` asignado a la suscripción.         |
| `status`      | Estado de la suscripción (`ACTIVE`, `SUSPENDED`).           |
| `activatedAt` | Fecha en la que la suscripción fue activada.                |
| `createdAt`   | Fecha de creación de la suscripción.                        |
| `updatedAt`   | Fecha de la última actualización de la suscripción.         |

## Consideraciones

- Toda `TenantSubscription` posee un `id` único.
- Toda `TenantSubscription` pertenece obligatoriamente a un único `Tenant`.
- Toda `TenantSubscription` referencia a un único `Plan`.
- Toda `TenantSubscription` posee un `status` válido (`ACTIVE`, `SUSPENDED`).
- Toda `TenantSubscription` recién creada inicia con el estado `ACTIVE`.
- Toda `TenantSubscription` registra la fecha de activación (`activatedAt`).
- Una `TenantSubscription` puede suspenderse.
- Una `TenantSubscription` suspendida puede reactivarse.
- Las `TenantSubscriptions` nunca se eliminan físicamente; únicamente pueden cambiar su estado.
- Un `Tenant` tiene exactamente una `TenantSubscription` activa en cualquier momento.
- Los límites del `Plan` referenciado por la `TenantSubscription` se comparten entre todas las `Companies` del `Tenant`.
- La `TenantSubscription` no conoce el significado de negocio de los recursos que limita.
- La `TenantSubscription` es la raíz de su propio agregado.

## 2. Relaciones

La entidad **TenantSubscription** mantiene las siguientes relaciones:

```text
TenantSubscription

1 ─────── 1 Tenant

Tenant

1 ─────── N Companies

TenantSubscription

N ─────── 1 Plan

Plan
```

## Descripción

- Una `TenantSubscription` pertenece a un único `Tenant`.
- Una `TenantSubscription` referencia a un único `Plan`.
- Un `Tenant` tiene exactamente una `TenantSubscription` activa en cualquier momento.
- Un `Plan` puede tener múltiples `TenantSubscriptions`.
- Los límites del `Plan` referenciado por la `TenantSubscription` se comparten entre todas las `Companies` del `Tenant`.
- El `Tenant` proporciona el contexto organizacional necesario para el aislamiento de las `TenantSubscriptions`.

> **Nota:** La `TenantSubscription` es el vínculo entre un Tenant (el cliente que paga) y un `Plan` (el nivel de servicio contratado). Todo Tenant tiene exactamente una `TenantSubscription` activa que determina qué plan está usando y qué límites puede consumir. Los límites del plan se aplican a nivel de Tenant y se comparten entre todas las Companies que pertenecen a ese Tenant. La `TenantSubscription` no conoce el significado de negocio de los recursos que limita; esa responsabilidad pertenece a los módulos dueños de cada recurso (`File Storage` para storage, `Identity` para usuarios, `Notifications` para emails).

## 3. Tipos

### 3.1 Enums

#### SubscriptionStatus

Representa el estado de una suscripción de un `Tenant` durante su ciclo de vida.

| Estado      | Descripción                                                                                              |
| ----------- | -------------------------------------------------------------------------------------------------------- |
| `ACTIVE`    | La suscripción está activa y el `Tenant` puede consumir los recursos del `Plan`.                         |
| `SUSPENDED` | La suscripción está suspendida (`Tenant` no puede consumir recursos, pero la suscripción no se elimina). |

## 4. Reglas de negocio

### 4.1 Creación

- La `TenantSubscription` debe poseer un `tenantId` válido (pertenece a un `Tenant` existente).
- La `TenantSubscription` debe poseer un `planId` válido (referencia a un `Plan` existente).
- La `TenantSubscription` debe poseer un `status` válido (`ACTIVE` o `SUSPENDED`).
- Toda `TenantSubscription` recién creada inicia con el estado `ACTIVE`.
- Toda `TenantSubscription` recién creada debe registrar la fecha de activación (activatedAt) igual a la fecha de creación.
- Un `Tenant` solo puede tener una `TenantSubscription` con estado `ACTIVE` en cualquier momento.
- El proceso de creación de un `Tenant` solo se considera completado cuando se le ha asignado una `TenantSubscription` con el Plan por defecto.

### 4.2 Gestión

- Solo un `PlatformAdmin` puede gestionar `TenantSubscriptions` de cualquier `Tenant` (cambiar el Plan, suspender, reactivar).
- Un `OwnerTenantAdmin` o `TenantAdmin` puede consultar la `TenantSubscription` de su propia organización, pero no puede modificarla.
- Un `CompanyAdmin`, `Recruiter`, `Viewer` o `User` no interactúan directamente con las `TenantSubscriptions`.
- Una `TenantSubscription` puede suspenderse (por decisión administrativa o por suspensión del `Tenant`).
- Una `TenantSubscription` `SUSPENDED` puede reactivarse, volviendo al estado `ACTIVE`.
- Al cambiar el Plan de una `TenantSubscription`, los nuevos límites aplican inmediatamente a todas las operaciones posteriores del `Tenant`.
- Las `TenantSubscriptions` nunca se eliminan físicamente; únicamente pueden cambiar su estado.

### 4.3 Aislamiento

- Una `TenantSubscription` pertenece exactamente a un único `Tenant`.
- Una `TenantSubscription` nunca puede pertenecer simultáneamente a múltiples `Tenants`.
- Una `TenantSubscription` de un `Tenant` nunca es accesible desde otro `Tenant`, excepto para un `PlatformAdmin`.
- Toda operación sobre una `TenantSubscription` debe respetar el aislamiento multi-tenant.

### 4.4 Campos actualizables

Los siguientes campos pueden modificarse mediante casos de uso del dominio:

- `planId`
- `status`
- `activatedAt`
- `updatedAt`

### Campos no actualizables

Los siguientes campos no pueden modificarse mediante ningún caso de uso del dominio:

- `id`
- `tenantId`
- `createdAt`

### 4.5 Restricciones generales

- Solo los actores autorizados (`PlatformAdmin`) pueden gestionar `TenantSubscriptions`.
- Las `TenantSubscriptions` de un `Tenant` solo pueden ser gestionadas por un `PlatformAdmin`.
- Las `TenantSubscriptions` de un `Tenant` nunca son accesibles desde otro `Tenant`, excepto para un `PlatformAdmin`.
- Toda operación sobre una `TenantSubscription` debe respetar las 8 capas de autorización del sistema.
- Toda operación sobre una `TenantSubscription` debe respetar el aislamiento multi-tenant.
- Los módulos consumidores (File Storage, Identity, Notifications) solo pueden consultar la `TenantSubscription` activa a través del contrato `BillingApi`; no pueden modificarla directamente.

## 5. Modelo físico (Base de datos)

### 5.1 Tabla

Nombre sugerido:

`tenant_subscriptions`

### 5.2 Columnas

| Columna        | Tipo        | Null | Default             | Observación                                         |
| -------------- | ----------- | ---- | ------------------- | --------------------------------------------------- |
| `id`           | UUID        | ❌   | `gen_random_uuid()` | PK                                                  |
| `tenant_id`    | UUID        | ❌   | —                   | Referencia al Tenant al que pertenece (obligatorio) |
| `plan_id`      | VARCHAR(30) | ❌   | —                   | Referencia al Plan asignado (obligatorio)           |
| `status`       | ENUM        | ❌   | `'ACTIVE'`          | Estado de la suscripción (`ACTIVE`, `SUSPENDED`)    |
| `activated_at` | TIMESTAMP   | ❌   | `NOW()`             | Última transición al estado ACTIVE                  |
| `created_at`   | TIMESTAMP   | ❌   | `NOW()`             | Fecha de creación                                   |
| `updated_at`   | TIMESTAMP   | ❌   | `NOW()`             | Fecha de última actualización                       |

### 5.3 Restricciones

- `id` es la clave primaria.
- `tenant_id` referencia al Tenant al que pertenece la `TenantSubscription` (obligatorio).
- `tenant_id` es una referencia al dominio Tenant, sin implicar acoplamiento estructural entre dominios.
- `plan_id` referencia al Plan asignado (obligatorio).
- `plan_id` es una referencia al dominio Billing (entidad `Plan`), sin implicar acoplamiento estructural.
- `status` inicia con el valor `ACTIVE`.
- `activated_at` se actualiza únicamente cuando la suscripción transiciona al estado `ACTIVE` (creación o reactivación).
- Las `TenantSubscriptions` nunca se eliminan físicamente; únicamente cambian de estado.
- Un `Tenant` solo puede tener una `TenantSubscription` con `status = 'ACTIVE'` en cualquier momento.

### 5.4 Índices

- `PK (id)`
- `UNIQUE (tenant_id) WHERE status = 'ACTIVE'` (índice parcial para garantizar una sola suscripción activa por Tenant).
- `INDEX (tenant_id)`
- `INDEX (plan_id)`
- `INDEX (status)`

> **Nota:** La restricción de unicidad parcial (`tenant_id`) WHERE status = 'ACTIVE' garantiza que un Tenant no pueda tener dos suscripciones activas simultáneamente. Un Tenant puede tener múltiples suscripciones históricas (siempre y cuando solo una esté ACTIVE). El `plan_id` es un string semántico (ej: free, pro, enterprise) que referencia directamente al id de la tabla plans, manteniendo la coherencia con el diseño de la entidad Plan.
