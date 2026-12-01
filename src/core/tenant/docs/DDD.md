# Tenant

# Paso 1 — Definir el propósito del dominio

## Objetivo

El módulo **Tenant** es responsable de administrar las organizaciones que utilizan **Neltrik** como plataforma SaaS, proporcionando el contexto organizacional sobre el cual operan los distintos módulos del sistema y garantizando el aislamiento lógico de la información entre clientes.

El módulo **Tenant** opera en conjunto con el módulo **Company**, que representa la unidad operativa interior (donde se trabaja). Juntos conforman los dos niveles de aislamiento de la plataforma:

- **Tenant:** la cuenta / el cliente / el namespace. Define el límite de aislamiento global.
- **Company:** la empresa / la unidad operativa. Define el contexto de trabajo diario.

---

## Responsabilidades

El módulo **Tenant** es responsable de:

- Registrar organizaciones clientes dentro de Neltrik.
- Administrar la información general de cada Tenant.
- Proporcionar el contexto organizacional utilizado por los demás módulos del sistema.
- Garantizar la identificación única de cada Tenant.
- Mantener el estado del Tenant durante su ciclo de vida.
- Gestionar las invitaciones para que nuevos usuarios puedan unirse a la organización.
- Orquestar la creación de la Company por defecto de un Tenant recién creado.

---

## No es responsabilidad del módulo

El módulo **Tenant** **no** administra:

- Companies (salvo la orquestación de la Company por defecto durante el alta del Tenant).
- Memberships (la relación User ↔ Company ↔ Role).
- Invitaciones a Companies para usuarios ya registrados.
- Usuarios.
- Autenticación.
- Autorización (Roles y Permisos).
- Branding.
- Suscripciones.
- Facturación.
- Configuración SMTP.
- Feature Flags.
- Configuraciones específicas de otros módulos.

Estas responsabilidades pertenecen a sus respectivos módulos del Core.

---

## ¿Qué representa un Tenant?

Un **Tenant** representa una organización que utiliza Neltrik como plataforma. Puede ser:

- El **Tenant** propietario de la plataforma (type = PLATFORM), que representa a **Neltrik** misma.
- Una organización cliente (type = CUSTOMER) que utiliza **Neltrik** como SaaS.

> **Nota:** Cada **Tenant** posee un espacio lógico completamente aislado donde operan sus Companies, usuarios, módulos e información, garantizando que ninguna organización pueda acceder a los datos pertenecientes a otra.

---

## Contexto dentro de la plataforma

```text
Neltrik (plataforma)
│
├── Tenant: Neltrik (type = PLATFORM, slug = neltrik)
│   └── Company: Neltrik (slug = neltrik)
│       └── Memberships (PlatformAdmins)
│
├── Tenant: Grupo A (type = CUSTOMER, slug = grupo-a)
│   ├── Company: Empresa A1 (slug = empresa-a1)
│   │   ├── Memberships (User ↔ Company ↔ Role)
│   │   ├── Vacancies
│   │   ├── Candidates
│   │   └── Files...
│   └── Company: Empresa A2 (slug = empresa-a2)
│       └── Memberships
│
└── Tenant: Grupo B (type = CUSTOMER, slug = grupo-b)
    └── Company: Empresa A1 (slug = empresa-a1)
        └── Memberships
```

---

## Dependencias

El módulo **Tenant** depende de los siguientes módulos del Core:

- **Company:** únicamente para orquestar la creación de la **Company** por defecto durante el alta de un **Tenant**. Esta dependencia es puntual y no implica acoplamiento estructural; **Tenant** no administra Companies en general.

Los demás módulos pueden utilizar **Tenant** como contexto organizacional para garantizar el aislamiento y la pertenencia de la información a cada organización.

Los demás módulos pueden consumir la interfaz pública de Tenant para validar invitaciones.

---

# Paso 2 — Descubrir los conceptos del negocio

## 👤 Actores (¿Quién realiza acciones?)

- Platform Administrator (Administrador de la plataforma)
- Owner Tenant Admin (Responsable principal de administrar una organización)

> **Nota:** El **Platform Administrator** pertenece al Tenant propietario de la plataforma (**Neltrik**) y es el único autorizado para administrar el ciclo de vida de los Tenants. El **Tenant Administrator** administra únicamente los recursos pertenecientes a su propia organización.

---

## 📦 Entidades (¿Qué información administra el dominio?)

- Tenant _(se valida en el Paso 3)_
- Invitation _(se valida en el Paso 3)_

---

## 💡 Conceptos del negocio

- Platform Tenant _(en análisis)_
- Tenant Status
- Tenant Lifecycle
- Tenant Isolation
- Tenant Context
- Company Context
- Invitation
- Invitation Mechanism
- Invitation Lifecycle

# Paso 3 — Identificar entidades

Después del análisis del dominio se definió la siguiente entidad para el MVP.

| Concepto   | Estado        |
| ---------- | ------------- |
| Tenant     | ✅ Confirmada |
| Invitation | ✅ Confirmada |

> **Nota:** Durante el proceso de modelado no se identificaron otras entidades pertenecientes al dominio Tenant. Conceptos como `User`, `Role`, `Permission`, `Subscription`, `Branding`, `Company` o `Membership` pertenecen a otros dominios del Core (`Identity`, `Authorization`, `Company`, respectivamente) y serán modelados en sus respectivos módulos. El dominio Tenant únicamente orquesta la creación de la Company por defecto durante el alta de un Tenant, pero no administra Companies en general.

# Paso 4 — Definir relaciones y reglas de negocio

## Parte A — Relaciones

```text
Tenant (1) ──── (N) Invitation
Tenant (1) ──── (N) Company
```

- Un **Tenant** puede generar múltiples Invitaciones.
- Toda Invitación pertenece a un único **Tenant**.
- Toda **Company** pertenece a un único **Tenant**.
- El módulo **Tenant** orquesta la creación de la **Company** por defecto durante el alta de un **Tenant**, delegando esta tarea al dominio **Company**.

La incorporación de nuevos módulos (Identity, Authorization, CRM, Inventory, etc.) se realizará conforme evolucione la plataforma.

---

## Parte B — Reglas de negocio

### Tenant

- Todo **Tenant** posee un identificador único.
- Todo **Tenant** representa una única organización.
- Todo **Tenant** debe tener un estado válido.
- Todo **Tenant** recién creado inicia con un estado por defecto.
- Un **Tenant** puede cambiar su nombre.
- Un **Tenant** puede suspenderse.
- Los **Tenant** nunca se eliminan físicamente.
- Todo **Tenant** posee un slug único a nivel global de la plataforma.
- El slug es inmutable (no puede modificarse después de la creación).
- Todo **Tenant** posee un type (PLATFORM o CUSTOMER).
- El type es inmutable (no puede modificarse después de la creación).
- Solo puede existir un **Tenant** con type = PLATFORM.

---

### Creación del Tenant

-   - Un **Tenant** nunca puede finalizar su proceso de creación sin una **Company** por defecto y un OwnerTenantAdmin asignado.
- La creación del **OwnerTenantAdmin** forma parte del proceso de alta del Tenant.
- La creación de la **Company** por defecto y el **OwnerTenantAdmin** se delega al dominio **Company** durante el proceso de alta del **Tenant**.
- El proceso de creación del **Tenant** solo se considera completado cuando existen la **Company** por defecto y el **OwnerTenantAdmin** asociados.

---

### Tenant Propietario de la Plataforma

- Solo existe un **Tenant** propietario de la plataforma.
- Únicamente usuarios con el rol **PlatformAdmin** pueden administrar el ciclo de vida de los **Tenant**.
- El **Tenant** propietario únicamente puede ser administrado por usuarios con el rol **PlatformAdmin**.

### Aislamiento

- Todo recurso del sistema pertenece exactamente a una **Company**, que a su vez pertenece a un único **Tenant**.
- Un **Tenant** nunca puede acceder a recursos pertenecientes a otro **Tenant**.
- El **Tenant** proporciona el contexto organizacional utilizado por los demás módulos de la plataforma para garantizar el aislamiento de la información.

### Invitation

- Toda Invitación pertenece a un único **Tenant**.
- Toda Invitación está dirigida a un único destinatario.
- Toda Invitación posee un token único.
- Toda Invitación tiene una fecha de expiración.
- Toda Invitación tiene un mecanismo de entrega.
- Toda Invitación debe estar asociada a una única **Company** mediante `companyId`.
- El `companyId` es inmutable durante el ciclo de vida de la invitación.
- Una Invitación solo puede utilizarse una vez.
- Una Invitación expirada no puede utilizarse.
- Una Invitación utilizada no puede reutilizarse.
- Una Invitación puede ser revocada antes de ser utilizada.
- Una Invitación revocada no puede utilizarse.
- Solo usuarios con los permisos adecuados pueden crear invitaciones.
- Solo usuarios con los permisos adecuados pueden revocar invitaciones.

# Paso 5 — Definir el Lenguaje Ubicuo

## Diccionario del dominio

| Español                     | Inglés (Código)     | Tipo     | Descripción                                                                                              |
| --------------------------- | ------------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| Tenant                      | Tenant              | Entidad  | Organización cliente que utiliza Neltrik como plataforma SaaS.                                           |
| Invitación                  | Invitation          | Entidad  | Mecanismo mediante el cual un Tenant invita a un usuario a unirse.                                       |
| Administrador de Plataforma | PlatformAdmin       | Actor    | Responsable de administrar la plataforma y el ciclo de vida de los Tenants.                              |
| Propietario del Tenant      | OwnerTenantAdmin    | Actor    | Responsable principal de administrar una organización dentro de Neltrik.                                 |
| Contexto Organizacional     | TenantContext       | Concepto | Contexto utilizado por los módulos para aislar la información de un Tenant.                              |
| Aislamiento de Tenant       | TenantIsolation     | Concepto | Garantiza que la información de un Tenant nunca sea accesible por otro.                                  |
| Estado del Tenant           | TenantStatus        | Enum     | Estados posibles durante el ciclo de vida de un Tenant.                                                  |
| Contexto de Empresa         | CompanyContext      | Concepto | Contexto operativo proporcionado por la Company (unidad de trabajo diaria). Contrasta con TenantContext. |
| Destinatario                | Recipient           | Atributo | Identificador del contacto al que se envía la invitación.                                                |
| Mecanismo de Entrega        | Mechanism           | Atributo | Medio utilizado para entregar la invitación (email, código, mensaje, etc.).                              |
| Token                       | Token               | Atributo | Identificador único de la invitación.                                                                    |
| Ciclo de Vida de Invitación | InvitationLifecycle | Concepto | Etapas por las que pasa una invitación (creación, expiración, uso, revocación).                          |

---

## Términos prohibidos

| ❌ No usar     | ✅ Usar    |
| -------------- | ---------- |
| Customer       | Tenant     |
| Client         | Tenant     |
| WorkspaceId    | TenantId   |
| OrganizationId | TenantId   |
| Member         | Membership |
| Account        | Tenant     |

> **Nota:** Los conceptos **Company** y **Membership** pertenecen al modulo **Company** y no deben utilizarse como sinónimos de **Tenant** ni de conceptos de **Tenant**. El **Tenant** es el namespace de aislamiento global; la **Company** es la unidad operativa.

---

## Convenciones del dominio

- Todo el código del dominio se escribirá en **inglés**.
- Cada concepto tendrá un único nombre; no se utilizarán sinónimos.
- Si aparece un nuevo concepto durante el desarrollo, primero deberá incorporarse al Lenguaje Ubicuo antes de implementarse.
- Conceptos como `User`, `Role`, `Permission`, `Session`, `AccessToken`, `Subscription` o `Branding` pertenecen a otros dominios del Core y no forman parte del lenguaje del dominio Tenant.
- El destinatario de una invitación se denomina recipient en el código y su tipo puede variar según el mecanismo de entrega.
- El mecanismo de entrega se denomina mechanism en el código y es extensible.
- El token de invitación se denomina token en el código y debe ser único.
- El dominio **Tenant** y el dominio **Company** representan dos niveles de contexto diferentes:
    - TenantContext: contexto organizacional exterior (namespace de aislamiento).
    - CompanyContext: contexto operativo interior (unidad de trabajo diaria).
- El slug del **Tenant** es único a nivel global de la plataforma y actúa como namespace. Dentro de un mismo **Tenant**, cada **Company** tiene su propio slug único.

# Resultado

Con este documento se da por finalizado el modelado inicial del dominio **Tenant** para el MVP de Neltrik.

A partir de este punto, el desarrollo continuará utilizando **Spec-Driven Development (SDD)**, tomando este documento como la fuente de verdad del dominio.

## Ubicación dentro del repositorio

```text
core/
└── tenant/
    └── docs/
        └── DDD.md
```

Este documento debe mantenerse actualizado conforme evolucione el dominio y constituye la documentación oficial del módulo Tenant.

## Dependencias del dominio

El dominio **Tenant** depende del dominio **Company** únicamente para orquestar la creación de la **Company** por defecto durante el alta de un **Tenant**. Esta dependencia es puntual y no implica acoplamiento estructural; **Tenant** no administra Companies en general.

Los demás dominios podrán utilizar **Tenant** como contexto organizacional para garantizar el aislamiento de la información.

El dominio **Tenant** puede depender de componentes ubicados en shared y de las APIs públicas de **Company**.
