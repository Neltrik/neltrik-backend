# Candidate — Contexto del dominio

## 1. Propósito

El dominio Candidate representa a las personas que buscan empleo y pueden postularse a vacantes dentro de Neltrik, independientemente de si tienen una cuenta registrada en la plataforma.

Candidate es una entidad global de la plataforma. No pertenece a ningún Tenant y mantiene su propio ciclo de vida, independiente de las credenciales de autenticación.

Este documento proporciona a OpenCode el contexto específico necesario para implementar el Domain de Candidate.

## 2. Responsabilidades y límites del dominio

### Responsabilidades

Candidate es responsable de:

- Representar a una persona que busca empleo.
- Mantener su información personal.
- Administrar su dirección de email y número de teléfono.
- Mantener una referencia opcional a su CV.
- Administrar su ciclo de vida.
- Permitir la creación de un Candidate sin necesidad de que tenga credenciales de autenticación.
- Permitir la eliminación lógica de un Candidate.

### Límites

Candidate:

- No pertenece a ningún Tenant.
- No administra credenciales, contraseñas ni sesiones.
- No administra AuthenticationAccount.
- No administra postulaciones o Applications.
- No administra vacantes.
- No administra archivos ni versiones de CV.
- No administra el proceso de verificación del email.
- No implementa funcionalidades de autenticación.

### Relaciones con otros módulos

Otros módulos pueden consumir las capacidades públicas de Candidate mediante los contratos correspondientes.

- **ATS:** puede consumir información de Candidate para los procesos relacionados con postulaciones.
- **Authentication:** puede relacionarse con Candidate durante los procesos de registro y autenticación.
- **Notifications:** puede consumir la información necesaria para sus procesos de notificación.
- **File Storage:** administra los archivos. Candidate únicamente conserva una referencia al CV mediante `cvFileId`.

Candidate no debe importar directamente implementaciones internas de otros módulos ni asumir responsabilidades que les pertenecen.

## 3. Entidad Candidate

### 3.1. Descripción

`Candidate` representa a una persona que busca empleo dentro de Neltrik.

Es una entidad global, identificada de manera única mediante `id`.

Puede existir sin una cuenta de autenticación y posteriormente relacionarse con el proceso de registro correspondiente.

### 3.2. Propiedades

| Propiedad   | Tipo        | Obligatorio | Descripción                                          |
| ----------- | ----------- | ----------- | ---------------------------------------------------- |
| `id`        | UUID        | Sí          | Identificador único de Candidate.                    |
| `name`      | String      | Sí          | Nombre de la persona.                                |
| `email`     | Email       | Sí          | Dirección de email única globalmente.                |
| `phone`     | Phone       | No          | Número de teléfono de la persona.                    |
| `cvFileId`  | UUID        | No          | Referencia al archivo CV almacenado en File Storage. |
| `createdAt` | Date        | Sí          | Fecha de creación.                                   |
| `updatedAt` | Date        | Sí          | Fecha de última actualización.                       |
| `deletedAt` | Date o null | No          | Fecha de eliminación lógica.                         |

### 3.3. Inmutabilidad

Las siguientes propiedades no pueden modificarse mediante el comportamiento ordinario de actualización:

- `id`
- `email`
- `createdAt`

`deletedAt` tampoco puede modificarse mediante `update()`. Su modificación pertenece exclusivamente al comportamiento de eliminación de la cuenta de Candidate.

### 3.4. Creación

La entidad debe proporcionar:

`create()`

Responsabilidades:

- Crear una nueva instancia de Candidate.
- Recibir las propiedades requeridas.
- Aplicar las validaciones correspondientes.
- Establecer los valores iniciales definidos por el dominio.
- Inicializar el estado de eliminación como no eliminado.

La creación de Candidate no requiere credenciales de autenticación.

### 3.5. Restauración

La entidad debe proporcionar:

`restore()`

Responsabilidades:

- Reconstruir una instancia de Candidate a partir de un estado persistido.
- Restaurar sus Value Objects.
- Preservar los valores y el estado recibidos.
- No aplicar valores predeterminados propios de la creación.
- No modificar las propiedades persistidas durante la restauración.

### 3.6. Actualización

La entidad debe proporcionar:

`update()`

Las propiedades que pueden actualizarse son:

- `name`
- `phone`
- `cvFileId`

Reglas:

- El nombre debe cumplir las validaciones correspondientes.
- El teléfono debe cumplir las reglas del Value Object Phone cuando se proporcione.
- Si `phone` se omite, debe conservarse el teléfono actual.
- Si `phone` se proporciona como `null`, debe establecerse como `null`.
- Si `phone` contiene un valor, debe construirse mediante `Phone.create()`.
- `cvFileId` puede ser nulo.
- La actualización debe modificar `updatedAt`.
- No debe modificar `id`, `email` ni `createdAt`.
- No debe modificar `deletedAt`.
- No debe permitir cambios en propiedades que no formen parte de la actualización definida.

### 3.7. Eliminación lógica

La entidad debe proporcionar:

`softDelete()`

Responsabilidades:

- Marcar a Candidate como eliminado mediante `deletedAt`.
- Preservar la información de la entidad.
- No realizar una eliminación física.
- Mantener el historial y la identidad de Candidate.

Reglas:

- La eliminación corresponde a una acción explícita del propietario de la cuenta Candidate.
- `deletedAt` solamente puede modificarse mediante este comportamiento.
- Una actualización ordinaria no puede eliminar ni restaurar Candidate.
- No debe implementarse eliminación física de la entidad.

La existencia de una cuenta de autenticación no convierte a Candidate en responsable de administrar credenciales o sesiones.

## 4. Value Objects

### 4.1. Email

`Email` representa una dirección de correo electrónico.

Candidate utiliza el Value Object Email compartido existente, sin duplicar su implementación ni modificar sus reglas de validación.

Responsabilidades:

- Validar el formato de la dirección de email.
- Normalizar el valor según las reglas de la implementación compartida.
- Impedir valores inválidos.
- Proporcionar igualdad por valor cuando corresponda.

Métodos requeridos:

- `create()`
- `restore()`

**Restricción de longitud:**

El límite máximo del Value Object compartido es de 255 caracteres.

No modificar el Value Object compartido para aumentar este límite.

### 4.2. Phone

`Phone` representa el número de teléfono de Candidate.

Reglas de validación:

- Debe comenzar con el símbolo `+`.
- Debe contener entre 7 y 20 caracteres.
- Puede contener espacios y guiones.
- Debe representar un número con código de país y número telefónico.

Normalización:

- Eliminar los espacios.
- Eliminar los guiones.

Métodos requeridos:

- `create()`
- `restore()`

El Value Object debe exponer el valor normalizado mediante un getter.

No agregar reglas de validación adicionales que no estén especificadas.

## 5. Unicidad global del email

El email de Candidate debe ser único en toda la plataforma.

Reglas:

- La unicidad no está limitada por Tenant.
- No pueden existir dos Candidate con el mismo email.
- La comprobación de existencia debe realizarse mediante el contrato del repositorio.
- La entidad no debe depender directamente de mecanismos de persistencia para verificar la unicidad.
- El dominio debe representar el conflicto mediante el error correspondiente.

El contrato `CandidateRepository` debe proporcionar la operación necesaria para comprobar la existencia de un email.

## 6. Repository Contract

### CandidateRepository

El dominio debe definir el contrato `CandidateRepository`.

Debe proporcionar las siguientes operaciones:

| Método          | Responsabilidad                                         |
| --------------- | ------------------------------------------------------- |
| `create`        | Crear y persistir un Candidate.                         |
| `get`           | Obtener un Candidate mediante su identificador.         |
| `getByEmail`    | Obtener un Candidate mediante su email.                 |
| `update`        | Actualizar un Candidate.                                |
| `softDelete`    | Ejecutar la eliminación lógica de un Candidate.         |
| `existsByEmail` | Comprobar si existe un Candidate con el email indicado. |

El contrato debe definir las operaciones necesarias para los casos de uso del módulo.

La interfaz no debe contener detalles de implementación de Prisma, PostgreSQL ni otras tecnologías de persistencia.

La implementación concreta corresponde a Infrastructure.

## 7. Errores de dominio

Se deben implementar los siguientes errores:

| Error                          | Responsabilidad                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------- |
| `CandidateNotFoundError`       | Representar la ausencia de un Candidate solicitado.                             |
| `InvalidCandidateEmailError`   | Representar un email inválido para Candidate.                                   |
| `InvalidCandidatePhoneError`   | Representar un teléfono inválido para Candidate.                                |
| `CandidateAlreadyExistsError`  | Representar un conflicto de existencia, especialmente por email duplicado.      |
| `CandidateAlreadyDeletedError` | Representar una operación no permitida sobre un Candidate que ya fue eliminado. |

Los errores deben seguir las convenciones generales de Domain:

- Extender `DomainError`.
- Utilizar los códigos y mensajes centralizados.
- Mantener sus implementaciones en los directorios correspondientes.
- Exportarse mediante los archivos `index.ts`.

No crear errores adicionales sin una necesidad definida por el dominio.

## 8. Modelo de persistencia de referencia

El siguiente modelo Prisma representa la estructura de persistencia aprobada para Candidate.

```prisma
model Candidate {
  id        String    @id @default(uuid()) @db.Uuid
  name      String    @db.VarChar(255)
  email     String    @unique @db.VarChar(255)
  phone     String?   @db.VarChar(20)
  cvFileId  String?   @map("cv_file_id") @db.Uuid
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
  deletedAt DateTime? @map("deleted_at")

  @@index([phone])
  @@index([cvFileId])
  @@index([deletedAt])
  @@map("candidates")
}
```

### Consideraciones

- `id` utiliza UUID.
- `name` admite hasta 255 caracteres.
- `email` tiene una restricción de unicidad en la base de datos.
- `phone` es opcional y admite hasta 20 caracteres.
- `cvFileId` es opcional y almacena una referencia UUID.
- `createdAt` registra la creación.
- `updatedAt` registra la última actualización.
- `deletedAt` permite representar la eliminación lógica.
- Los índices facilitan las consultas por teléfono, referencia al CV y estado de eliminación.

**Importante:** este schema es una referencia de persistencia. No constituye una autorización para modificar el modelo Prisma durante la implementación del Domain.

## 9. Pruebas unitarias

La implementación debe contar con pruebas unitarias para la entidad y sus Value Objects.

### Candidate

Probar:

- Creación correcta.
- Restauración de estado.
- Validación del nombre.
- Validación de las propiedades requeridas.
- Getters.
- Actualización de propiedades permitidas.
- Actualización de `updatedAt`.
- Preservación de propiedades inmutables.
- Eliminación lógica.
- Preservación de datos durante la eliminación.
- Restricciones sobre operaciones relacionadas con una entidad eliminada.

### Email

Probar:

- Creación.
- Restauración.
- Formatos válidos.
- Formatos inválidos.
- Normalización.
- Límite de longitud del Value Object compartido.
- Igualdad cuando corresponda.

### Phone

Probar:

- Creación.
- Restauración.
- Formato válido.
- Formatos inválidos.
- Presencia del símbolo `+`.
- Normalización de espacios y guiones.
- Límites de longitud.

### Cobertura

La card de Jira establece una cobertura mínima del 100% para las pruebas del Domain.

La implementación debe cumplir este criterio sin introducir reglas de negocio artificiales únicamente para aumentar la cobertura.

## 10. Restricciones de implementación

Durante la implementación:

- No introducir `tenantId` en Candidate.
- No introducir credenciales, contraseñas ni sesiones.
- No introducir `AuthenticationAccount` como propiedad de Candidate.
- No introducir aplicaciones o postulaciones dentro de Candidate.
- No introducir lógica de almacenamiento de archivos.
- No introducir verificación de email.
- No realizar eliminación física.
- No modificar el Value Object Email compartido.
- No modificar el schema Prisma.
- No introducir dependencias de NestJS, Prisma ni tecnologías externas en Domain.
- No importar implementaciones internas de otros módulos.
- No inventar propiedades, métodos, validaciones o reglas de negocio adicionales.

Si la documentación DDD, SDD, la card de Jira y las decisiones aprobadas presentan contradicciones, detener la implementación y solicitar aclaración.

## 11. Referencias

Para implementar Candidate, consultar:

- DDD del módulo correspondiente.
- SDD de Candidate.
- Esta documentación de contexto.
- `.opencode/skills/domain/SKILL.md` para las convenciones generales de Domain.
- La card de Jira correspondiente para el alcance y los criterios de aceptación.

La implementación de Candidate debe integrarse en la estructura Domain existente del módulo Identity, respetando las ubicaciones establecidas para `entities`, `errors`, `interfaces`, `types` y `value-objects`.

No crear una carpeta `candidate` que contenga una estructura Domain independiente.

La documentación DDD y SDD aprobada, junto con las decisiones explícitas del proyecto, prevalece sobre cualquier interpretación o suposición realizada durante la implementación.
