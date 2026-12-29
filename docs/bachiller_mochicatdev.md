# Planificación del proyecto — bachiller_mochicatdev

| Campo | Valor |
| --- | --- |
| Proyecto | `bachiller_mochicatdev` |
| Responsable | mochicatdev |
| Estado | En construcción |
| Versión | 1.1 |
| Última actualización | 2026-12-28 |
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

### 2.1 Estructura: dos aplicaciones frontend y un solo backend

El sistema se divide en **dos proyectos frontend separados** que comparten **un único backend** (API). La separación es organizativa y de visibilidad del código; la seguridad real no depende de ella (ver §2.3):

```text
bachiller_mochicatdev/                  # repositorio público (este)
├── proyectos/
│   └── <slug-del-proyecto>/
│       ├── project.json
│       └── ... (código y recursos del proyecto)
└── catalogo-web/                       # frontend público: solo lectura del catálogo

bachiller-panel-privado/                # repositorio privado, fuera de este árbol
├── backend/                            # API única (Node + Express + Prisma)
└── panel-web/                          # frontend privado: panel del administrador
```

- El **catálogo web público** vive en este repositorio (`catalogo-web/`) y consume los endpoints públicos de la API. No contiene el panel ni su código.
- El **backend y el panel del administrador** viven en un repositorio privado separado (`bachiller-panel-privado/`, nombre provisional), que no se publica en este monorepo ni se enlaza desde el catálogo público.
- Ambos frontends hablan con la misma API: el panel usa los endpoints de administración y el catálogo los públicos, definidos en [docs/api_spec.md](../docs/api_spec.md).
- Cada proyecto en `proyectos/` incluye un archivo `project.json` con sus metadatos. Esos archivos actúan como **semilla inicial**: se importan una sola vez a la base de datos (script idempotente por `slug`, empezando por los tres proyectos actuales).

> **Fuente única de verdad:** desde que existe el panel, la base de datos es la fuente autoritativa de los proyectos. El panel crea y edita registros en la base de datos; `project.json` queda como respaldo de origen de los proyectos escolares ya existentes y no se edita desde el panel. Comentarios y calificaciones solo existen en la base de datos.

### 2.2 Decisiones técnicas cerradas

| Tema | Decisión |
| --- | --- |
| Frontend del catálogo | React, TypeScript y Vite, igual que los subproyectos actuales |
| Frontend del panel | React, TypeScript y Vite, en el repositorio privado separado |
| Backend | Node.js (LTS), Express y TypeScript, organizado por capas (`routes`, `controllers`, `services`, acceso a datos con Prisma) |
| ORM y base de datos | Prisma sobre PostgreSQL. En desarrollo se usa una base de datos **local** (PostgreSQL con Docker Compose); el destino de producción en plan gratuito (por ejemplo, Neon) se confirma al desplegar |
| Fuente de verdad | La base de datos, alimentada por el panel; `project.json` solo como semilla inicial |
| Autenticación del administrador | Sesión propia con cookie `HttpOnly` y contraseña con hash seguro (`argon2`); el atributo `SameSite` se ajusta según el despliegue (mismo sitio frente a orígenes distintos) |
| Orden de construcción | **El panel del administrador se construye primero** y deja la funcionalidad completa; después el catálogo web lee la base de datos a través de la API pública (ver §9) |
| Separación catálogo/panel | Dos frontends y un backend compartido. No se duplica el backend para el panel |

No se usa Spring Boot ni un BaaS como backend principal: el objetivo es aprender backend profesional con el stack que el proyecto ya usa (TypeScript en front y back), y un solo administrador con tráfico escolar bajo no justifica un segundo lenguaje ni servicios adicionales.

### 2.3 Qué aporta y qué no aporta la separación en dos repositorios

- **Aporta organización y privacidad del código:** el panel no aparece en este monorepo público ni en el perfil de GitHub, y ningún visitante ve su código en el repositorio del catálogo.
- **No es, por sí sola, una medida de seguridad:** un panel desplegado en una URL accesible por internet seguirá siendo alcanzable por terceros aunque su repositorio sea privado, y el JavaScript del panel desplegado puede descargarlo cualquiera que conozca la URL. Ocultar una dirección no sustituye a la autenticación.
- **La seguridad real está en el backend:** solo el administrador autenticado puede usar los endpoints de administración; contraseñas con hash, límites de intentos (login, comentarios y votos), validación de entradas, lista blanca de orígenes CORS y secretos solo en variables de entorno del servidor. Nunca se guardan secretos en el frontend.
- **Coste asumido:** dos despliegues frontend (catálogo y panel) y configuración CORS/orígenes para ambos. A cambio, el catálogo público no carga ni expone el código del panel.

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
| RNF-01 | Organización / Mantenibilidad | Cada proyecto vive en su propia carpeta aislada dentro del monorepo. Su `project.json` es la semilla inicial; desde el panel, la base de datos es la fuente autoritativa y refleja los cambios sin tocar archivos. |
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
| `Calificación` | `id`, `proyecto_id`, `puntaje` (1 a 5), `correo_o_huella`, `fecha` | Control por huella: el visitante genera un identificador aleatorio guardado en su navegador; la base de datos guarda solo su hash, con unicidad por proyecto y huella. No se exige correo verificado para calificar. |

Relaciones: un proyecto puede tener muchos comentarios y muchas calificaciones; cada comentario y cada calificación pertenece a un solo proyecto. Los correos de comentaristas y calificaciones son datos privados.

## 8. Mapa de pantallas y flujos

### 8.1 Zona pública (visitante, sin inicio de sesión) — `catalogo-web/` en este repositorio

1. **Inicio / Buscador interactivo (estilo mochicatdev):** barra de búsqueda, filtros por materia, año, estado, tecnología y tags, y cuadrícula de tarjetas solo con proyectos públicos (mostrando "Actualizado hace X").
2. **Detalle de proyecto:** historia, tecnologías, estado, botón al código en GitHub, botón a demo en vivo (si aplica), calificación y sección de comentarios verificados.
3. **Flujo para comentar:** el visitante escribe el comentario y su correo → el sistema envía una confirmación → el visitante confirma → el comentario se publica.
4. **Flujo para calificar:** el visitante selecciona un puntaje de 1 a 5; el sistema registra la calificación y evita votos duplicados según la regla que se defina.

### 8.2 Zona privada (administrador, con inicio de sesión) — `panel-web/` en el repositorio privado

Esta zona no forma parte de `catalogo-web/` ni de este repositorio: se sirve desde la aplicación del panel, en un origen distinto, y el catálogo público no enlaza a ella.

1. **Inicio de sesión del administrador:** acceso restringido a mochicatdev.
2. **Panel / Lista de proyectos:** vista completa (públicos y privados) con estado y botón rápido para ocultar o mostrar.
3. **Formulario para crear o editar proyecto:** todos los campos del proyecto y botón "Sincronizar fecha desde GitHub".
4. **Moderación de comentarios:** lista de comentarios recibidos (con opción de ver el correo si es necesario para moderar) y botón para eliminar spam o comentarios indebidos.

## 9. Alcance y fases

El proyecto se entrega por fases y cada fase debe poder funcionar por sí sola. **El orden de construcción es panel primero, catálogo después**: el panel es el primer consumidor real de la API y deja la base de datos poblada y verificada antes de construir la parte pública. El riesgo de este orden (diseñar el panel sin un lector) se mitiga probando cada endpoint del backend con un cliente API antes de construir su pantalla, y construyendo cada funcionalidad en rebanadas verticales: primero el endpoint con su prueba, después su interfaz.

### 9.1 Fase 0 — Datos y núcleo del backend (repositorio privado)

- Crear el estándar `project.json` en cada proyecto de `proyectos/` y validar que el `slug` sea único.
- Levantar PostgreSQL en local con Docker Compose y definir el esquema con Prisma (entidades de §7), con su primera migración.
- Crear el esqueleto del backend (Node + Express + TypeScript) con configuración por variables de entorno, validación, manejo de errores y registro.
- Importar los `project.json` iniciales a la base de datos con un script *seed* idempotente por `slug`.
- Exponer `GET /health` y los endpoints públicos de lectura de proyectos, probados con un cliente API (curl, Postman o Bruno).

Esta fase no tiene interfaz: su criterio de fin es que la cadena completa (base de datos local → Prisma → API → JSON) responde con los proyectos semilla.

### 9.2 Fase 1 — Panel de administración funcional (repositorio privado)

- Implementar inicio y cierre de sesión del administrador con cookie `HttpOnly`, hash de contraseña seguro y límite de intentos.
- Permitir crear, editar, eliminar y cambiar la visibilidad de proyectos desde el panel.
- Validar duplicados por `slug` o nombre antes de guardar (`409 Conflict`).
- Agregar el botón "Sincronizar fecha desde GitHub" (RF-13).
- Mantener la moderación de comentarios en el panel para la Fase 3.

Criterio de fin: un proyecto creado desde el panel se guarda en la base de datos y se recupera idéntico desde la API pública.

### 9.3 Fase 2 — Catálogo web público (este repositorio)

- Crear `catalogo-web/` como sitio público que **lee la base de datos a través de la API**: búsqueda, filtros y vista de detalle.
- Mostrar solo proyectos con visibilidad pública; los privados responden `404` en los endpoints públicos.
- Sincronizar las fechas de actualización desde GitHub (botón del panel y, más adelante, tarea programada).
- Desplegar el catálogo como sitio estático (sin cambios: el frontend es estático, la API es el componente con estado).

Esta es la fase visible del MVP: los criterios de aceptación de §12 se verifican sobre ella una vez que el panel ya puebla la base de datos.

### 9.4 Fase 3 — Participación de visitantes

- Habilitar calificaciones de 1 a 5 con control de votos duplicados por huella hasheada.
- Habilitar comentarios con validación de correo y verificación mediante enlace o código.
- Implementar moderación de comentarios desde el panel del administrador.
- Configurar el proveedor de envío de correos (pendiente de dominio verificado, ver §10) y protección básica contra spam.

### 9.5 Fase 4 — Mejoras opcionales

- Automatizar la sincronización de fechas con webhooks o tareas programadas.
- Añadir estadísticas básicas de visitas y proyectos más consultados.
- Incorporar filtros adicionales o vista de etiquetas.
- Mejorar la accesibilidad y el rendimiento con base en mediciones reales.
- Migrar la base de datos local a PostgreSQL gestionado en plan gratuito y desplegar el backend, si el presupuesto sigue siendo 0 €.

## 10. Supuestos y decisiones pendientes

| Tema | Decisión o pendiente |
| --- | --- |
| Backend y base de datos | **Decidido:** Node.js + Express + TypeScript con Prisma sobre PostgreSQL, en un monolito modular. Desarrollo contra PostgreSQL **local** (Docker Compose); despliegue de producción en plan gratuito (por ejemplo, Neon para la base y un servicio Node siempre activo) por confirmar al desplegar. |
| Estructura de aplicaciones | **Decidido:** dos frontends y un solo backend. `catalogo-web/` vive en este repositorio público; el backend y `panel-web/` viven en el repositorio privado separado, fuera de este árbol. |
| Fuente de verdad | **Decidido:** la base de datos. `project.json` es solo la semilla inicial de los proyectos ya existentes en `proyectos/`. |
| Orden de construcción | **Decidido:** Fase 0 (datos y núcleo), Fase 1 panel funcional, Fase 2 catálogo que lee la base de datos, Fase 3 participación de visitantes. Ver §9. |
| Envío de correos | **Pendiente:** la verificación de comentarios requiere un proveedor externo (candidato: Resend tras una capa `mailer` propia). Pendiente confirmar plan gratuito y, sobre todo, un dominio verificado para poder enviar a correos de visitantes reales. |
| Autenticación del administrador | **Decidido:** sesión propia con cookie `HttpOnly`, hash seguro de contraseña y límite de intentos. Nunca almacenar contraseñas en texto plano. Pendiente solo el ajuste fino de `SameSite`/CORS según los orígenes finales de catálogo, panel y API. |
| Calificaciones | **Decidido:** huella anónima del navegador (identificador aleatorio local, guardado hasheado) con unicidad por proyecto; una persona puede actualizar su voto. No se exige correo verificado para calificar. |
| Moderación de comentarios | **Decidido:** publicado automático tras verificar el correo (RF-12), sin aprobación manual previa; el administrador puede eliminar desde el panel si hay spam o contenido indebido. |
| Prioridad de comentarios | RF-07 mantiene prioridad baja y RF-12 alta por dependencia: los comentarios se entregan en la Fase 3, después de calificaciones, porque necesitan correo, panel de moderación y protección antispam ya operativos. |

## 11. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Límite de peticiones de la API de GitHub | Las fechas de actualización no se actualizan o el catálogo falla. | Cachear los resultados y sincronizar durante el build o con GitHub Actions en lugar de consultar en cada visita. |
| Dependencia de un servicio externo para correo o backend | Los comentarios, calificaciones o el panel dejan de funcionar si se agota la cuota gratuita. | Elegir planes gratuitos suficientes para el volumen esperado, manejar errores y documentar el proveedor usado. |
| Spam en comentarios | El catálogo se llena de contenido no deseado. | Exigir verificación de correo, limitar la frecuencia de envíos y permitir moderación y eliminación. |
| Exposición de correos o datos privados | Pérdida de privacidad de los visitantes. | No devolver correos en la API pública, restringir su acceso al administrador y usar hash para tokens y contraseñas. |
| Proyectos duplicados o metadatos inconsistentes | El catálogo muestra información duplicada o incompleta. | Validar `project.json` con un esquema y comprobar que el `slug` sea único antes de importar; la base de datos refuerza la unicidad con una restricción única. |
| Falsa sensación de seguridad por separar el panel | Creer que el panel es seguro solo porque su repositorio es privado o su URL no se enlaza. | Tratar la separación como organización, no como seguridad: autenticación, límites de intentos y secretos solo en el servidor son la protección real (ver §2.3). |
| Panel construido antes que el catálogo | Diseñar pantallas del panel contra una API que aún no tiene un consumidor público que la ejercite. | Probar cada endpoint con un cliente API antes de su pantalla y entregar por rebanadas verticales verificables (§9). |
| Orígenes distintos entre catálogo, panel y API | Cookies de sesión rechazadas o errores CORS al desplegar los dos frontends. | Definir desde el inicio la lista de orígenes permitidos y el `SameSite` resultante; probar el login entre orígenes antes de construir el resto del panel. |
| Complejidad innecesaria para un proyecto escolar | El proyecto no se termina a tiempo. | Entregar por fases con cada fase funcionando por sí sola y mantener un único backend: la separación es solo de frontend/repositorio, nunca de lógica duplicada. |

## 12. Criterios de aceptación del MVP

- [ ] Cada proyecto escolar está en su propia carpeta dentro de `proyectos/` y tiene un `project.json` válido con un `slug` único, importado a la base de datos.
- [ ] El panel del administrador (repositorio privado) permite iniciar sesión, crear, editar, eliminar y mostrar u ocultar proyectos, y lo creado se refleja en la API.
- [ ] Este repositorio público no contiene el código del panel ni secretos del servidor.
- [ ] El catálogo muestra únicamente proyectos con visibilidad pública, leídos desde la base de datos a través de la API.
- [ ] La búsqueda por palabra clave y los filtros por materia, año, estado, tecnología y etiquetas funcionan correctamente.
- [ ] La vista de detalle muestra descripción, tecnologías, estado, enlaces a código y demo (si aplica) y fecha de actualización.
- [ ] El catálogo carga y filtra en menos de 1 segundo en condiciones normales de red.
- [ ] La interfaz es adaptable a escritorio y móvil y respeta la identidad visual de mochicatdev.
- [ ] La fecha de actualización se obtiene de GitHub o se actualiza mediante un script o GitHub Actions.
- [ ] No se exponen correos electrónicos ni tokens en el frontend público.
- [ ] El sitio se despliega sin errores y sin enlaces rotos en la navegación principal.
