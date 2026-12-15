# Candidate

## Paso 1 — Definir el propósito del dominio

### Objetivo

El módulo Candidate es responsable de administrar el perfil y el ciclo de vida de los candidatos dentro de Neltrik de forma global. Permite que personas externas a la plataforma puedan postularse a vacantes de cualquier Tenant sin necesidad de registrarse previamente (Quick Apply), y ofrece opcionalmente un flujo de registro y reclamación de cuenta para acceder a funcionalidades avanzadas como un portal personal, consulta del estado de sus aplicaciones y gestión de su perfil.

## Responsabilidades

El módulo Candidate es responsable de:

- Gestionar el perfil básico del candidato (nombre, email, teléfono, referencia al CV).
- Permitir la creación y acumulación de aplicaciones de un candidato sin registro previo (Quick Apply).
- Gestionar el Flujo de Reclamación de Cuenta (Magic Link) para candidatos que deciden registrarse.
- Vincular un candidato existente con un `User` del módulo Identity una vez que se completa el registro.
- Exponer un contrato (API) para que otros módulos (como ATS) consulten o creen candidatos durante el proceso de postulación.
- Exponer un contrato para que el candidato registrado pueda consultar su historial de aplicaciones y gestionar sus datos.
- Garantizar que el email de un candidato sea único a nivel global en toda la plataforma.

### No es responsabilidad del módulo

El módulo Candidate no administra:

- Las vacantes (`Jobs`), aplicaciones (`Applications`), pipelines ni etapas (`Stages`) — eso lo hace el módulo ATS.
- Las empresas (`Companies`) ni su estructura organizacional.
- Los tenants ni sus suscripciones.
- La lógica de autenticación, hash de contraseñas o gestión de sesiones — eso lo hace el módulo transversal Authentication.
- La creación de usuarios internos de la plataforma (empleados, reclutadores, administradores) — eso lo hace el módulo Identity.
- Los roles, permisos ni reglas de autorización — eso lo hace el módulo Authorization.
- El almacenamiento físico de archivos (CVs) — eso lo hace el módulo File Storage.
- El envío de notificaciones o emails de verificación — eso lo hace el módulo Notifications.

Estas responsabilidades pertenecen a sus respectivos módulos del Core (`Authentication`, `Identity`, `Authorization`, `File Storage`, `Notifications`) o al módulo de negocio ATS.

## ¿Qué representa un Candidate?

Un `Candidate` representa a una persona que busca empleo y que puede postularse a vacantes dentro de la plataforma, independientemente de si se ha registrado o no en Neltrik.

Todo `Candidate` tiene:

- Un identificador único.
- Un nombre completo.
- Un email de contacto (único globalmente en toda la plataforma).
- Un teléfono (opcional).
- Una referencia a su CV almacenado (gestionado por `File Storage`).
- La fecha de creación.
- Un vínculo opcional con un `User` (solo si el candidato completó el proceso de registro).

Los `Candidates` son globales: no pertenecen a ningún `Tenant` en particular. Un mismo `Candidate` puede postularse a vacantes de diferentes `Tenants` y `Companies` dentro de la plataforma.

**El Candidate es la persona que busca empleo, esté registrada o no en la plataforma.**

---

## ¿Qué representa el Candidate Portal?

El `Candidate Portal` representa el espacio personal y seguro de un candidato que ha decidido registrarse formalmente en la plataforma.

El `Candidate Portal` permite:

- Consultar el estado y el historial de todas sus aplicaciones (a través de la API de ATS).
- Actualizar sus datos personales y su CV.
- Eliminar su cuenta y sus datos de la plataforma.

El `Candidate Portal` solo está disponible para Candidates cuyo estado es VERIFIED y que están vinculados a un User. Los Candidates que aplicaron mediante Quick Apply y no han completado el flujo de Magic Link no tienen acceso a este portal.

**El Candidate Portal es la puerta de entrada del candidato registrado a la plataforma.**

## Verificación y Reclamación de Cuenta (Claiming)

La verificación de email **NO es obligatoria** para aplicar a vacantes (Quick Apply), pero **SÍ es el primer paso obligatorio** para que un candidato reclame su perfil y cree una cuenta.

### Flujo de Quick Apply (sin registro)

1. El candidato aplica a vacantes inmediatamente.
2. Se crea un `Candidate` en estado `UNVERIFIED`.
3. Puede aplicar múltiples veces.
4. No tiene acceso al `Candidate Portal`.

## Flujo de Reclamación de Cuenta (Magic Link)

1. El usuario ingresa su email en la pantalla de registro.
2. El sistema envía un `Magic Link` (que contiene un token único y con tiempo de expiración) a esa dirección de correo.
3. El usuario hace clic en el link del email.
4. El sistema valida el token y verifica el estado del `Candidate`:
    - **Si existe y está `UNVERIFIED`:** muestra un formulario para crear una contraseña y completar el registro.
    - **Si existe y está `VERIFIED`:** redirige directamente al inicio de sesión (`login`), ya que la cuenta ya fue reclamada.
    - **Si NO existe:** muestra un formulario de registro completo para crear un nuevo `Candidate` y su `User` asociado.
5. Al enviar la contraseña, el módulo `Authentication` crea el `User` y el `AuthenticationAccount`.
6. El módulo `Candidate` vincula el nuevo `User` al `Candidate` y cambia su estado a `VERIFIED`.
7. El usuario ahora tiene acceso completo al `Candidate Portal`.

### Protección contra suplantación

Un impostor que intente registrarse con un email ajeno recibirá el token en la bandeja de entrada del dueño real.

Al no tener acceso a ese correo, el impostor no puede obtener el token y el proceso de registro se aborta automáticamente.

El `Candidate` permanece en estado `UNVERIFIED` de forma inofensiva hasta que el dueño legítimo del correo decida reclamar la cuenta.

---

## Contexto dentro de la plataforma

```text
Candidatos globales (no pertenecen a ningún Tenant)
│
├── Candidate: Omar Vargas (omar@example.com) [VERIFIED]
│   ├── User vinculado: SÍ (registrado, tiene acceso al portal)
│   ├── Application 1 → Job de Google (Tenant 1)
│   └── Application 2 → Job de Microsoft (Tenant 2)
│
├── Candidate: María López (maria@example.com) [UNVERIFIED]
│   ├── User vinculado: NO (aplicó por Quick Apply, no ha reclamado cuenta)
│   └── Application 1 → Job de Google (Tenant 1)
│
└── Candidate: Juan Pérez (juan@example.com) [UNVERIFIED]
    ├── User vinculado: NO
    └── (Intento de registro por impostor bloqueado, espera reclamación del dueño real)

Tenants y sus vacantes (Aislamiento Multi-Tenant)
│
├── Tenant 1 (Google)
│   └── Company A
│       └── Job 1: "Backend Developer"
│           ├── Application de Omar Vargas
│           └── Application de María López
│
└── Tenant 2 (Microsoft)
    └── Company C
        └── Job 3: "Product Manager"
            └── Application de Omar Vargas
```

---

## Dependencias

El módulo Candidate depende de los siguientes módulos:

- **Authentication:** para gestionar la creación de credenciales (`passwords`) y la sesión del candidato cuando decide registrarse.
- **Identity:** para almacenar la entidad `User` básica una vez que el candidato se registra.
- **File Storage:** para almacenar el CV del candidato (referencia por `fileId`).

### Módulos que consumen Candidate

Los demás módulos pueden utilizar Candidate para interactuar con candidatos antes, durante o después de ejecutar acciones:

- **ATS:** consume la API de Candidate para buscar candidatos existentes por email durante el proceso de postulación (Quick Apply) y para evitar duplicados.
- **Notifications:** consume la API de Candidate para obtener el email de contacto y enviar confirmaciones de aplicación o tokens de reclamación.

# Paso 2 — Descubrir los conceptos del negocio

## 👤 Actores (¿Quién realiza acciones?)

### Candidate Externo (No registrado)

Persona que realiza postulaciones rápidas (Quick Apply) proporcionando solo sus datos básicos, sin poseer credenciales de acceso a la plataforma.

### Candidate Registrado (Verificado)

Persona que ha completado exitosamente el flujo de reclamación de cuenta, posee credenciales de autenticación y puede gestionar su perfil, actualizar su CV y consultar su historial de aplicaciones.

### Sistema (Automated)

Ejecuta acciones en segundo plano, como la generación de tokens de reclamación, el cambio de estado de verificación y la vinculación con el módulo Identity tras un registro exitoso.

> **Nota:** Los reclutadores o administradores de las empresas (Tenants) interactúan con los datos del candidato a través del módulo `ATS`, no directamente con el módulo Candidate. Este módulo se centra exclusivamente en la perspectiva y el ciclo de vida del propio candidato.

---

## 📦 Entidades (¿Qué información administra el dominio?)

- Candidate (se valida en el Paso 3)

---

## 💡 Conceptos del negocio

- Quick Apply
- Reclamación de Cuenta (Claiming)
- Estado de Verificación
- Unicidad Global de Email
- Vinculación con Usuario (User Linkage)
- Perfil del Candidato
- Candidate Portal

# Paso 3 — Identificar entidades

Después del análisis del dominio se definieron las siguientes entidades para el MVP.

| Concepto  | Estado        |
| --------- | ------------- |
| Candidate | ✅ Confirmada |

> **Nota:** Conceptos como `User`, `AuthenticationAccount`, `Tenant`, `Company`, `Job`, `Application`, `Pipeline` o `Stage` no forman parte del dominio Candidate dentro del MVP. Estos serán administrados por sus respectivos dominios (`Identity`, `Authentication`, `Tenant`, `Company` y `ATS`). El dominio Candidate solo los referencia (por userId en el caso de User, y mediante la API de ATS para consultar las aplicaciones del candidato). El CV del candidato se almacena externamente mediante el módulo `File Storage`, referenciado por cvFileId.

# Paso 4 — Definir relaciones y reglas de negocio

## Parte A — Relaciones

```text
Candidate (global, no pertenece a ningún Tenant)
    │
    ├── userId (opcional, referencia a User de Identity)
    │       │
    │       └── User (Identity)
    │               │
    │               └── AuthenticationAccount (Authentication)
    │
    ├── cvFileId (referencia a File Storage)
    │
    └── Applications (gestionadas por ATS, no por Candidate)
            │
            ├── Application 1 → Job de Tenant 1
            ├── Application 2 → Job de Tenant 2
            └── Application 3 → Job de Tenant 3
```

> **Nota:** Todo Candidate es global y no pertenece a ningún `Tenant`. Un Candidate puede vincularse opcionalmente a un User del módulo `Identity` (solo si completa el flujo de reclamación de cuenta). El CV del Candidate se almacena externamente en el módulo `File Storage` y se referencia mediante cvFileId. Las Applications del candidato son gestionadas por el módulo ATS, no por Candidate; el módulo Candidate solo expone la identidad del candidato, no su historial de postulaciones. El User y el AuthenticationAccount son administrados por los módulos `Identity` y `Authentication` respectivamente; Candidate solo mantiene la referencia (userId).

---

# Parte B — Reglas de negocio

## 1. Candidate

- Todo `Candidate` posee un identificador único.
- Todo `Candidate` posee un nombre completo (no vacío, longitud máxima).
- Todo `Candidate` posee un email de contacto (único globalmente en toda la plataforma).
- Todo `Candidate` puede tener un teléfono (opcional).
- Todo `Candidate` puede tener una referencia a su CV almacenado (`cvFileId`, opcional).
- Todo `Candidate` tiene un estado de verificación (`UNVERIFIED` o `VERIFIED`).
- Todo `Candidate` recién creado inicia con el estado `UNVERIFIED`.
- Todo `Candidate` registra la fecha de creación.
- Los `Candidates` nunca se eliminan físicamente; pueden ser marcados como eliminados lógicamente por el propio dueño.
- Un `Candidate` puede ser actualizado por su dueño (nombre, teléfono, CV).
- Un `Candidate` puede ser eliminado por su dueño (eliminación lógica).

## 2. Unicidad global del email

- El email de un `Candidate` debe ser único a nivel global en toda la plataforma.
- No pueden existir dos `Candidates` con el mismo email, sin importar el `Tenant`.
- La validación de unicidad se realiza al momento de crear el `Candidate` (tanto por Quick Apply como por registro).
- Si ya existe un `Candidate` con el email proporcionado, el sistema reutiliza el registro existente en lugar de crear uno nuevo.

## 3. Estado de verificación

- Todo `Candidate` tiene un estado de verificación: `UNVERIFIED` o `VERIFIED`.
- Un `Candidate` recién creado (por Quick Apply o por registro) inicia en estado `UNVERIFIED`.
- Un `Candidate` en estado `UNVERIFIED` puede aplicar a vacantes, pero no puede acceder al Candidate Portal.
- Un `Candidate` pasa a estado `VERIFIED` únicamente cuando:
    - El dueño del email valida la propiedad del correo mediante un `Token de Reclamación`.
    - Se completa el flujo de creación de credenciales a través del módulo `Authentication`.
- Una vez en estado `VERIFIED`, el `Candidate` no puede volver a estado `UNVERIFIED`.
- El estado `VERIFIED` es un requisito para vincular el `Candidate` con un `User`.

## 4. Vinculación con User

- La vinculación entre `Candidate` y `User` es opcional y diferida en el tiempo.
- Un `Candidate` puede existir sin estar vinculado a ningún `User` (Quick Apply).
- Un `Candidate` solo puede vincularse a un `User` si está en estado `VERIFIED`.
- Un `Candidate` solo puede vincularse a un único `User`.
- Un `User` solo puede estar vinculado a un único `Candidate`.
- La vinculación se realiza mediante el campo `userId` en el `Candidate`.
- Una vez vinculado, el `Candidate` puede acceder al Candidate Portal.
- La vinculación es irreversible: una vez asociado a un `User`, el `Candidate` no puede desvincularse (solo puede eliminarse completamente).

## 5. Quick Apply (postulación sin registro)

- Un candidato externo puede aplicar a vacantes sin registrarse en la plataforma.
- El flujo de Quick Apply crea un `Candidate` en estado `UNVERIFIED` si no existe uno con ese email.
- Si ya existe un `Candidate` con ese email (en cualquier estado), se reutiliza el registro existente.
- El `Candidate` creado por Quick Apply no tiene `User` asociado ni credenciales de autenticación.
- El `Candidate` creado por Quick Apply no puede acceder al Candidate Portal.
- El `Candidate` creado por Quick Apply sí puede aplicar a múltiples vacantes de múltiples `Tenants`.
- El `Candidate` creado por Quick Apply recibe emails de confirmación de aplicaciones.

## Reclamación de cuenta (Magic Link)

- Un candidato con estado `UNVERIFIED` puede decidir registrarse y reclamar su cuenta.
- El sistema envía un `Magic Link` (con un token único, aleatorio y con tiempo de expiración) al email del `Candidate`.
- Al hacer clic en el link, el sistema valida el token:
    - Si el `Candidate` está `UNVERIFIED`, presenta una interfaz para crear una contraseña.
    - Si el `Candidate` ya está `VERIFIED`, redirige al login (no permite re-reclamar).
- La creación de la contraseña se delega al módulo `Authentication`, que crea el `User` y el `AuthenticationAccount`.
- Una vez creadas las credenciales, el módulo `Candidate` vincula el `User` al `Candidate` y cambia su estado a `VERIFIED`.

## 7. Protección contra suplantación

- Si un impostor intenta registrarse con un email ajeno, el sistema envía el `Magic Link` al email real.
- Al no tener acceso al correo real, el impostor no puede hacer clic en el link y el proceso de registro se aborta automáticamente.
- El `Candidate` permanece en estado `UNVERIFIED` de forma inofensiva hasta que el dueño legítimo del correo decida reclamarlo.
- Si múltiples intentos de registro fallan con el mismo email, el sistema puede aplicar rate limiting para evitar abuso.

## 8. Actualización y eliminación del perfil

- Solo un `Candidate` en estado `VERIFIED` con un `User` vinculado puede actualizar su perfil.
- Solo un `Candidate` en estado `VERIFIED` con un `User` vinculado puede eliminar su cuenta.
- La actualización permite modificar:
    - Nombre.
    - Teléfono.
    - CV (referencia).
- La eliminación es lógica: el `Candidate` se marca como eliminado, pero se conserva el registro.
- Al eliminar el `Candidate`, también se debe desvincular el `User` asociado (el `User` puede continuar existiendo sin `Candidate`).
- Las `Applications` previas del candidato eliminado se conservan para auditoría, pero se marcan como pertenecientes a un candidato eliminado.

## 9. Aislamiento y naturaleza global

- Todo `Candidate` es global: no pertenece a ningún `Tenant`.
- Un `Candidate` puede aplicar a vacantes de cualquier `Tenant` y cualquier `Company` dentro de la plataforma.
- El email del `Candidate` es único globalmente, no por `Tenant`.
- Cada `Tenant` solo puede ver los `Candidates` que han aplicado a sus propios `Jobs` (a través del módulo ATS).
- Un `Tenant` no puede ver el perfil completo de un `Candidate` que no ha aplicado a sus vacantes.
- El `Candidate` tiene control total sobre sus propios datos (actualización, eliminación).

## 10. Consulta del contexto de Candidate

- El módulo Candidate expone un contrato (API) para que otros módulos consulten información de candidatos.
- El módulo ATS consume esta API durante el proceso de postulación para buscar candidatos existentes por email.
- El módulo Notifications consume esta API para obtener el email de contacto del candidato antes de enviar notificaciones.
- La API de Candidate es de solo escritura para los módulos consumidores (crear candidatos), excepto para consultas específicas autorizadas.
- El Candidate Portal (para candidatos registrados) consume la API de ATS para obtener el historial de aplicaciones.

## 11. Administración del perfil

- Un `Candidate` en estado `VERIFIED` puede administrar su propio perfil (actualizar datos, eliminar cuenta).
- Ningún otro actor (ni siquiera administradores de `Tenant` o de plataforma) puede modificar los datos personales de un `Candidate`.
- Los administradores de `Tenant` solo pueden ver los datos de los `Candidates` que han aplicado a sus vacantes, a través del módulo ATS.
- El módulo Candidate no expone funcionalidades administrativas para la plataforma; solo gestiona el ciclo de vida del propio candidato.

# Paso 5 — Definir el Lenguaje Ubicuo

## Diccionario del dominio

| Español                | Inglés (Código)      | Tipo         | Descripción                                                                                                                              |
| ---------------------- | -------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Candidato              | `Candidate`          | Entidad      | Persona que busca empleo y puede postularse a vacantes, independientemente de si está registrada o no en la plataforma.                  |
| Portal del Candidato   | `Candidate Portal`   | Concepto     | Espacio personal y seguro disponible solo para candidatos verificados y vinculados a un `User`.                                          |
| Postulación Rápida     | `Quick Apply`        | Concepto     | Mecanismo que permite a un candidato postularse a vacantes proporcionando solo datos básicos, sin necesidad de registro previo.          |
| Reclamación de Cuenta  | `Claiming`           | Concepto     | Proceso mediante el cual un candidato no registrado valida su email y crea credenciales para vincularse a un `User`.                     |
| Estado de Verificación | `VerificationStatus` | Enum         | Estados posibles del candidato respecto a la propiedad de su email: `UNVERIFIED` o `VERIFIED`.                                           |
| Enlace Mágico          | `Magic Link`         | Concepto     | Enlace único y con tiempo de expiración enviado al email del candidato para validar su identidad y permitir la creación de credenciales. |
| Token de Reclamación   | `ClaimingToken`      | Value Object | Identificador único, aleatorio y temporal contenido en el `Magic Link`, utilizado para validar la propiedad del correo.                  |
| Nombre del Candidato   | `CandidateName`      | Value Object | Nombre completo del candidato (validado: no vacío, longitud máxima).                                                                     |
| Correo del Candidato   | `CandidateEmail`     | Value Object | Correo electrónico de contacto del candidato (validado: formato de email, único globalmente en toda la plataforma).                      |
| Teléfono del Candidato | `CandidatePhone`     | Value Object | Número de teléfono del candidato (opcional, validado por formato).                                                                       |
| Referencia al CV       | `CvFileId`           | Atributo     | Identificador del archivo del CV almacenado externamente en el módulo `File Storage`.                                                    |

## Términos prohibidos

| ❌ No usar                                       | ✅ Usar                           | Motivo                                                                                               |
| ------------------------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Applicant`                                      | `Candidate`                       | El término oficial del dominio es Candidate.                                                         |
| `User` (como sinónimo de candidato)              | `Candidate`                       | User representa una identidad administrada por Identity, no a la persona que busca empleo.           |
| `Account` (como sinónimo de perfil de candidato) | `Candidate` o `Candidate Profile` | Account puede confundirse con una cuenta de autenticación.                                           |
| `Resume`                                         | `CV` o `CvFileId`                 | Se utiliza CV para referirse al documento y CvFileId para su referencia.                             |
| `TenantId`                                       | No aplica                         | Candidate es global y no pertenece a ningún Tenant.                                                  |
| `Registration` (cuando se refiere a postularse)  | `Quick Apply`                     | Registration se reserva para el proceso de creación de una cuenta, no para postularse a una vacante. |

> **Nota:** El dominio Candidate administra el perfil y ciclo de vida de los buscadores de empleo. Conceptos como **Applicant** o Resume no deben utilizarse como sinónimos. Conceptos como User y **AuthenticationAccount** pertenecen a los dominios **Identity** y **Authentication**, y solo se referencian mediante userId cuando el candidato decide vincular su cuenta. El candidato es una entidad global, por lo que nunca debe tener un tenantId.

---

## Convenciones del dominio

- Todo el código del dominio se escribirá en inglés.
- Cada concepto tendrá un único nombre; no se utilizarán sinónimos.
- Si aparece un nuevo concepto durante el desarrollo, primero deberá incorporarse al Lenguaje Ubicuo antes de implementarse.
- El email del `Candidate` (`CandidateEmail`) es único a nivel global en toda la plataforma, no por `Tenant`.
- El `Candidate` es una entidad global: no pertenece a ningún `Tenant` y no posee el atributo `tenantId`.
- La vinculación entre `Candidate` y `User` es opcional y se representa mediante el atributo `userId` (que puede ser `null`).
- Conceptos como `Job`, `Application`, `Pipeline` o `Stage` pertenecen al dominio ATS.
- Conceptos como `User`, `AuthenticationAccount`, `Password` o `Session` pertenecen a los dominios Identity y Authentication.
- Conceptos como `File`, `Storage` o `Upload` pertenecen al dominio File Storage.
- El estado `UNVERIFIED` es el estado inicial por defecto de todo `Candidate` recién creado.
- El estado `VERIFIED` es un requisito indispensable para que un `Candidate` pueda vincularse a un `User` y acceder al `Candidate Portal`.

## Resultado

Con este documento se da por finalizado el modelado inicial del dominio Candidate para el MVP de Neltrik.

A partir de este punto, el desarrollo continuará utilizando **Spec-Driven Development (SDD)**, tomando este documento como la fuente de verdad del dominio.

## Ubicación dentro del repositorio

```text
modules/
└── candidate/
    └── docs/
        └── DDD.md
```

## Documentación oficial

Este documento debe mantenerse actualizado conforme evolucione el dominio y constituye la documentación oficial del módulo Candidate.

## Dependencias del dominio

El dominio Candidate depende de los siguientes dominios del Core:

- **Authentication:** para delegar la creación de credenciales y la gestión de sesiones cuando un candidato completa el flujo de reclamación de cuenta.
- **Identity:** para almacenar la entidad `User` básica una vez que el candidato se registra y vincula su cuenta.
- **File Storage:** para almacenar el CV del candidato (referenciado mediante `cvFileId`).
- **Notifications:** para el envío de correos electrónicos de confirmación de aplicación y de los `Magic Links` de reclamación.

### Dominios que consumen Candidate

Los demás dominios podrán utilizar Candidate para interactuar con candidatos:

- **ATS:** consume la API de Candidate para buscar o crear candidatos durante el proceso de postulación (`Quick Apply`) y evitar duplicados.
- **Authorization:** consulta el estado de vinculación para validar el acceso al `Candidate Portal`.

### Dependencias compartidas

El dominio Candidate puede depender de componentes ubicados en `shared` y de las APIs públicas de los módulos del Core mencionados.
