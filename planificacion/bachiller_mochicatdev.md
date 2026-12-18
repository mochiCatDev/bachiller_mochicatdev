## Descripción del Proyecto

| Nombre del Proyecto  | bachiller_mochicatdev                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tipo de Solución     | Sistema de monorepositorio gigante                                                                                                                                     |
| Problema o necesidad | Desorganización de proyectos escolares del bachiller en GitHub, mezclandose con otros proyectos mas importantes y ensuciando el perfil                                 |
| Objetivo General     | Desarrollar un sistema monorepositorio que guarda todos los proyectos escolares, creando también un proyecto para buscar todos los proyectos web de manera interactiva |

## Descripción de la solución

bachiller_mochicatdev es un sistema monorepo, lo que significa que todos los proyectos estaran guardados sobre un mismo repositorio en GitHub, evitando crear desde cero proyectos digitales desde cero.

Así limpiar el perfil personal mochicatdev. Adicional crear un buscador interactivo que muestre la personalidad y estilo de mochicatdev.

### Usuarios o actores del sistema

| Usuario       | Descripcion                                                                 | Necesidades principales                                                                                                |
| ------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Administrador | Responsable de mantener, crear y modificar proyectos personales             | Registrar nuevos proyectos, eliminar y modifcarlos                                                                     |
| Sistema       | Componente encargado de procesar los proyectos y almacenar la información   | Guardar datos, evitar que un mismo proyecto se registre dos veces, registrar fecha                                     |
| Visitante     | El usuario común que entra para conocer más de los proyectos de mochicatdeb | Visualizar proyectos con facilidad, tener acceso a proyectos publicos, calificar proyecto, comentar y dar sus criticas |

## Requisitos Funcionales

| Código | Nombre | Descripción | Actor | Prioridad |
| --- | --- | --- | --- | --- |
| RF-01 | Gestión de Proyectos | Permitir crear, modificar, buscar y eliminar proyectos | Admin | Alta |
| RF-02 | Prevención de duplicados | Validar que no se registre dos veces el mismo proyecto (por nombre o identificador único) | Sistema | Alta |
| RF-03 | Registro Automático de Fechas | Guardar autómaticamente la fecha de creación de cada proyecto | Sistema | Media |
| RF-04 | Buscador de Filtros interactivos | Permitir a los visitantes buscar proyectos por palabra clave y filtrar por asignatura, año, tecnología o tipo | Visitante | Alta |
| RF-05 | Visualización de Proyectos Públicos | Mostrar la ficha del proyecto, vista previa o enlace/demo y estado (público o privado/archivado) | Visitante | Alta |
| RF-06 | Calificación de Proyectos | Permitir que los visitantes asignen una valoración o puntaje a proyectos públicos | Visitante Media |
| RF-07 | Comentarios y Críticas | Permitir dejar comentarios o reseñas en proyectos públicos (idealmente con moderación o validación anti-spam) | Visitante | Baja |

### Requisitos No Funcionales

- **RNF-01 (Organización / Mantenibilidad):** Cada proyecto debe vivir en su propia carpeta aislada dentro del monorepo con una estructura de metadatos consistente (por ejemplo, un archivo project.json o metadata.json).

- **RNF-02 (Rendimiento del Buscador):** El catálogo web debe cargar y filtrar los proyectos en menos de 1 segundo para una experiencia fluida.

- **RNF-03 (Identidad Visual):** El buscador interactivo debe reflejar la estética, colores y personalidad de mochicatdev en escritorio y móvil.

- **RNF-04 (Seguridad y Control de Acceso):** Solo el administrador puede crear, modificar o eliminar proyectos; los visitantes solo interactúan con funciones públicas (ver, buscar, calificar, comentar).

### Reglas de Negocio

| Código | Regla de Negocio | Descripción |
| --- | --- | --- |
RN-01 | Acceso de Visitante | Los visitantes pueden explorar | buscar y ver proyectos públicos sin necesidad de crear cuenta ni iniciar sesión. |
RN-02 | Acceso de Administrador | Solo el administrador autenticado (mochicatdev) puede crear,  editar,  eliminar o cambiar la visibilidad de los proyectos. |
RN-03 | Correo Obligatorio para Comentar | Para publicar un comentario o crítica, el visitante debe ingresar obligatoriamente un correo electrónico válido (sin exponerlo públicamente a otros usuarios). |
RN-04 | Privacidad del Correo | El correo electrónico del comentarista se guarda de forma privada (solo visible para el administrador o para control anti-spam/moderación). |
RN-05 | Control de Visibilidad | Los proyectos marcados como privados/ocultos no deben aparecer en el buscador para visitantes; solo el administrador los ve. |
