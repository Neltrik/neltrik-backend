# Billing

## Paso 1 — Definir el propósito del dominio

### Objetivo

El módulo Billing es responsable de administrar los planes de servicio y las suscripciones de los Tenants dentro de Neltrik, definiendo los límites de recursos (storage, usuarios, emails por mes) que cada Tenant puede consumir según su plan, y exponiendo un contrato para que otros módulos consulten dichos límites antes de ejecutar acciones.

### Responsabilidades

El módulo Billing es responsable de:

- Definir los planes de servicio disponibles en la plataforma (ej: `free`, `pro`, `enterprise`).
- Definir los límites de recursos asociados a cada plan.
- Gestionar la suscripción de cada Tenant a un Plan.
- Consultar el plan activo y sus límites para un Tenant específico.
- Actualizar el plan de un Tenant (cambio manual por administrador de plataforma).
- Suspender o reactivar la suscripción de un Tenant.
- Asignar un plan por defecto a todo nuevo Tenant al momento de su creación.

### No es responsabilidad del módulo

El módulo Billing no administra:

- El procesamiento de pagos ni la integración con pasarelas (Stripe, PayPal, etc.).
- La facturación ni la generación de facturas o recibos.
- El cobro recurrente ni la gestión de métodos de pago.
- El conteo del uso real de recursos (bytes de storage consumidos, número de usuarios activos, emails enviados).
- El bloqueo de acciones cuando se excede un límite (eso lo hace el módulo que ejecuta la acción, como File Storage o Identity).
- La gestión operativa de cuotas (ej: `FileQuota` sigue siendo la raíz del agregado y dueño del dominio de storage).
- Empresas (`Companies`).
- Identidades de usuarios, autenticación ni sesiones.
- Definición de roles, permisos ni reglas de autorización.

Estas responsabilidades pertenecen a sus respectivos módulos del Core (futuro módulo Payments para cobros, y cada módulo dueño del recurso para el bloqueo y conteo).

### ¿Qué representa un Plan?

Un Plan representa un nivel de servicio disponible en la plataforma, con un conjunto de límites de recursos predefinidos.

Todo Plan tiene:

- Un identificador único (ej: `free`, `pro`, `enterprise`).
- Un nombre legible.
- Un conjunto de límites:
    - Storage en bytes.
    - Máximo de usuarios.
    - Emails por mes.

Los planes son globales (no pertenecen a ningún Tenant) y son definidos y mantenidos por la plataforma.

**El Plan es el catálogo.** Define "qué se ofrece".

### ¿Qué representa una TenantSubscription?

Una `TenantSubscription` representa la suscripción activa de un `Tenant` a un `Plan`.

Todo `Tenant` tiene exactamente una `TenantSubscription` en cualquier momento.

La `TenantSubscription` indica:

- Qué plan está usando el `Tenant`.
- Su estado (`ACTIVE` o `SUSPENDED`).
- Desde cuándo está activa.

Los límites del plan se comparten entre todas las `Companies` que pertenecen a ese `Tenant`.

**El Tenant es el cliente que paga.**

**La TenantSubscription es qué plan tiene contratado ese cliente.**

### Contexto dentro de la plataforma

```text
Planes globales (definidos por la plataforma)
│
├── Plan: free        (10GB storage, 50 usuarios, 100 emails/mes)
├── Plan: pro         (100GB storage, 500 usuarios, 10,000 emails/mes)
└── Plan: enterprise  (ilimitado)

Tenants y sus suscripciones
│
├── Tenant 1 (Cliente A)
│   ├── TenantSubscription → Plan: pro (ACTIVE)
│   ├── Company A (comparte los 100GB y 500 usuarios del Tenant)
│   └── Company B (comparte los 100GB y 500 usuarios del Tenant)
│
└── Tenant 2 (Cliente B)
    ├── TenantSubscription → Plan: free (ACTIVE)
    └── Company C (tiene acceso a los 10GB y 50 usuarios del Tenant)
```

---

### Dependencias

El módulo Billing depende de los siguientes módulos:

- **Tenant:** toda `TenantSubscription` pertenece obligatoriamente a un único `Tenant`.

Los demás módulos pueden utilizar Billing para consultar los límites del plan de un Tenant antes de ejecutar acciones:

- **File Storage:** consultar el límite de storage del `Tenant` antes de permitir un upload en cualquiera de sus `Companies`.
- **Identity:** consultar el límite de usuarios del `Tenant` antes de crear un nuevo usuario o aceptar una invitación en cualquiera de sus `Companies`.
- **Notifications:** consultar el límite de emails por mes del `Tenant` antes de enviar notificaciones.

---

# Paso 2 — Descubrir los conceptos del negocio

## 👤 Actores (¿Quién realiza acciones?)

- **Platform Administrator:** Administrador de la plataforma.
- **Owner Tenant Administrator:** Propietario de la organización.
- **Tenant Administrator:** Administrador de la organización.
- **Company Administrator:** Administrador de la empresa.
- **Recruiter:** Reclutador.
- **Viewer:** Usuario con permisos de solo lectura.
- **User:** Usuario estándar.

> **Nota:** Toda Company pertenece obligatoriamente a un único Tenant. Todo Membership pertenece a una Company y referencia a un User. Un User puede tener múltiples Memberships (en distintas Companies del mismo Tenant). El Tenant proporciona el contexto organizacional utilizado para garantizar el aislamiento de la información entre organizaciones.

## 📦 Entidades (¿Qué información administra el dominio?)

- `Plan` _(se valida en el Paso 3)_
- `TenantSubscription` _(se valida en el Paso 3)_

## 💡 Conceptos del negocio

- **Plan Catalog:** el catálogo global de planes disponibles en la plataforma, definido y mantenido por Neltrik.
- **Plan Identity:** la identidad del plan: identificador único y nombre legible.
- **Plan Limits:** los límites de recursos asociados a un plan: storage, usuarios, emails por mes, etc.
- **Plan Default Flag:** indicador de si un plan es el asignado por defecto a los nuevos Tenants.
- **Tenant Subscription:** la suscripción activa de un Tenant a un Plan.
- **Subscription Status:** el ciclo de vida de la suscripción: `ACTIVE`, `SUSPENDED`.
- **Subscription Lifecycle:** asignación inicial, cambio de plan, suspensión y reactivación.
- **Default Plan Assignment:** todo Tenant nuevo nace con el Plan por defecto asignado automáticamente.
- **Shared Resource Limits:** los límites del Plan se comparten entre todas las Companies del Tenant.
- **Billing Context:** el Plan activo de un Tenant y sus límites efectivos, consultado por otros módulos antes de ejecutar acciones.

# Paso 3 — Identificar entidades

Después del análisis del dominio se definieron las siguientes entidades para el MVP.

| Concepto             | Estado        |
| -------------------- | ------------- |
| `Plan`               | ✅ Confirmada |
| `TenantSubscription` | ✅ Confirmada |

> **Nota:** Conceptos como **Tenant**, **Company** o **User** no forman parte del dominio **Billing** dentro del MVP. Estos serán administrados por sus respectivos dominios (**Tenant**, **Company** e **Identity**). El dominio **Billing** solo los referencia (por id) desde la **TenantSubscription**.

# Paso 4 — Definir relaciones y reglas de negocio

## Parte A — Relaciones

## Parte A — Relaciones

```text
Plan (global, definido por la plataforma)
    │
    └── TenantSubscription
            │
            └── Tenant
                    │
                    ├── Company A (comparte los límites del plan)
                    ├── Company B (comparte los límites del plan)
                    └── Company C (comparte los límites del plan)
```

> **Nota:** Todo Plan es global (definido por la plataforma, no pertenece a ningún **Tenant**). Toda **TenantSubscription** pertenece obligatoriamente a un único **Tenant** y referencia a un único Plan. Un **Tenant** tiene exactamente una **TenantSubscription** activa en cualquier momento. Los límites del Plan se comparten entre todas las Companies del **Tenant**. El Plan proporciona el catálogo de niveles de servicio disponibles en la plataforma.

---

## Parte B — Reglas de negocio

### Plan

- Todo `Plan` posee un identificador único (ej: `free`, `pro`, `enterprise`).
- Todo `Plan` posee un nombre legible.
- Todo `Plan` define un conjunto de límites de recursos.
- Todo `Plan` puede indicar si es el plan por defecto para nuevos `Tenants`.
- Existe exactamente un `Plan` marcado como por defecto en la plataforma.
- Los `Plans` son globales: no pertenecen a ningún `Tenant`.
- Los `Plans` son definidos y mantenidos únicamente por la plataforma.
- Los `Plans` nunca se eliminan físicamente; pueden quedar inactivos, pero se conservan por historial.
- Un `Plan` puede tener sus límites modificados en el tiempo.
- Los límites de un `Plan` pueden ser finitos o ilimitados.

### TenantSubscription

- Toda `TenantSubscription` posee un identificador único.
- Toda `TenantSubscription` pertenece obligatoriamente a un único `Tenant`.
- Toda `TenantSubscription` referencia a un único `Plan`.
- Toda `TenantSubscription` debe tener un estado válido.
- Toda `TenantSubscription` recién creada inicia con el estado `ACTIVE`.
- Toda `TenantSubscription` registra la fecha de activación.
- Una `TenantSubscription` puede suspenderse.
- Una `TenantSubscription` suspendida puede reactivarse.
- Las `TenantSubscriptions` nunca se eliminan físicamente; únicamente pueden cambiar su estado.
- Un `Tenant` tiene exactamente una `TenantSubscription` activa en cualquier momento.
- Los límites del `Plan` referenciado por la `TenantSubscription` se comparten entre todas las `Companies` del `Tenant`.

### Asignación del Plan por defecto

- Todo `Tenant` nuevo nace con una `TenantSubscription` asociada al `Plan` marcado como por defecto.
- El proceso de creación de un `Tenant` solo se considera completado cuando se le ha asignado una `TenantSubscription` con el Plan por defecto.
- La asignación del Plan por defecto es automática y no requiere intervención manual.

### Consulta de límites (patrón clave)

- El módulo Billing expone un contrato para que otros módulos consulten el Plan activo de un Tenant y sus límites.
- El módulo Billing no bloquea acciones cuando se excede un límite.
- El módulo que ejecuta la acción (ej: File Storage, Identity, Notifications) es el responsable de consultar los límites y decidir si bloquear o no la acción.
- Los límites se calculan a nivel de Tenant, no de Company (se comparten entre todas las Companies del Tenant).

### Cambio de Plan

- Un Tenant puede cambiar su Plan en cualquier momento (upgrade o downgrade).
- Al cambiar de Plan, la TenantSubscription se actualiza para referenciar el nuevo Plan.
- El cambio de Plan es inmediato: los nuevos límites aplican desde el momento del cambio.
- El cambio de Plan no afecta el historial de suscripciones previas (se conserva por auditoría).

### Suspensión y reactivación

- Una TenantSubscription puede suspenderse (por decisión administrativa o por suspensión del Tenant).
- Una TenantSubscription `SUSPENDED` no otorga acceso a los límites del Plan (los módulos pueden bloquear acciones).
- Una TenantSubscription `SUSPENDED` puede reactivarse, volviendo al estado `ACTIVE`.
- Al reactivarse, la TenantSubscription recupera los límites del Plan asociado.

### Administración del Plan

- Un `PlatformAdmin` puede administrar cualquier Plan de la plataforma (crear, modificar límites, marcar como por defecto, desactivar).
- Ningún otro actor puede administrar Plans.

### Administración de la TenantSubscription

- Un `PlatformAdmin` puede administrar cualquier `TenantSubscription` de la plataforma (cambiar el Plan, suspender, reactivar).
- Un `OwnerTenantAdmin` puede consultar la `TenantSubscription` de su propia organización, pero no puede modificarla.
- Un `TenantAdmin` puede consultar la `TenantSubscription` de su propia organización, pero no puede modificarla.
- Un `CompanyAdmin`, `Recruiter`, `Viewer` o `User` no interactúan directamente con las `TenantSubscriptions`.

### Aislamiento

- Todo Plan es global y visible para todos los Tenants de la plataforma.
- Toda TenantSubscription pertenece exactamente a un único Tenant.
- Toda TenantSubscription nunca puede pertenecer simultáneamente a múltiples Tenants.
- Los límites del Plan se aplican a nivel de Tenant, compartidos entre todas sus Companies.
- El Tenant proporciona el contexto organizacional utilizado por Billing para garantizar el aislamiento de las suscripciones entre organizaciones.

### Consulta del contexto de Billing

- El contexto de Billing (el Plan activo y sus límites) se consulta a través del contrato expuesto por el módulo.
- Los módulos que necesitan validar límites consultan el contexto del Tenant asociado a la acción (derivado del `CompanyContext` o directamente del `Tenant`).
- El contexto de Billing es de solo lectura para los módulos consumidores: no pueden modificarlo, solo consultarlo.

# Paso 5 — Definir el Lenguaje Ubicuo

## Diccionario del dominio

| Español                      | Inglés (Código)        | Tipo         | Descripción                                                                                               |
| ---------------------------- | ---------------------- | ------------ | --------------------------------------------------------------------------------------------------------- |
| Plan                         | `Plan`                 | Entidad      | Nivel de servicio global definido por la plataforma, con un conjunto de límites de recursos predefinidos. |
| Suscripción del Tenant       | `TenantSubscription`   | Entidad      | Suscripción activa de un Tenant a un Plan, con su estado y fecha de activación.                           |
| Identificador de Plan        | `PlanId`               | Value Object | Identificador único de un Plan (ej: `free`, `pro`, `enterprise`).                                         |
| Nombre de Plan               | `PlanName`             | Value Object | Nombre legible de un Plan (validado: no vacío, longitud).                                                 |
| Límites de Plan              | `PlanLimits`           | Value Object | Conjunto de límites de recursos asociados a un Plan (storage, usuarios, emails, etc.).                    |
| Estado de Suscripción        | `SubscriptionStatus`   | Enum         | Estados posibles durante el ciclo de vida de una `TenantSubscription` (`ACTIVE`, `SUSPENDED`).            |
| Identificador de Suscripción | `TenantSubscriptionId` | Value Object | Identificador único de una `TenantSubscription`.                                                          |
| Plan por Defecto             | `DefaultPlan`          | Concepto     | Plan asignado automáticamente a todo Tenant nuevo al momento de su creación.                              |
| Límites Compartidos          | `SharedLimits`         | Concepto     | Los límites del Plan se comparten entre todas las Companies del Tenant.                                   |
| Catálogo de Planes           | `PlanCatalog`          | Concepto     | Conjunto global de Planes disponibles en la plataforma.                                                   |
| Administrador de Plataforma  | `PlatformAdmin`        | Actor        | Responsable de administrar los Plans y las TenantSubscriptions de la plataforma.                          |

## Términos prohibidos

| ❌ No usar         | ✅ Usar                                            |
| ------------------ | -------------------------------------------------- |
| `Subscription`     | `TenantSubscription`                               |
| `BillingPlan`      | `Plan`                                             |
| `Tier`             | `Plan`                                             |
| `Package`          | `Plan`                                             |
| `PricingPlan`      | `Plan`                                             |
| `Quota`            | `PlanLimits`                                       |
| `Usage`            | Lo mide cada módulo dueño del recurso, no Billing. |
| `Invoice`          | No es responsabilidad del MVP de Billing.          |
| `Payment`          | No es responsabilidad del MVP de Billing.          |
| `Charge`           | No es responsabilidad del MVP de Billing.          |
| `BillingAccountId` | `TenantId`                                         |
| `CustomerId`       | `TenantId`                                         |

> **Nota:** El dominio **Billing** administra planes y suscripciones de Tenants. Conceptos como Subscription (muy genérico), Tier, Package o PricingPlan no deben utilizarse como sinónimos de Plan. Conceptos como Quota, Usage, Invoice, Payment o Charge no forman parte del MVP de Billing: las quotas operativas (ej: FileQuota) pertenecen a cada módulo dueño del recurso, y los pagos/facturación pertenecerán a un futuro módulo Payments. El Tenant es el cliente que paga; el Plan es lo que contrató; la TenantSubscription es el vínculo entre ambos.

---

### Convenciones del dominio

- Todo el código del dominio se escribirá en inglés.
- Cada concepto tendrá un único nombre; no se utilizarán sinónimos.
- Si aparece un nuevo concepto durante el desarrollo, primero deberá incorporarse al Lenguaje Ubicuo antes de implementarse.
- Conceptos como `Tenant`, `TenantStatus` o `TenantSlug` pertenecen al dominio Tenant.
- Conceptos como `Company`, `CompanyStatus` o `Membership` pertenecen al dominio Company.
- Conceptos como `User`, `UserStatus` o `Email` pertenecen al dominio Identity.
- Conceptos como `Role`, `Permission`, `Policy` o `Authorization` pertenecen al dominio Authorization.
- Conceptos como `FileQuota`, `File` o `Storage` pertenecen al dominio File Storage.
- Conceptos como `Plan`, `TenantSubscription`, `PlanLimits` o `SubscriptionStatus` pertenecen al dominio Billing.
- La `TenantSubscription` referencia a `Tenant` (por `tenantId`) y a `Plan` (por `planId`), pero no administra sus reglas de negocio (esas pertenecen a Tenant y al catálogo global de Billing).

## Resultado

Con este documento se da por finalizado el modelado inicial del dominio Billing para el MVP de Neltrik.

A partir de este punto, el desarrollo continuará utilizando **Spec-Driven Development (SDD)**, tomando este documento como la fuente de verdad del dominio.

### Ubicación dentro del repositorio

```text
core/
└── billing/
    └── docs/
        └── DDD.md
```

Este documento debe mantenerse actualizado conforme evolucione el dominio y constituye la documentación oficial del módulo Billing.

## Dependencias del dominio

- **Tenant:** ya que toda `TenantSubscription` pertenece obligatoriamente a un `Tenant`.
- **Otros dominios:** podrán utilizar Billing para consultar los límites del `Plan` de un `Tenant` antes de ejecutar acciones:
    - **File Storage:** para validar el límite de storage.
    - **Identity:** para validar el límite de usuarios.
    - **Notifications:** para validar el límite de emails por mes.

El dominio Billing únicamente puede depender de componentes ubicados en `shared`.
