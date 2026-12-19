# Candidate Entity

## 1. Entidad

La entidad Candidate representa a una persona que busca empleo y puede postularse a vacantes dentro de la plataforma Neltrik, independientemente de si se ha registrado o no en el sistema.

Cada Candidate constituye una unidad independiente dentro del dominio Candidate y es global a toda la plataforma (no pertenece a ningún Tenant).

Un Candidate puede existir en dos contextos funcionales: sin credenciales (cuando se crea mediante Quick Apply y aún no ha completado el flujo de Magic Link) o con credenciales (cuando el módulo Authentication le ha creado una AuthenticationAccount asociada).

El Candidate no conoce los detalles de autenticación (contraseñas, sesiones, credenciales); esa responsabilidad pertenece al módulo Authentication mediante la entidad AuthenticationAccount, que referencia al Candidate por su id en el campo userId.

El Candidate tampoco conoce el historial de aplicaciones a vacantes; esa responsabilidad pertenece al módulo ATS.

## Atributos

### Candidate

| Campo        | Descripción                                                                             |
| ------------ | --------------------------------------------------------------------------------------- |
| `id`         | Identificador único del candidato (UUID).                                               |
| `name`       | Nombre completo del candidato.                                                          |
| `email`      | Correo electrónico de contacto del candidato (único globalmente en toda la plataforma). |
| `phone`      | Número de teléfono del candidato (opcional).                                            |
| `cvFileId`   | Identificador del archivo del CV almacenado en File Storage (opcional).                 |
| `createdAt`  | Fecha de creación del candidato.                                                        |
| `updatedAt`  | Fecha de la última actualización del candidato.                                         |
| `deleted_at` | Fecha en la que el candidato fue eliminado lógicamente, cuando aplique.                 |

## Consideraciones

- Todo Candidate posee un id único (UUID generado automáticamente).
- Todo Candidate posee un name válido (no vacío y con longitud definida).
- Todo Candidate posee un email único globalmente en toda la plataforma (no por Tenant).
- Todo Candidate puede tener un phone opcional.
- Todo Candidate puede tener un cvFileId opcional (referencia al módulo File Storage).
- Los Candidates son globales: no pertenecen a ningún Tenant (no tienen tenantId).
- Un Candidate recién creado no tiene credenciales de autenticación; puede aplicar a vacantes, pero no puede acceder al Candidate Portal.
- Un Candidate accede al Candidate Portal únicamente cuando el módulo Authentication le ha creado una AuthenticationAccount asociada (referenciada por userId = candidate.id) con emailVerified = true.
- El estado de verificación del candidato se deriva de la existencia y estado de su AuthenticationAccount asociada en el módulo Authentication; el Candidate no almacena este estado.
- El Candidate NO tiene userId ni se vincula con OrganizationUser de Identity; es una entidad completamente separada con su propio ciclo de vida de autenticación.
- El cvFileId apunta al File en File Storage, y el histórico de versiones del CV lo maneja File Storage internamente mediante FileVersion.
- El Candidate es la raíz de su propio agregado.

## 2. Relaciones

La entidad **Candidate** mantiene las siguientes relaciones:

```text
Candidate
1 ─────── 0..1 AuthenticationAccount


Candidate
1 ─────── 0..1 File
```

## Descripción

- Un Candidate puede tener cero o una AuthenticationAccount asociada (solo si completó el flujo de registro).
- Una AuthenticationAccount referencia a un único Candidate mediante el campo userId (sin FK, solo referencia por ID).
- Un Candidate puede tener cero o un File asociado como CV (referenciado por cvFileId).
- El Candidate es global: no pertenece a ningún Tenant.

> **Nota:** El `Candidate` es la identidad global de una persona que busca empleo, independiente de cualquier `Tenant`. La `AuthenticationAccount` es una entidad del módulo `Authentication` que referencian al `Candidate` por su id en el campo userId (sin FK). El `Candidate` no conoce los detalles de autenticación (contraseñas, sesiones, verificaciones); solo sabe que si existe una `AuthenticationAccount` con su id, entonces puede acceder al `Candidate` Portal. El `File` asociado como CV es una entidad del módulo `File Storage`; el `Candidate` solo referencia el cvFileId del archivo actual. El `Candidate` no conoce ni gestiona sus Applications; esas son entidades del módulo ATS que referencian al `Candidate` por su id.

## 3. Tipos

### 3.1 Enums

> **Nota:** La entidad `Candidate` no define enums propios en el MVP.

### 3.2 Value Objects

#### Email

Representa el correo electrónico del candidato.

- **Formato:** formato de email válido (RFC 5322).
- **Longitud:** entre 5 y 255 caracteres.
- **Unicidad:** único globalmente en toda la plataforma (no por Tenant).
- **Restricciones:**
    - No puede estar vacío.
    - Debe contener `@`.
    - Debe tener un dominio válido.

#### Phone

Representa el número de teléfono del candidato.

- **Formato:** código de país soportado seguido del número nacional (ejemplo: `+573001234567`).
- **Longitud:** variable según el país (determinada por el catálogo de códigos de país soportados).
- **Unicidad:** no aplica.
- **Restricciones:**
    - Debe comenzar con un código de país soportado (catálogo extensible).
    - La longitud del número nacional debe cumplir con las reglas del país específico.
    - Puede contener guiones o espacios para legibilidad.
    - Los guiones y espacios se normalizan al almacenar.
    - Solo se aceptan números de países explícitamente soportados en el catálogo.

**Nota sobre el catálogo:** El catálogo de códigos de país es extensible y se mantiene en el Value Object Phone. Inicialmente soporta Colombia (+57), pero puede extenderse para incluir otros países según las necesidades del negocio.

# 4. Reglas de negocio

## 4.1 Creación

- El Candidate debe poseer un id único (UUID generado automáticamente).
- No puede existir más de un Candidate con el mismo UUID.
- El Candidate debe poseer un name no vacío (entre 1 y 255 caracteres).
- El Candidate debe poseer un email único globalmente en toda la plataforma (no por Tenant).
- No puede existir más de un Candidate con el mismo email.
- El Candidate puede tener un phone opcional (formato válido con código de país).
- El Candidate puede tener un cvFileId opcional (referencia al módulo File Storage).
- El Candidate es global: no pertenece a ningún Tenant (no tiene tenantId).
- Todo Candidate recién creado registra la fecha de creación (createdAt).
- Si ya existe un Candidate con el email proporcionado, el sistema reutiliza el registro existente en lugar de crear uno nuevo.

## 4.2 Gestión

- Un Candidate puede ser actualizado por su dueño (nombre, teléfono, CV).
- Los Candidates nunca se eliminan físicamente; se marcan como eliminados lógicamente (deletedAt).
- El proceso de eliminación:
    1. Revocar todas las sesiones activas del candidato.
    2. Marcar el candidato como eliminado (deletedAt).
    3. Emitir evento de dominio `CandidateDeletedEvent` (BullMQ).
    4. Los módulos consumidores (ATS, File Storage, Authentication, Notifications) escuchan el evento y purgan sus propias referencias al candidato.
- El Candidate solo emite el evento; cada módulo es responsable de limpiar sus propios registros huérfanos.
- La limpieza es asíncrona (eventual consistency).

## 4.3 Aislamiento

- Todo Candidate es global: no pertenece a ningún Tenant.
- Un Candidate puede aplicar a vacantes de cualquier Tenant y cualquier Company dentro de la plataforma.
- El email del Candidate es único globalmente, no por Tenant.
- Cada Tenant solo puede ver los Candidates que han aplicado a sus propios Jobs (a través del módulo ATS).
- Un Tenant no puede ver el perfil completo de un Candidate que no ha aplicado a sus vacantes.
- El Candidate tiene control total sobre sus propios datos (actualización, eliminación).

## 4.4 Campos actualizables

Los siguientes campos pueden modificarse mediante casos de uso del dominio:

- name
- phone
- cvFileId

### Campos no actualizables

Los siguientes campos no pueden modificarse mediante ningún caso de uso del dominio:

- id
- email
- createdAt
- deletedAt

## 4.5 Restricciones generales

- Solo el propio Candidate (a través del Candidate Portal) puede modificar sus datos personales.
- Ningún otro actor (ni siquiera administradores de Tenant o de plataforma) puede modificar los datos personales de un Candidate.
- Los administradores de Tenant solo pueden ver los datos de los Candidates que han aplicado a sus vacantes, a través del módulo ATS.
- El módulo Candidate no expone funcionalidades administrativas para la plataforma; solo gestiona el ciclo de vida del propio candidato.
- Toda operación sobre un Candidate debe respetar las 8 capas de autorización del sistema.
- Los módulos consumidores (ATS, Notifications) solo pueden consultar los Candidates a través del contrato CandidateApi; no pueden modificarlos directamente.
- Un Candidate puede acceder al Candidate Portal únicamente cuando existe una AuthenticationAccount asociada (referenciada por userId = candidate.id) con emailVerified = true.
- Un Candidate sin AuthenticationAccount asociada no puede acceder al Candidate Portal.
- Un Candidate con AuthenticationAccount asociada pero con emailVerified = false no puede acceder al Candidate Portal.
- El estado de verificación del candidato se deriva de la existencia y estado de su AuthenticationAccount asociada; el Candidate no almacena este estado.

# 5. Modelo físico (Base de datos)

## 5.1 Tabla

Nombre sugerido:

- `candidates`

## 5.2 Columnas

| Columna    | Tipo         | Null | Default           | Observación                                            |
| ---------- | ------------ | ---- | ----------------- | ------------------------------------------------------ |
| id         | UUID         | ❌   | gen_random_uuid() | PK                                                     |
| name       | VARCHAR(255) | ❌   | —                 | Nombre completo del candidato                          |
| email      | VARCHAR(255) | ❌   | —                 | Correo electrónico único globalmente                   |
| phone      | VARCHAR(20)  | ✅   | NULL              | Número de teléfono con código de país (opcional)       |
| cv_file_id | UUID         | ✅   | NULL              | Referencia al archivo CV en File Storage (opcional)    |
| created_at | TIMESTAMP    | ❌   | NOW()             | Fecha de creación                                      |
| updated_at | TIMESTAMP    | ❌   | NOW()             | Fecha de última actualización                          |
| deleted_at | TIMESTAMP    | ✅   | NULL              | Fecha en la que el candidato fue eliminado lógicamente |

## 5.3 Restricciones

- `id` es la clave primaria (UUID generado automáticamente).
- `name` es obligatorio (no puede estar vacío, entre 1 y 255 caracteres).
- `email` es obligatorio, único globalmente en toda la plataforma (no por Tenant).
- `phone` es opcional; si no es NULL, debe tener formato válido con código de país.
- `cv_file_id` es opcional; si no es NULL, debe referenciar un File válido en File Storage.
- `deleted_at` solo debe contener un valor (no nulo) cuando el Candidate se encuentre eliminado lógicamente.
- Los Candidates son globales: no tienen `tenant_id` (no pertenecen a ningún Tenant).
- Los Candidates nunca se eliminan físicamente; pueden quedar inactivos, pero se conservan por historial.
- El estado de verificación del candidato no se almacena en esta tabla; se deriva de la existencia y estado de su `AuthenticationAccount` asociada en el módulo Authentication.

## 5.4 Índices

- `PK (id)`
- `UNIQUE (email)`
- `INDEX (phone)`
- `INDEX (cv_file_id)`
- `INDEX (deleted_at)`
