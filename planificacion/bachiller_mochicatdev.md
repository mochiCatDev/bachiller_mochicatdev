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

| Código | Nombre                              | Descripción                                                                                                   | Actor           | Prioridad |
| ------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------- | --------- |
| RF-01  | Gestión de Proyectos                | Permitir crear, modificar, buscar y eliminar proyectos                                                        | Admin           | Alta      |
| RF-02  | Prevención de duplicados            | Validar que no se registre dos veces el mismo proyecto (por nombre o identificador único)                     | Sistema         | Alta      |
| RF-03  | Registro Automático de Fechas       | Guardar autómaticamente la fecha de creación de cada proyecto                                                 | Sistema         | Media     |
| RF-04  | Buscador de Filtros interactivos    | Permitir a los visitantes buscar proyectos por palabra clave y filtrar por asignatura, año, tecnología o tipo | Visitante       | Alta      |
| RF-05  | Visualización de Proyectos Públicos | Mostrar la ficha del proyecto, vista previa o enlace/demo y estado (público o privado/archivado)              | Visitante       | Alta      |
| RF-06  | Calificación de Proyectos           | Permitir que los visitantes asignen una valoración o puntaje a proyectos públicos                             | Visitante Media |
| RF-07  | Comentarios y Críticas              | Permitir dejar comentarios o reseñas en proyectos públicos (idealmente con moderación o validación anti-spam) | Visitante       | Baja      |
| RF-08  | Autenticación de Administrador      | Permitir al administrador iniciar y cerrar sesión para acceder al panel de gestión                            | Administrador   | Alta      |
| RF-09  | Control de Visibilidad              | Permitir alternar cada proyecto entre visible (público) y oculto (privado)                                    | Administrador   | Alta      |
| RF-10  | Validación de Correo en Comentarios | Exigir e validar un formato de correo electrónico antes de guardar un comentario o crítica                    | Sistema         | Media     |
| RF-11  | Moderación de Comentarios           | Permitir al administrador ver y eliminar comentarios indebidos o spam                                         | Administrador   | Media     |
| RF-12  | Verificación de Correo              | Enviar un código o enlace de confirmación al correo ingresado y publicar el comentario solo tras validarlo    | Sistema         | Alta      |
| RF-13  | Detección Automática desde GitHub   | Consultar el repositorio en GitHub para actualizar la fecha del último cambio de cada proyecto                | Sistema         | Media     |

### Requisitos No Funcionales

- **RNF-01 (Organización / Mantenibilidad):** Cada proyecto debe vivir en su propia carpeta aislada dentro del monorepo con una estructura de metadatos consistente (por ejemplo, un archivo project.json o metadata.json).

- **RNF-02 (Rendimiento del Buscador):** El catálogo web debe cargar y filtrar los proyectos en menos de 1 segundo para una experiencia fluida.

- **RNF-03 (Identidad Visual):** El buscador interactivo debe reflejar la estética, colores y personalidad de mochicatdev en escritorio y móvil.

- **RNF-04 (Seguridad y Control de Acceso):** Solo el administrador puede crear, modificar o eliminar proyectos; los visitantes solo interactúan con funciones públicas (ver, buscar, calificar, comentar).

### Reglas de Negocio

| Código | Regla de Negocio                  | Descripción                                                                                                                                                                       |
| ------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RN-01  | Acceso de Visitante               | Los visitantes pueden explorar buscar y ver proyectos públicos sin necesidad de crear cuenta ni iniciar sesión.                                                                   |
| RN-02  | Acceso de Administrador           | Solo el administrador autenticado (mochicatdev) puede crear, editar, eliminar o cambiar la visibilidad de los proyectos.                                                          |
| RN-03  | Correo Obligatorio para Comentar  | Para publicar un comentario o crítica, el visitante debe ingresar obligatoriamente un correo electrónico válido (sin exponerlo públicamente a otros usuarios).                    |
| RN-04  | Privacidad del Correo             | El correo electrónico del comentarista se guarda de forma privada (solo visible para el administrador o para control anti-spam/moderación).                                       |
| RN-05  | Control de Visibilidad            | Los proyectos marcados como privados/ocultos no deben aparecer en el buscador para visitantes; solo el administrador los ve.                                                      |
| RN-06  | Verificación de Correo            | Un comentario o critica queda en estado Pendiente y no se muestra publicamente hasta que el visitante confirme su correo electrónico mediante un enlace o código de verificación  |
| RN-07  | Sincronización de Actualizaciones | La fecha de última actualización de cada proyecto se obtiene automáticamente a partir de la actividad (último commit) en su carpeta correspondiente dentro del monorepo de GitHub |

### Módelo de Datos

| Entidad       | Campos principales                                                                                                                                                                                                                                       | Notas                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Administrador | "id, usuario, correo, password_hash, ultimo_acceso"                                                                                                                                                                                                      | Solo MochiCatDev tiene acceso al panel.                                           |
| Proyecto      | "id, slug (único), nombre, descripcion_corta, descripcion_larga, materia, curso_anio, tags, estado (en progreso, terminado, cancelado), visibilidad (publico / privado), ruta_github, url_demo, portada_url, fecha_creacion, fecha_actualizacion_github" | slug evita duplicados. fecha_actualizacion_github se sincroniza sola.             |
| Comentario    | "id, proyecto_id, autor_nombre (opcional), correo, estado_verificacion (pendiente / verificado), token_verificacion, contenido, fecha_creacion"                                                                                                          | El correo nunca se expone en el frontend público.                                 |
| Calificación  | "id, proyecto_id, puntaje (ej. 1 a 5), correo_o_huella, fecha"                                                                                                                                                                                           | Opcional: pedir correo verificado también aquí si quieres evitar votos repetidos. |

### Mapa de Pantallas y Flujos

#### Zona Pública (Visitante — sin login)

1. Inicio / Buscador interactivo (estilo mochicatdev): Barra de búsqueda, filtros por materia, año, estado y tags, y cuadrícula de tarjetas solo de proyectos públicos (mostrando "Actualizado hace X").

1. Detalle de Proyecto: Historia, tecnologías, estado, botón al código en GitHub, botón a demo en vivo (si aplica), calificación y sección de comentarios verificados.

1. Flujo de Comentar: Visitante escribe comentario + correo → sistema envía confirmación → usuario confirma → comentario aparece publicado.

#### Zona Privada (Administrador — con login)

1. Login de Admin: Acceso restringido para Dilan.

1. Dashboard / Lista de Proyectos: Vista completa (públicos y privados) con estado y botón rápido para ocultar/mostrar.

1. Formulario Crear / Editar Proyecto: Todos los campos del proyecto + botón de "Sincronizar fecha desde GitHub".

1. Moderación de Comentarios: Lista de comentarios recibidos (con opción de ver el correo si es necesario moderar) y botón para eliminar spam o comentarios indebidos.
