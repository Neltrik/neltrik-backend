# OrganizationUser Entity

## 1. Entidad

La entidad `OrganizationUser` representa la identidad digital de una persona que utiliza Neltrik y pertenece obligatoriamente a una única organización (Tenant).

Cada OrganizationUser constituye la identidad base dentro de la plataforma para empleados, reclutadores o administradores. Los roles específicos que desempeña dentro de las organizaciones a las que pertenece son administrados por el dominio Company a través de la entidad `Membership`.

### OrganizationUser

| Campo         | Descripción                                                         |
| ------------- | ------------------------------------------------------------------- |
| `id`          | Identificador único del OrganizationUser (UUID).                    |
| `firstName`   | Nombre del OrganizationUser.                                        |
| `lastName`    | Apellido del OrganizationUser.                                      |
| `email`       | Correo electrónico único que identifica al OrganizationUser.        |
| `tenantId`    | Identificador del Tenant al que pertenece obligatoriamente.         |
| `status`      | Estado actual del OrganizationUser.                                 |
| `version`     | Versión del registro para control de concurrencia optimista.        |
| `createdAt`   | Fecha de creación del OrganizationUser.                             |
| `updatedAt`   | Fecha de la última actualización del OrganizationUser.              |
| `suspendedAt` | Fecha en la que el OrganizationUser fue suspendido, cuando aplique. |

### Consideraciones

- El correo electrónico constituye el identificador público del OrganizationUser dentro de la plataforma.
- El atributo `email` será modelado como un Value Object durante la implementación del dominio.
- Todo OrganizationUser pertenece obligatoriamente a un único Tenant (`tenantId` es obligatorio).
- El término `User` está prohibido en este contexto; se debe usar exclusivamente `OrganizationUser`.

## 2. Relaciones

La entidad **OrganizationUser** mantiene las siguientes relaciones:

```text
Tenant

1 ─────── N OrganizationUsers


OrganizationUser

1 ─────── N Memberships
```

### Descripción

- Un Tenant puede tener múltiples OrganizationUsers.
- Todo OrganizationUser pertenece a un único Tenant.
- Un OrganizationUser puede tener múltiples Memberships (uno por cada Company a la que pertenece dentro de su Tenant).
- Todo Membership vincula a un OrganizationUser con una Company y un Role.
- El Tenant proporciona el contexto organizacional utilizado para garantizar el aislamiento de los OrganizationUsers.
- El Role (asignado a través de Membership) determina los permisos que el OrganizationUser tendrá dentro de una Company específica.

> **Nota:** La administración de los **Roles** pertenece al dominio **Authorization**. La administración de la relación entre **OrganizationUser**, **Company** y **Role** pertenece al dominio **Company** a través de la entidad **Membership**. La entidad **OrganizationUser** no mantiene ninguna referencia directa a roles ni a companies.

## 3. Enums

La entidad **OrganizationUser** utiliza los siguientes tipos enumerados para garantizar la integridad de los datos.

### 3.1 OrganizationUserStatus

Representa el estado actual del usuario.

| Estado      | Descripción                                                    |
| ----------- | -------------------------------------------------------------- |
| `ACTIVE`    | El usuario se encuentra activo y puede utilizar la plataforma. |
| `SUSPENDED` | El usuario fue suspendido y no puede acceder a la plataforma.  |

## 3.2 Value Objects

### Email

Representa el correo electrónico del OrganizationUser.

**Características:**

- **Formato:** formato de email válido (RFC 5322).
- **Longitud:** entre 5 y 255 caracteres.
- **Unicidad:** único dentro de toda la plataforma Neltrik.

**Restricciones:**

- No puede estar vacío.
- Debe contener `@`.
- Debe tener un dominio válido.

## 4. Reglas de negocio

### 4.1 Creación

- El `firstName` del OrganizationUser es obligatorio (no vacío).
- El `lastName` del OrganizationUser es obligatorio (no vacío).
- El `email` es obligatorio y debe ser un Value Object válido.
- El `email` debe ser único dentro de toda la plataforma.
- Todo OrganizationUser debe pertenecer obligatoriamente a un Tenant (`tenantId` obligatorio).
- Todo OrganizationUser recién creado inicia con el estado `ACTIVE`.
- La creación de un OrganizationUser solo puede ser realizada por un actor autorizado (ej. `PlatformAdmin`, `OwnerTenantAdmin`).

### 4.2 Actualización

#### Campos actualizables

Los siguientes campos pueden modificarse según el caso de uso y el nivel de autorización correspondiente:

- `firstName`
- `lastName`

> **Nota:** La actualización del correo electrónico (email) no forma parte del alcance del MVP.

#### Campos no actualizables

Los siguientes campos no pueden modificarse mediante ningún caso de uso del dominio:

- `id`
- `email`
- `tenantId`
- `createdAt`

#### Restricciones

- Solo actores autorizados pueden actualizar la información de otros OrganizationUsers.
- Todo OrganizationUser puede actualizar únicamente la información permitida de su propia identidad.
- Un OrganizationUser con estado `SUSPENDED` puede ser actualizado únicamente por un actor autorizado (no puede auto-actualizarse).

### 4.3 Suspensión

- Solo actores autorizados pueden suspender un OrganizationUser.
- Solo un OrganizationUser con estado `ACTIVE` puede ser suspendido.
- Al suspender un OrganizationUser, su `status` cambia a `SUSPENDED`.
- Al suspender un OrganizationUser, el sistema registra la fecha actual en `suspendedAt`.
- Un OrganizationUser suspendido no puede acceder a la plataforma ni realizar acciones.

### 4.4 Reactivación

- Solo actores autorizados pueden reactivar un OrganizationUser.
- Solo un OrganizationUser con estado `SUSPENDED` puede ser reactivado.
- Al reactivar un OrganizationUser, su `status` cambia a `ACTIVE`.
- Al reactivar un OrganizationUser, el campo `suspendedAt` se establece en `NULL`.

### 4.5 Aislamiento

- Todo OrganizationUser pertenece exactamente a un único Tenant.
- Un OrganizationUser nunca puede pertenecer simultáneamente a múltiples Tenants.
- El Tenant proporciona el contexto organizacional utilizado por Identity para garantizar el aislamiento de los OrganizationUsers entre organizaciones.

## 5. Modelo físico (Base de datos)

### 5.1 Tabla

**Nombre sugerido:**

`organization_users`

### 5.2 Columnas

| Columna        | Tipo         | Null | Default             | Observación                       |
| -------------- | ------------ | ---- | ------------------- | --------------------------------- |
| `id`           | UUID         | ❌   | `gen_random_uuid()` | PK                                |
| `first_name`   | VARCHAR(100) | ❌   | —                   | Nombre del OrganizationUser       |
| `last_name`    | VARCHAR(100) | ❌   | —                   | Apellido del OrganizationUser     |
| `email`        | VARCHAR(255) | ❌   | —                   | UNIQUE, correo electrónico        |
| `tenant_id`    | UUID         | ❌   | —                   | FK, referencia al Tenant          |
| `status`       | ENUM         | ❌   | `ACTIVE`            | OrganizationUserStatus            |
| `version`      | INTEGER      | ❌   | `0`                 | Control de concurrencia optimista |
| `created_at`   | TIMESTAMP    | ❌   | `NOW()`             | Fecha de creación                 |
| `updated_at`   | TIMESTAMP    | ❌   | `NOW()`             | Fecha de última actualización     |
| `suspended_at` | TIMESTAMP    | ✅   | `NULL`              | Fecha de suspensión               |

---

### 5.3 Restricciones

- `id` es la clave primaria (UUID generado automáticamente).
- `email` debe ser único dentro de toda la plataforma.
- `tenant_id` es obligatorio y referencia al Tenant al que pertenece el OrganizationUser.
- `status` inicia con el valor `ACTIVE`.
- `suspended_at` solo debe contener un valor (no nulo) cuando el OrganizationUser se encuentre en estado `SUSPENDED`.

---

## 5.4 Índices

- `PK(id)`
- `UNIQUE(email)`
- `INDEX(tenant_id)`
- `INDEX(status)`
