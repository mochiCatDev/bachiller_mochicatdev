# Planificación del proyecto — bachiller_mochicatdev

| Campo | Valor |
| --- | --- |
| Proyecto | `bachiller_mochicatdev` |
| Responsable | mochicatdev |
| Estado | En planificación |
| Versión | 1.0 |
| Última actualización | 2026-12-18 |
| Especificación de la API | [docs/api_spec.md](../docs/api_spec.md) |

## Contenido

1. [Descripción del proyecto](#1-descripción-del-proyecto)
2. [Descripción de la solución](#2-descripción-de-la-solución)
3. [Usuarios y actores](#3-usuarios-y-actores)
4. [Requisitos funcionales](#4-requisitos-funcionales)
5. [Requisitos no funcionales](#5-requisitos-no-funcionales)
6. [Reglas de negocio](#6-reglas-de-negocio)
7. [Modelo de datos](#7-modelo-de-datos)
8. [Mapa de pantallas y flujos](#8-mapa-de-pantallas-y-flujos)
9. [Alcance y fases](#9-alcance-y-fases)
10. [Supuestos y decisiones pendientes](#10-supuestos-y-decisiones-pendientes)
11. [Riesgos y mitigaciones](#11-riesgos-y-mitigaciones)
12. [Criterios de aceptación del MVP](#12-criterios-de-aceptación-del-mvp)

## 1. Descripción del proyecto

| Aspecto | Detalle |
| --- | --- |
| Nombre del proyecto | `bachiller_mochicatdev` |
| Tipo de solución | Monorepositorio de proyectos escolares con catálogo web interactivo |
| Problema o necesidad | Los proyectos escolares del bachillerato están dispersos en GitHub y mezclados con proyectos más importantes, lo que desorganiza el perfil personal. |
| Objetivo general | Centralizar los proyectos escolares en un monorepositorio y ofrecer un catálogo web interactivo para explorarlos. |
| Usuario administrador | mochicatdev |

### 1.1 Objetivos específicos

- Reunir todos los proyectos escolares en carpetas independientes dentro de un mismo repositorio.
- Mantener limpio y ordenado el perfil personal de GitHub.
- Permitir que los visitantes descubran proyectos públicos mediante búsqueda y filtros.
- Facilitar la administración de proyectos, visibilidad y comentarios desde un panel privado.
- Mantener actualizada la fecha de cada proyecto a partir de la actividad en GitHub.

## 2. Descripción de la solución

`bachiller_mochicatdev` es un monorepositorio: todos los proyectos escolares se guardan en un mismo repositorio de GitHub, cada uno en su propia carpeta, en lugar de crear un repositorio nuevo para cada proyecto. Así se evita duplicar configuraciones y se mantiene limpio el perfil personal de mochicatdev.

Además, el repositorio incluye un catálogo web interactivo que presenta los proyectos públicos, permite buscarlos y filtrarlos, y refleja la personalidad y el estilo visual de mochicatdev.

### 2.1 Propuesta de estructura (a validar)

```text
bachiller_mochicatdev/
├── proyectos/
│   └── <slug-del-proyecto>/
│       ├── project.json
│       └── ... (código y recursos del proyecto)
└── catalogo-web/
    └── ... (sitio público y panel de administración)
```

Cada proyecto debe incluir un archivo `project.json` con sus metadatos. El catálogo web se alimenta de esos metadatos para evitar duplicar información.

La especificación preliminar de los endpoints está en [docs/api_spec.md](../docs/api_spec.md).

> **Nota:** el catálogo público puede funcionar como sitio estático en la primera fase. Las funciones que requieren persistencia (inicio de sesión del administrador, comentarios y calificaciones) necesitan un backend o un servicio BaaS; estas decisiones se detallan en [Supuestos y decisiones pendientes](#10-supuestos-y-decisiones-pendientes).

## 3. Usuarios y actores

| Actor | Descripción | Necesidades principales |
| --- | --- | --- |
| Administrador | Responsable de mantener, crear y modificar proyectos personales. | Registrar nuevos proyectos, eliminarlos o modificarlos y controlar su visibilidad. |
| Sistema | Componente encargado de procesar los proyectos y almacenar la información. | Guardar datos, evitar proyectos duplicados, registrar fechas y sincronizar cambios desde GitHub. |
| Visitante | Usuario común que entra para conocer más sobre los proyectos de mochicatdev. | Visualizar proyectos con facilidad, acceder a proyectos públicos, calificar y comentar. |

## 4. Requisitos funcionales

| Código | Nombre | Descripción | Actor | Prioridad |
| --- | --- | --- | --- | --- |
| RF-01 | Gestión de proyectos | Permitir crear, modificar, buscar y eliminar proyectos. | Administrador | Alta |
| RF-02 | Prevención de duplicados | Validar que un proyecto no se registre dos veces (por nombre o identificador único). | Sistema | Alta |
| RF-03 | Registro automático de fechas | Guardar automáticamente la fecha de creación de cada proyecto. | Sistema | Media |
| RF-04 | Buscador con filtros interactivos | Permitir a los visitantes buscar proyectos por palabra clave y filtrar por asignatura, año, estado, tecnología o etiquetas. | Visitante | Alta |
| RF-05 | Visualización de proyectos públicos | Mostrar la ficha del proyecto, vista previa o enlace de demo y su estado (en progreso, terminado o cancelado). | Visitante | Alta |
| RF-06 | Calificación de proyectos | Permitir que los visitantes asignen una valoración o puntaje a los proyectos públicos. | Visitante | Media |
| RF-07 | Comentarios y críticas | Permitir dejar comentarios o reseñas en proyectos públicos, sujetos a verificación de correo y moderación. | Visitante | Baja |
| RF-08 | Autenticación de administrador | Permitir al administrador iniciar y cerrar sesión para acceder al panel de gestión. | Administrador | Alta |
| RF-09 | Control de visibilidad | Permitir alternar cada proyecto entre visible (público) y oculto (privado). | Administrador | Alta |
| RF-10 | Validación de correo en comentarios | Exigir y validar un formato de correo electrónico antes de guardar un comentario o crítica. | Sistema | Media |
| RF-11 | Moderación de comentarios | Permitir al administrador ver y eliminar comentarios indebidos o spam. | Administrador | Media |
| RF-12 | Verificación de correo | Enviar un código o enlace de confirmación al correo ingresado y publicar el comentario solo tras validarlo. | Sistema | Alta |
| RF-13 | Detección automática desde GitHub | Consultar el repositorio en GitHub para actualizar la fecha del último cambio de cada proyecto. | Sistema | Media |

## 5. Requisitos no funcionales

| Código | Categoría | Requisito |
| --- | --- | --- |
| RNF-01 | Organización / Mantenibilidad | Cada proyecto debe vivir en su propia carpeta aislada dentro del monorepo y contar con metadatos consistentes en un archivo `project.json`. |
| RNF-02 | Rendimiento del buscador | El catálogo web debe cargar y filtrar los proyectos en menos de 1 segundo en condiciones normales de red. |
| RNF-03 | Identidad visual | El buscador interactivo debe reflejar la estética, los colores y la personalidad de mochicatdev en escritorio y móvil. |
| RNF-04 | Seguridad y control de acceso | Solo el administrador autenticado puede crear, modificar, eliminar o cambiar la visibilidad de los proyectos; los visitantes solo acceden a funciones públicas (ver, buscar, calificar y comentar). Las contraseñas deben almacenarse siempre con hash seguro. |
| RNF-05 | Privacidad | El correo electrónico de los visitantes no debe exponerse en el frontend público ni en respuestas de API accesibles a terceros; su uso se limita a la verificación y moderación. |
| RNF-06 | Accesibilidad y diseño adaptable | La interfaz debe ser navegable por teclado, mantener contraste suficiente y adaptarse a pantallas de escritorio y móvil. |

## 6. Reglas de negocio

| Código | Regla de negocio | Descripción |
| --- | --- | --- |
| RN-01 | Acceso de visitante | Los visitantes pueden explorar, buscar y ver proyectos públicos sin necesidad de crear cuenta ni iniciar sesión. |
| RN-02 | Acceso de administrador | Solo el administrador autenticado (mochicatdev) puede crear, editar, eliminar o cambiar la visibilidad de los proyectos. |
| RN-03 | Correo obligatorio para comentar | Para publicar un comentario o crítica, el visitante debe ingresar obligatoriamente un correo electrónico válido (sin exponerlo públicamente a otros usuarios). |
| RN-04 | Privacidad del correo | El correo electrónico del comentarista se guarda de forma privada (solo visible para el administrador o para control anti-spam y moderación). |
| RN-05 | Control de visibilidad | Los proyectos marcados como privados u ocultos no deben aparecer en el buscador para visitantes; solo el administrador los ve. |
| RN-06 | Verificación de correo | Un comentario o crítica queda en estado pendiente y no se muestra públicamente hasta que el visitante confirme su correo electrónico mediante un enlace o código de verificación. |
| RN-07 | Sincronización de actualizaciones | La fecha de última actualización de cada proyecto se obtiene automáticamente a partir de la actividad (último commit) en su carpeta correspondiente dentro del monorepo de GitHub. |

## 7. Modelo de datos

| Entidad | Campos principales | Restricciones y notas |
| --- | --- | --- |
| `Administrador` | `id`, `usuario`, `correo`, `password_hash`, `ultimo_acceso` | Solo mochicatdev tiene acceso al panel. La contraseña se guarda como hash. |
| `Proyecto` | `id`, `slug` (único), `nombre`, `descripcion_corta`, `descripcion_larga`, `materia`, `curso_anio`, `tags`, `tecnologias`, `estado` (`en_progreso`, `terminado`, `cancelado`), `visibilidad` (`publico`, `privado`), `ruta_github`, `url_demo`, `portada_url`, `fecha_creacion`, `fecha_actualizacion_github` | `slug` es único y evita duplicados. `fecha_actualizacion_github` se sincroniza con GitHub. |
| `Comentario` | `id`, `proyecto_id`, `autor_nombre` (opcional), `correo`, `estado_verificacion` (`pendiente`, `verificado`), `token_verificacion`, `fecha_expiracion_token`, `contenido`, `fecha_creacion` | El correo nunca se expone en el frontend público. Solo se publican comentarios verificados. |
| `Calificación` | `id`, `proyecto_id`, `puntaje` (1 a 5), `correo_o_huella`, `fecha` | Pendiente definir si se exige correo verificado para evitar votos repetidos. |

Relaciones: un proyecto puede tener muchos comentarios y muchas calificaciones; cada comentario y cada calificación pertenece a un solo proyecto. Los correos de comentaristas y calificaciones son datos privados.

## 8. Mapa de pantallas y flujos

### 8.1 Zona pública (visitante, sin inicio de sesión)

1. **Inicio / Buscador interactivo (estilo mochicatdev):** barra de búsqueda, filtros por materia, año, estado, tecnología y tags, y cuadrícula de tarjetas solo con proyectos públicos (mostrando "Actualizado hace X").
2. **Detalle de proyecto:** historia, tecnologías, estado, botón al código en GitHub, botón a demo en vivo (si aplica), calificación y sección de comentarios verificados.
3. **Flujo para comentar:** el visitante escribe el comentario y su correo → el sistema envía una confirmación → el visitante confirma → el comentario se publica.
4. **Flujo para calificar:** el visitante selecciona un puntaje de 1 a 5; el sistema registra la calificación y evita votos duplicados según la regla que se defina.

### 8.2 Zona privada (administrador, con inicio de sesión)

1. **Inicio de sesión del administrador:** acceso restringido a mochicatdev.
2. **Panel / Lista de proyectos:** vista completa (públicos y privados) con estado y botón rápido para ocultar o mostrar.
3. **Formulario para crear o editar proyecto:** todos los campos del proyecto y botón "Sincronizar fecha desde GitHub".
4. **Moderación de comentarios:** lista de comentarios recibidos (con opción de ver el correo si es necesario para moderar) y botón para eliminar spam o comentarios indebidos.

## 9. Alcance y fases

Para que el proyecto sea viable, se propone entregarlo por fases. El orden puede ajustarse según el tiempo disponible, pero cada fase debe poder funcionar por sí sola.

### 9.1 Fase 1 — MVP: monorepo y catálogo público

- Crear la estructura de carpetas de proyectos y el estándar `project.json`.
- Configurar el catálogo web público con búsqueda, filtros y vista de detalle.
- Mostrar solo proyectos con visibilidad pública.
- Sincronizar las fechas de actualización desde GitHub mediante un script o GitHub Actions.
- Desplegar el catálogo como sitio estático.

Esta fase no requiere backend ni base de datos y es alcanzable con un sitio estático o un framework de generación estática.

### 9.2 Fase 2 — Panel de administración

- Implementar inicio y cierre de sesión del administrador.
- Permitir crear, editar, eliminar y cambiar la visibilidad de proyectos.
- Validar duplicados por `slug` o nombre antes de guardar.
- Agregar el botón "Sincronizar fecha desde GitHub".
- Elegir un backend o servicio BaaS para persistir los cambios (ver [Supuestos y decisiones pendientes](#10-supuestos-y-decisiones-pendientes)).

### 9.3 Fase 3 — Participación de visitantes

- Habilitar calificaciones de 1 a 5 con control de votos duplicados.
- Habilitar comentarios con validación de correo y verificación mediante enlace o código.
- Implementar moderación de comentarios desde el panel del administrador.
- Configurar un servicio de envío de correos y protección básica contra spam.

### 9.4 Fase 4 — Mejoras opcionales

- Automatizar la sincronización de fechas con webhooks o tareas programadas.
- Añadir estadísticas básicas de visitas y proyectos más consultados.
- Incorporar filtros adicionales o vista de etiquetas.
- Mejorar la accesibilidad y el rendimiento con base en mediciones reales.

## 10. Supuestos y decisiones pendientes

| Tema | Supuesto o decisión pendiente |
| --- | --- |
| Backend y base de datos | El catálogo público puede ser estático en la Fase 1. Para el panel de administración, comentarios y calificaciones se necesita persistencia; opciones a evaluar: Supabase, Firebase, Cloudflare D1 o funciones serverless. |
| Envío de correos | La verificación de comentarios requiere un proveedor externo de correo (por ejemplo, Resend o SendGrid). Debe confirmarse que el plan gratuito sea suficiente. |
| Autenticación del administrador | Definir si se usa autenticación gestionada por el proveedor (por ejemplo, Supabase Auth) o una sesión propia. Nunca almacenar contraseñas en texto plano. |
| Calificaciones | Definir si se exige correo verificado o si se controla por huella del navegador/IP, y si se permite una sola calificación por visitante y proyecto. |
| Moderación de comentarios | Definir si basta con la verificación de correo o si además se requiere aprobación manual del administrador antes de publicar. |
| Prioridad de comentarios | RF-07 tiene prioridad baja mientras RF-12 (verificación de correo) tiene prioridad alta. Conviene alinear ambas prioridades o mover los comentarios a una fase posterior. |
| Alcance de la Fase 1 | Confirmar si el panel de administración entra en el MVP o si se deja para la Fase 2 y la gestión inicial se hace editando `project.json`. |
| Estructura del monorepo | Confirmar los nombres de las carpetas `proyectos/` y `catalogo-web/` y el uso obligatorio de `project.json`. |

## 11. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Límite de peticiones de la API de GitHub | Las fechas de actualización no se actualizan o el catálogo falla. | Cachear los resultados y sincronizar durante el build o con GitHub Actions en lugar de consultar en cada visita. |
| Dependencia de un servicio externo para correo o backend | Los comentarios, calificaciones o el panel dejan de funcionar si se agota la cuota gratuita. | Elegir planes gratuitos suficientes para el volumen esperado, manejar errores y documentar el proveedor usado. |
| Spam en comentarios | El catálogo se llena de contenido no deseado. | Exigir verificación de correo, limitar la frecuencia de envíos y permitir moderación y eliminación. |
| Exposición de correos o datos privados | Pérdida de privacidad de los visitantes. | No devolver correos en la API pública, restringir su acceso al administrador y usar hash para tokens y contraseñas. |
| Proyectos duplicados o metadatos inconsistentes | El catálogo muestra información duplicada o incompleta. | Validar `project.json` con un esquema y comprobar que el `slug` sea único antes de publicar. |
| Complejidad innecesaria para un proyecto escolar | El proyecto no se termina a tiempo. | Entregar por fases y dejar las funciones interactivas para después de tener funcionando el catálogo público. |

## 12. Criterios de aceptación del MVP

- [ ] Cada proyecto escolar está en su propia carpeta dentro de `proyectos/` y tiene un `project.json` válido con un `slug` único.
- [ ] El catálogo muestra únicamente proyectos con visibilidad pública.
- [ ] La búsqueda por palabra clave y los filtros por materia, año, estado, tecnología y etiquetas funcionan correctamente.
- [ ] La vista de detalle muestra descripción, tecnologías, estado, enlaces a código y demo (si aplica) y fecha de actualización.
- [ ] El catálogo carga y filtra en menos de 1 segundo en condiciones normales de red.
- [ ] La interfaz es adaptable a escritorio y móvil y respeta la identidad visual de mochicatdev.
- [ ] La fecha de actualización se obtiene de GitHub o se actualiza mediante un script o GitHub Actions.
- [ ] No se exponen correos electrónicos ni tokens en el frontend público.
- [ ] El sitio se despliega sin errores y sin enlaces rotos en la navegación principal.
