# Identity

## Paso 1 — Definir el propósito del dominio

### Objetivo

El módulo **Identity** es responsable de administrar la identidad de las personas que interactúan con Neltrik, gestionando su información básica y su ciclo de vida dentro de la plataforma.

El módulo administra dos tipos de identidades con características distintas:

- **OrganizationUser:** identidad de una persona que pertenece a un Tenant (empleados, reclutadores, administradores de organizaciones).
- **Candidate:** identidad de una persona que busca empleo y es global a toda la plataforma (no pertenece a ningún Tenant).

Ambas identidades comparten el concepto de "persona en el sistema", pero tienen reglas de negocio, ciclos de vida y alcances diferentes.

### Responsabilidades

El módulo Identity es responsable de:

#### Para OrganizationUser

- Registrar OrganizationUsers dentro de un Tenant.
- Administrar la información básica de cada OrganizationUser.
- Consultar la información de los OrganizationUsers.
- Actualizar la información de los OrganizationUsers.
- Mantener el estado de los OrganizationUsers durante su ciclo de vida.
- Asociar cada OrganizationUser a un único Tenant.

#### Para Candidate

- Gestionar el perfil básico del candidato (nombre, email, teléfono, referencia al CV).
- Permitir la creación de candidatos mediante el flujo de Quick Apply (postulación sin registro previo).
- Gestionar el flujo de Magic Link para que un candidato reclame su cuenta y acceda al Candidate Portal.
- Solicitar al módulo Authentication la creación de una AuthenticationAccount asociada al id del candidato cuando completa el registro.
- Exponer un contrato (API) para que otros módulos (como ATS) consulten o creen candidatos durante el proceso de postulación.
- Garantizar que el email de un candidato sea único a nivel global en toda la plataforma.

### No es responsabilidad del módulo

El módulo Identity no administra:

- Organizaciones (Tenants).
- Autenticación.
- Contraseñas.
- Tokens de acceso.
- Sesiones.
- Roles.
- Permisos.
- Membresías organizacionales (relación OrganizationUser ↔ Company con un rol).
- Vacantes (Jobs), aplicaciones (Applications), pipelines ni etapas (Stages).
- Empresas (Companies) ni su estructura organizacional.
- El almacenamiento físico de archivos (CVs).
- El envío de notificaciones o emails de verificación.

Estas responsabilidades pertenecen a sus respectivos módulos del Core:

- Authentication.
- Authorization.
- Tenant.
- Company.
- ATS.
- File Storage.
- Notifications.

### ¿Qué representa un OrganizationUser?

Un **OrganizationUser** representa la identidad digital de una persona que pertenece a un Tenant dentro de Neltrik.

Todo OrganizationUser pertenece obligatoriamente a un único Tenant, independientemente del rol que desempeñe dentro de la plataforma.

El módulo Identity administra únicamente la información básica del OrganizationUser:

- Nombre.
- Apellido.
- Email.
- Estado.

Los roles que un OrganizationUser desempeña dentro de las organizaciones a las que pertenece son administrados por el dominio Company a través de la entidad Membership.

El OrganizationUser es la identidad de una persona dentro de una organización específica.

### ¿Qué representa un Candidate?

Un **Candidate** representa la identidad de una persona que busca empleo y puede postularse a vacantes dentro de la plataforma, independientemente de si se ha registrado o no en Neltrik.

Los Candidates son globales: no pertenecen a ningún Tenant en particular. Un mismo Candidate puede postularse a vacantes de diferentes Tenants y Companies dentro de la plataforma.

Un Candidate puede existir en dos contextos funcionales:

- **Sin credenciales:** cuando se crea mediante Quick Apply y aún no ha completado el flujo de Magic Link.
- **Con credenciales:** cuando el módulo Authentication le ha creado una AuthenticationAccount asociada.

El Candidate no conoce los detalles de autenticación (contraseñas, sesiones, credenciales); esa responsabilidad pertenece al módulo Authentication.

El Candidate es la identidad de una persona que busca empleo, esté registrada o no en la plataforma.

---

## Contexto dentro de la plataforma

```text
Identidades en Neltrik
│
├── OrganizationUsers (pertenecen a un Tenant)
│   │
│   ├── Tenant 1 (Google)
│   │   ├── OrganizationUser: Juan Pérez (juan@google.com)
│   │   ├── OrganizationUser: María López (maria@google.com)
│   │   └── OrganizationUser: Carlos Ruiz (carlos@google.com)
│   │
│   └── Tenant 2 (Microsoft)
│       ├── OrganizationUser: Ana Gómez (ana@microsoft.com)
│       └── OrganizationUser: Luis Torres (luis@microsoft.com)
│
└── Candidates (globales, no pertenecen a ningún Tenant)
    │
    ├── Candidate: Omar Vargas (omar@example.com) [No Registrado]
    │   ├── Application 1 → Job de Google (Tenant 1)
    │   └── Application 2 → Job de Microsoft (Tenant 2)
    │
    ├── Candidate: María López (maria@example.com) [Registrado]
    │   └── Application 1 → Job de Google (Tenant 1)
    │
    └── Candidate: Juan Pérez (juan@example.com) [Registrado]
        └── (Espera reclamación de cuenta)
```

---

## Dependencias

El módulo **Identity** depende de los siguientes módulos:

### Para OrganizationUser

- **Tenant:** todo OrganizationUser debe pertenecer obligatoriamente a una organización.

### Para Candidate

- **Authentication:** para delegar la creación de credenciales y la gestión de sesiones cuando un candidato completa el flujo de Magic Link.
- **File Storage:** para almacenar el CV del candidato (referenciado mediante `cvFileId`).
- **Notifications:** para el envío de correos electrónicos de confirmación de aplicación y de los Magic Links de reclamación.

### Módulos consumidores

Los demás módulos pueden utilizar Identity para identificar a los OrganizationUsers y Candidates que realizan acciones dentro del sistema.

---

# Paso 2 — Descubrir los conceptos del negocio

## 👤 Actores (¿Quién realiza acciones?)

#### Para OrganizationUser

- **Platform Administrator (Administrador de la plataforma):** OrganizationUser con privilegios globales.
- **Owner Tenant Administrator (Propietario de la organización):** OrganizationUser con privilegios de propietario en un Tenant.
- **Tenant Administrator (Administrador de la organización):** OrganizationUser con privilegios administrativos en un Tenant.
- **OrganizationUser (Usuario de la organización):** persona que utiliza la plataforma dentro de un Tenant.

#### Para Candidate

- **Candidate Externo (No registrado):** persona que realiza postulaciones rápidas (Quick Apply) sin credenciales de acceso.
- **Candidate Registrado (Verificado):** persona que ha completado el flujo de Magic Link y puede gestionar su perfil.
- **Sistema (Automated):** ejecuta acciones en segundo plano (generación de tokens, cambio de estado, etc.).

> **Nota:** El **Platform Administrator** pertenece al Tenant propietario de la plataforma (**Neltrik**) y puede administrar cualquier usuario del sistema. El **Owner Tenant Administrator** y el **Tenant Administrator** administran únicamente los usuarios pertenecientes a su propia organización. El **User** puede administrar únicamente la información permitida de su propia identidad.

El **Platform Administrator** es un **OrganizationUser** del **Tenant** propietario de la plataforma (**Neltrik**) y puede administrar cualquier **OrganizationUser** del sistema. El **Owner Tenant Administrator** y el **Tenant Administrator** son OrganizationUsers que administran únicamente los OrganizationUsers pertenecientes a su propia organización. Los OrganizationUsers pueden administrar únicamente la información permitida de su propia identidad. Los reclutadores o administradores de las empresas (Tenants) interactúan con los datos del candidato a través del módulo ATS, no directamente con el módulo Identity.

---

## 📦 Entidades (¿Qué información administra el dominio?)

- OrganizationUser _(se valida en el Paso 3)_
- Candidate _(se valida en el Paso 3)_

---

### Conceptos del negocio

#### Para OrganizationUser

- **OrganizationUser Identity:** identidad digital de una persona que pertenece a un Tenant.
- **OrganizationUser Status:** estado actual de un OrganizationUser dentro de la plataforma.
- **OrganizationUser Lifecycle:** ciclo de vida de un OrganizationUser, desde su registro hasta su desactivación.

#### Para Candidate

- **Quick Apply (Postulación sin registro):** proceso que permite a una persona postularse a una vacante sin necesidad de crear previamente una cuenta.
- **Reclamación de Cuenta (Claiming):** proceso mediante el cual un Candidate reclama y verifica su identidad para obtener acceso a su cuenta.
- **Magic Link:** mecanismo de acceso mediante un enlace enviado al correo electrónico del Candidate para verificar su identidad y completar la reclamación de cuenta.
- **Unicidad Global de Email:** regla de negocio que garantiza que un email pertenezca a un único Candidate en toda la plataforma.
- **Perfil del Candidato:** conjunto de información básica que identifica al Candidate, incluyendo nombre, email, teléfono y referencia al CV.
- **Candidate Portal:** espacio de la plataforma al que accede un Candidate registrado para consultar y gestionar su perfil.

# Paso 3 — Identificar entidades

Después del análisis del dominio se definieron las siguientes entidades para el MVP.

| Concepto         | Estado        |
| ---------------- | ------------- |
| OrganizationUser | ✅ Confirmada |
| Candidate        | ✅ Confirmada |

> **Nota:** Conceptos como **Role**, **Permission**, **Password**, **Session**, **Invitation**, **AuthenticationAccount**, **Job**, **Application**, **Pipeline** o **Stage** no forman parte del dominio Identity dentro del MVP. Estos serán administrados por sus respectivos dominios (**Authorization**, **Authentication**, **Tenant**, **Company** y **ATS**).

> **Nota:** Durante la implementación del dominio, los atributos de email de las entidades OrganizationUser y Candidate serán modelados como Value Objects para encapsular sus reglas de negocio y validaciones.

# Paso 4 — Definir relaciones y reglas de negocio

## Parte A — Relaciones

```text
Tenant
    │
    └── OrganizationUser (pertenece a un Tenant)


Candidate (global, no pertenece a ningún Tenant)
    │
    ├── 0..1 AuthenticationAccount (Authentication)
    │
    └── 0..1 File (File Storage, referenciado por cvFileId)
```

> **Nota:** Todo **OrganizationUser** pertenece obligatoriamente a un único **Tenant**, el cual proporciona el contexto organizacional utilizado para garantizar el aislamiento de la información entre organizaciones. Todo **Candidate** es global y no pertenece a ningún **Tenant**. El Candidate puede tener opcionalmente una **AuthenticationAccount** asociada (gestionada por el módulo **Authentication**) y un File asociado como CV (referenciado por cvFileId, gestionado por el módulo **File Storage**).

---

## Parte B — Reglas de negocio

### OrganizationUser

- Todo OrganizationUser posee un identificador único.
- Todo OrganizationUser pertenece obligatoriamente a un único Tenant.
- Todo OrganizationUser posee un correo electrónico único dentro de la plataforma.
- Todo OrganizationUser debe tener un nombre.
- Todo OrganizationUser debe tener un apellido.
- Todo OrganizationUser debe tener un estado válido.
- Todo OrganizationUser recién creado inicia con el estado `ACTIVE`.
- Un OrganizationUser puede actualizar la información permitida de su propia identidad.
- Un OrganizationUser puede suspenderse.
- Los OrganizationUsers nunca se eliminan físicamente; únicamente pueden cambiar su estado.

### Candidate

- Todo Candidate posee un identificador único.
- Todo Candidate posee un nombre completo (no vacío, longitud máxima).
- Todo Candidate posee un email de contacto (único globalmente en toda la plataforma).
- Todo Candidate puede tener un teléfono (opcional).
- Todo Candidate puede tener una referencia a su CV almacenado (`cvFileId`, opcional).
- Todo Candidate registra la fecha de creación.
- Los Candidates son globales: no pertenecen a ningún Tenant.
- Los Candidates nunca se eliminan físicamente; pueden ser marcados como eliminados lógicamente por el propio dueño.
- El estado de verificación del candidato se deriva de la existencia y estado de su `AuthenticationAccount` asociada en el módulo Authentication; el Candidate no almacena este estado.
- Un Candidate puede acceder al Candidate Portal únicamente cuando existe una `AuthenticationAccount` asociada con `emailVerified = true`.

## Paso 5 — Definir el Lenguaje Ubicuo

### Diccionario del dominio

| Español                               | Inglés (Código)            | Tipo         | Descripción                                                                                                             |
| ------------------------------------- | -------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Usuario de Organización               | `OrganizationUser`         | Entidad      | Persona que utiliza la plataforma Neltrik y pertenece a un Tenant.                                                      |
| Candidato                             | `Candidate`                | Entidad      | Persona que busca empleo y puede postularse a vacantes, independientemente de si está registrada o no en la plataforma. |
| Administrador de Plataforma           | `PlatformAdmin`            | Actor        | OrganizationUser responsable de administrar todos los OrganizationUsers de la plataforma.                               |
| Propietario del Tenant                | `OwnerTenantAdmin`         | Actor        | OrganizationUser responsable principal de administrar los OrganizationUsers de su organización.                         |
| Administrador del Tenant              | `TenantAdmin`              | Actor        | OrganizationUser con privilegios administrativos dentro de su organización.                                             |
| Identidad del OrganizationUser        | `OrganizationUserIdentity` | Concepto     | Representa la identidad digital de un OrganizationUser dentro de Neltrik.                                               |
| Estado del OrganizationUser           | `OrganizationUserStatus`   | Enum         | Estados posibles durante el ciclo de vida de un OrganizationUser.                                                       |
| Correo Electrónico (OrganizationUser) | `Email`                    | Value Object | Correo electrónico único que identifica al OrganizationUser dentro de la plataforma.                                    |
| Portal del Candidato                  | `Candidate Portal`         | Concepto     | Espacio personal y seguro disponible solo para candidatos verificados.                                                  |
| Postulación Rápida                    | `Quick Apply`              | Concepto     | Mecanismo que permite a un candidato postularse a vacantes sin registro previo.                                         |
| Reclamación de Cuenta                 | `Claiming`                 | Concepto     | Proceso mediante el cual un candidato no registrado valida su email y crea credenciales.                                |
| Enlace Mágico                         | `Magic Link`               | Concepto     | Enlace único y con tiempo de expiración enviado al email del candidato para validar su identidad.                       |

### Términos prohibidos

| ❌ No usar                                      | ✅ Usar                              | Motivo                                                                                               |
| ----------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `User`                                          | `OrganizationUser`                   | "User" es demasiado genérico; un Candidate también es un usuario en el sentido amplio.               |
| `Account`                                       | `OrganizationUser`                   | Account puede confundirse con una cuenta de autenticación.                                           |
| `Person`                                        | `OrganizationUser` o `Candidate`     | Depende del contexto: OrganizationUser para empleados, Candidate para buscadores de empleo.          |
| `Member`                                        | `OrganizationUser`                   | Member se refiere a Membership (relación OrganizationUser ↔ Company).                                |
| `Employee`                                      | `OrganizationUser`                   | OrganizationUser es el término oficial del dominio.                                                  |
| `AccountId`                                     | `OrganizationUserId` o `CandidateId` | Depende del contexto.                                                                                |
| `PersonId`                                      | `OrganizationUserId` o `CandidateId` | Depende del contexto.                                                                                |
| `UserId`                                        | `OrganizationUserId`                 | "User" es ambiguo; usar OrganizationUserId para referirse al ID de un OrganizationUser.              |
| `Applicant`                                     | `Candidate`                          | El término oficial del dominio es Candidate.                                                         |
| `Resume`                                        | `CV` o `CvFileId`                    | Se utiliza CV para referirse al documento y CvFileId para su referencia.                             |
| `TenantId` (para Candidate)                     | No aplica                            | Candidate es global y no pertenece a ningún Tenant.                                                  |
| `Registration` (cuando se refiere a postularse) | `Quick Apply`                        | Registration se reserva para el proceso de creación de una cuenta, no para postularse a una vacante. |

> **Nota:** El dominio **Identity** administra dos tipos de identidades: **OrganizationUser** (para empleados de organizaciones) y **Candidate** (para buscadores de empleo). Conceptos como Account, Member o Employee no deben utilizarse como sinónimos de **OrganizationUser**. Conceptos como Applicant o Resume no deben utilizarse como sinónimos de **Candidate**.

---

### Convenciones del dominio

- Todo el código del dominio se escribirá en inglés.
- Cada concepto tendrá un único nombre; no se utilizarán sinónimos.
- Si aparece un nuevo concepto durante el desarrollo, primero deberá incorporarse al Lenguaje Ubicuo antes de implementarse.
- El email del OrganizationUser es único dentro de la plataforma.
- El email del Candidate es único a nivel global en toda la plataforma, no por Tenant.
- El OrganizationUser es una entidad que pertenece a un Tenant y posee el atributo `tenantId`.
- El Candidate es una entidad global: no pertenece a ningún Tenant y no posee el atributo `tenantId`.
- La autenticación de ambos tipos de identidades se delega al módulo Authentication.

#### Conceptos pertenecientes a otros dominios

- **ATS:** conceptos como `Job`, `Application`, `Pipeline` o `Stage` pertenecen al dominio ATS.
- **Authentication:** conceptos como `Password`, `Session`, `AccessToken` o `AuthenticationAccount` pertenecen al dominio Authentication.
- **Authorization:** conceptos como `Role`, `Permission`, `Policy` o `Authorization` pertenecen al dominio Authorization.
- **Tenant:** conceptos como `Tenant` o `TenantStatus` pertenecen al dominio Tenant.
- **Company:** conceptos como `Company`, `Membership` o `RoleTenant` pertenecen al dominio Company.
- **File Storage:** conceptos como `File`, `Storage` o `Upload` pertenecen al dominio File Storage.

### Resultado

Con este documento se da por finalizado el modelado inicial del dominio **Identity** para el MVP de Neltrik.

A partir de este punto, el desarrollo continuará utilizando **Spec-Driven Development (SDD)**, tomando este documento como la fuente de verdad del dominio.

## Ubicación dentro del repositorio

```text
core/
└── identity/
    └── docs/
        └── DDD.md
```

Este documento debe mantenerse actualizado conforme evolucione el dominio y constituye la documentación oficial del módulo **Identity**.

## Dependencias del dominio

El dominio **Identity** depende de los siguientes dominios del Core:

### Para OrganizationUser

- **Tenant:** todo OrganizationUser pertenece obligatoriamente a una organización.

### Para Candidate

- **Authentication:** para delegar la creación de credenciales y la gestión de sesiones cuando un candidato completa el flujo de Magic Link.
- **File Storage:** para almacenar el CV del candidato (referenciado mediante `cvFileId`).
- **Notifications:** para el envío de correos electrónicos de confirmación de aplicación y de los Magic Links de reclamación.
