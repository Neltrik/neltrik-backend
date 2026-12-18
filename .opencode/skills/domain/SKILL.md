---
name: domain
description: Convenciones y directrices de implementación para la capa Domain de todos los módulos de Neltrik.
---

# Skill de Domain

## 1. Propósito

Definir las convenciones y los estándares de implementación para la capa Domain de todos los módulos de Neltrik.

Esta Skill establece cómo debe organizarse e implementarse el código de Domain, independientemente del módulo o de la funcionalidad que se esté desarrollando.

**Separación de responsabilidades:**

- Esta Skill define las convenciones técnicas, estructurales y arquitectónicas de Domain.
- La documentación DDD define los conceptos, el lenguaje y las reglas del dominio.
- La documentación SDD define los requisitos y comportamientos específicos de las funcionalidades.

Esta Skill no debe introducir ni asumir conceptos, reglas de negocio o decisiones particulares de ningún módulo.

## 2. Convenciones generales

- Todo el código, identificadores, nombres de clases, métodos, propiedades y comentarios deben escribirse en inglés.
- La documentación de instrucciones puede estar escrita en español.
- Seguir las convenciones y la organización de carpetas establecidas en el proyecto.
- Mantener las reglas de negocio dentro de la capa Domain.
- No introducir conceptos, reglas de negocio, validaciones o comportamientos que no estén definidos en la documentación correspondiente.
- Utilizar la terminología establecida en el DDD de cada módulo.
- Mantener las implementaciones enfocadas en los requisitos de la funcionalidad que se está desarrollando.
- No introducir abstracciones innecesarias, soluciones genéricas ni patrones adicionales.
- Mantener una única denominación oficial para cada concepto del dominio.

## 3. Estructura de carpetas

Cada módulo debe mantener una única estructura de organización para su capa Domain. Todas las entidades, Value Objects, errores, interfaces y tipos deben integrarse en las carpetas correspondientes de esa estructura.

**No crear estructuras Domain independientes para entidades o funcionalidades individuales.**

La organización general es:

```text
domain/
├── entities/
│   ├── [entity]/
│   │   ├── index.ts
│   │   └── index.test.ts
│   └── index.ts
├── errors/
│   ├── [entity]/
│   │   ├── [error]/
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── value-objects/
│   │   ├── [error]/
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── index.ts
│   └── messages.ts
├── interfaces/
│   ├── [repository]/
│   │   └── index.ts
│   └── index.ts
├── types/
│   ├── [entity]/
│   │   └── index.ts
│   └── index.ts
└── value-objects/
    ├── [value-object]/
    │   ├── index.ts
    │   └── index.test.ts
    └── index.ts
```

### Reglas de estructura

- Cada carpeta principal de Domain debe tener su propio `index.ts`.
- Las carpetas internas que contienen elementos de Domain también deben seguir la convención de exportación mediante `index.ts`.
- Los tests deben ubicarse junto a la implementación que prueban, utilizando el nombre `index.test.ts`.
- Los mensajes y códigos de errores deben centralizarse en `errors/messages.ts`.
- Mantener la organización de carpetas y los nombres establecidos en el proyecto.
- Agregar carpetas o archivos adicionales únicamente cuando exista una necesidad justificada por los requisitos de la funcionalidad.
- Las nuevas entidades deben ubicarse dentro de `entities/`, sus errores dentro de `errors/`, sus tipos dentro de `types/` y sus contratos dentro de `interfaces/`, siguiendo la organización existente.
- Antes de crear carpetas, comprobar si ya existe la ubicación correspondiente. No duplicar carpetas principales ni crear una estructura paralela para una entidad o funcionalidad.

## 4. Entidades

Las entidades deben seguir las convenciones de implementación establecidas en el proyecto.

### Convenciones de implementación

- Utilizar una clase para representar cada entidad.
- Almacenar el estado de la entidad en una propiedad `private readonly props`.
- Utilizar un constructor privado.
- Proporcionar un método estático `create()` para crear nuevas instancias.
- Proporcionar un método estático `restore()` para reconstruir instancias a partir de un estado persistido.
- Implementar métodos privados de validación cuando sean necesarios.
- Implementar métodos públicos de comportamiento según las responsabilidades definidas para la entidad.
- Exponer las propiedades mediante getters públicos cuando corresponda.
- Mantener los tipos específicos de cada entidad dentro de `types/[entity]/`.

### Reglas de implementación

- Implementar únicamente los comportamientos y validaciones especificados en la documentación DDD y SDD.
- Aplicar valores predeterminados durante la creación únicamente cuando estén definidos por los requisitos del dominio.
- Asegurar que `restore()` reconstruya el estado persistido sin aplicar valores predeterminados de creación ni modificar los valores existentes.
- Preservar las propiedades inmutables según la especificación de cada entidad.
- Actualizar las marcas de tiempo únicamente mediante los comportamientos que lo requieran.
- No modificar propiedades mediante métodos de actualización ordinarios cuando la especificación reserve esos cambios para comportamientos específicos.

La estructura de implementación es una convención técnica. Las propiedades, validaciones, comportamientos y reglas de negocio dependen exclusivamente de la especificación de cada entidad.

## 5. Value Objects

Los Value Objects deben seguir las convenciones de implementación establecidas en el proyecto.

### Convenciones de implementación

- Utilizar una clase para representar cada Value Object.
- Utilizar un constructor privado.
- Proporcionar un método estático `create()`.
- Implementar métodos privados de validación cuando sean necesarios.
- Aplicar normalización cuando esté definida en los requisitos del dominio.
- Exponer el valor mediante un getter público.
- Implementar `equals()` cuando la comparación por valor sea relevante para el Value Object.

### Value Objects compartidos

- Los Value Objects deben ubicarse dentro de `value-objects/`, no dentro de las carpetas individuales de las entidades.
- Compartir Value Objects entre entidades del mismo módulo cuando el diseño del dominio así lo establezca.
- No duplicar un Value Object existente para adaptarlo a una entidad individual.
- Reutilizar las implementaciones existentes cuando satisfagan los requisitos.
- No modificar el comportamiento ni las reglas de validación de un Value Object compartido para adaptarlo a una funcionalidad sin autorización explícita.

Las propiedades, reglas de validación, normalización y comportamientos de cada Value Object deben estar definidos en la documentación correspondiente.

## 6. Errores de dominio

Los errores de dominio deben seguir las convenciones de implementación existentes en el proyecto.

### Convenciones de implementación

- Los errores de dominio deben extender la clase base `DomainError` existente.
- Centralizar los mensajes y códigos de error en `errors/messages.ts`.
- Utilizar las constantes `ERROR_MESSAGES` y `DOMAIN_ERROR_CODES`.
- Implementar clases individuales para cada error en sus directorios correspondientes.
- Exportar los errores mediante los archivos `index.ts` correspondientes.

### Organización

- Los errores específicos de una entidad deben ubicarse dentro de `errors/[entity]/`.
- Los errores relacionados con Value Objects deben ubicarse dentro de `errors/value-objects/`.
- Mantener los mensajes y códigos de error consistentes con las convenciones existentes.

No crear nuevos tipos de error a menos que representen una condición requerida por las reglas del dominio.

## 7. Interfaces de repositorios

Los contratos de repositorio deben ubicarse dentro de `interfaces/`.

### Convenciones de implementación

- Definir los contratos de repositorio mediante clases abstractas, siguiendo las convenciones existentes en el proyecto.
- Ubicar cada contrato de repositorio en su directorio correspondiente.
- Definir únicamente las operaciones requeridas por las responsabilidades del dominio.
- Mantener los detalles de implementación de persistencia fuera de la capa Domain.
- Exportar los contratos de repositorio mediante los archivos `index.ts` correspondientes.

Las implementaciones concretas de los repositorios pertenecen a la capa Infrastructure.

## 8. Tipos de Domain

- Definir los tipos específicos de cada entidad dentro de `types/[entity]/`.
- Utilizar tipos para representar el estado y las estructuras necesarias para la implementación de Domain.
- Seguir las convenciones de nombres y organización existentes.
- Exportar los tipos mediante los archivos `index.ts` correspondientes.
- No duplicar tipos ni introducir abstracciones innecesarias.

## 9. Tests

Los tests deben seguir las convenciones existentes de Jest.

### Tests de entidades

Probar los comportamientos que correspondan a cada entidad:

- Creación.
- Restauración.
- Valores predeterminados definidos en la especificación.
- Reglas de validación.
- Getters públicos.
- Comportamientos de dominio.
- Cambios de estado.
- Preservación de propiedades inmutables.

### Tests de Value Objects

Probar los comportamientos que correspondan a cada Value Object:

- Creación.
- Normalización.
- Reglas de validación.
- Getters públicos.
- Igualdad mediante `equals()`, cuando esté implementado.

### Reglas generales de testing

- Ubicar los tests junto a su implementación utilizando `index.test.ts`.
- Seguir las convenciones existentes de nombres y organización de tests.
- Probar los requisitos reales del dominio, no detalles de implementación que no formen parte de su contrato.
- No introducir reglas de negocio adicionales mediante los tests.
- No modificar el comportamiento de la implementación únicamente para facilitar los tests.

## 10. Límites arquitectónicos

La capa Domain debe permanecer independiente de las demás capas de la aplicación.

### Dependencias permitidas

Utilizar componentes y tipos compartidos existentes cuando sean necesarios y estén permitidos por la arquitectura del proyecto, por ejemplo:

- Abstracciones compartidas de errores de dominio.
- Tipos y constantes compartidos.

Seguir las convenciones de importación establecidas en el repositorio.

### Dependencias prohibidas

La capa Domain no debe depender de:

- Application.
- Infrastructure.
- Presentation.
- Implementaciones internas del Domain de otros módulos.

No introducir dependencias entre módulos ni evadir los límites arquitectónicos establecidos.

## 11. Instrucciones de implementación

Antes de implementar una funcionalidad en Domain:

1. Leer la documentación DDD y SDD correspondiente.
2. Inspeccionar la estructura y las implementaciones existentes en el módulo.
3. Identificar la estructura existente de Domain y utilizarla como ubicación de todas las implementaciones nuevas. No crear una estructura alternativa ni reorganizar la existente.
4. Identificar los Value Objects, errores y tipos existentes que puedan reutilizarse.
5. Identificar los archivos y elementos exactos que requiere la especificación.
6. Seguir la estructura y las convenciones de implementación establecidas para Domain.

Durante la implementación:

- Implementar únicamente lo requerido por el DDD y SDD.
- Respetar las convenciones técnicas y arquitectónicas de esta Skill.
- No copiar reglas de negocio de otras entidades o módulos.
- No modificar archivos ni implementaciones que estén fuera del alcance.
- No realizar refactorizaciones ni cambios arquitectónicos no solicitados.
- No modificar componentes compartidos para adaptar una funcionalidad sin autorización explícita.
- No tomar decisiones de negocio o arquitectura de manera independiente.

### Condiciones para detener la implementación

Detener la implementación y solicitar aclaraciones cuando:

- La documentación DDD y SDD presente contradicciones.
- Los requisitos estén incompletos o sean ambiguos.
- Una regla de negocio necesaria no esté definida.
- Una implementación existente entre en conflicto con los requisitos especificados.
- Un cambio requiera modificar comportamientos compartidos o la arquitectura fuera del alcance aprobado.

No resolver estas situaciones inventando requisitos ni tomando decisiones por cuenta propia.
