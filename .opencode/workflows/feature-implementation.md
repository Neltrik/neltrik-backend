# Workflow: Implementación de funcionalidades

## 1. Recepción de la tarea

Recibirás del usuario:

- La descripción de la tarea de Jira.
- Las rutas de los documentos DDD y SDD correspondientes.
- Cualquier referencia adicional necesaria para la implementación.

Utiliza esta información como fuente principal de requisitos.

## 2. Análisis

Antes de modificar archivos:

1. Lee la tarea de Jira.
2. Consulta los documentos DDD y SDD indicados.
3. Consulta los Skills aplicables.
4. Revisa únicamente el código y las referencias existentes que sean relevantes para la tarea.
5. Identifica las convenciones de organización, nomenclatura, estructura e implementación que debes respetar.

No analices todo el repositorio sin necesidad.

## 3. Validación de requisitos

Comprueba que la información disponible sea suficiente y coherente para implementar la tarea.

Detente y consulta al usuario cuando encuentres:

- Contradicciones entre Jira, DDD, SDD o los Skills.
- Requisitos ambiguos que impidan una implementación fiable.
- Reglas de negocio o decisiones arquitectónicas que no estén definidas.
- Cambios necesarios fuera del alcance autorizado.

No inventes reglas de negocio ni tomes decisiones arquitectónicas por tu cuenta.

## 4. Implementación

Cuando los requisitos sean claros, implementa la tarea completa sin solicitar aprobaciones intermedias.

Durante la implementación:

1. Sigue los requisitos de Jira, DDD y SDD.
2. Respeta los Skills y las convenciones existentes.
3. Ubica cada archivo en la capa y directorio correspondientes, integrándolo en la estructura existente del proyecto. Antes de crear directorios, verifica si ya existe una ubicación establecida para esos elementos. No crees estructuras paralelas ni reorganices las existentes.
4. Mantén los límites arquitectónicos entre capas y módulos.
5. Crea, modifica o elimina únicamente los archivos necesarios para implementar la tarea y expresamente permitidos por sus requisitos. No elimines archivos existentes ni realices cambios ajenos al objetivo.
6. Implementa las pruebas correspondientes según los requisitos de la tarea.
7. Ejecuta las pruebas específicas necesarias para comprobar la implementación.

No realices:

- Cambios en reglas de negocio no especificadas.
- Refactorizaciones ajenas a la tarea.
- Funcionalidades adicionales no solicitadas.
- Cambios en el Prisma Schema ni creación de migraciones.
- Modificaciones en archivos ajenos al alcance de la tarea.
- Commits ni modificaciones del historial de Git.

Si durante la implementación aparece una necesidad que excede el alcance autorizado, detente y consulta al usuario.

## 5. Entrega

Cuando termines la implementación, detente y presenta un resumen que incluya:

- Funcionalidad implementada.
- Archivos creados.
- Archivos modificados.
- Pruebas implementadas y resultados de su ejecución.
- Problemas o limitaciones pendientes, si existen.

No continúes con otras tareas ni realices cambios adicionales después de entregar el resultado.

El usuario se encargará de revisar la implementación y ejecutar las validaciones generales del proyecto.

## Principio general

El usuario define los requisitos, las reglas de negocio y la arquitectura. OpenCode se encarga de implementar la tarea completa respetando esas definiciones y las convenciones del proyecto.

El objetivo es automatizar la implementación sin perder el control sobre el resultado.
