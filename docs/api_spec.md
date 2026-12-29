# Especificación de la API — bachiller_mochicatdev

| Campo | Valor |
| --- | --- |
| Proyecto | `bachiller_mochicatdev` |
| Estado | Borrador (decisiones de arquitectura cerradas) |
| Versión | 0.2 |
| Última actualización | 2026-12-28 |
| Documento relacionado | [Planificación del proyecto](bachiller_mochicatdev.md) |

> **Nota:** esta especificación es una propuesta inicial. Los endpoints aún no están implementados. Las decisiones de arquitectura (backend, persistencia, autenticación, huella de calificación y moderación) ya están cerradas y se detallan en §8 y en la planificación del proyecto; quedan pendientes el proveedor de correo con dominio verificado y el destino de producción en plan gratuito.

## Contenido

1. [Convenciones generales](#1-convenciones-generales)
2. [Autenticación del administrador](#2-autenticación-del-administrador)
3. [Proyectos](#3-proyectos)
4. [Comentarios y verificación de correo](#4-comentarios-y-verificación-de-correo)
5. [Calificaciones](#5-calificaciones)
6. [Códigos de estado](#6-códigos-de-estado)
7. [Notas de diseño y seguridad](#7-notas-de-diseño-y-seguridad)
8. [Decisiones cerradas y pendientes](#8-decisiones-cerradas-y-pendientes)

## 1. Convenciones generales

- **Ruta base:** `/api`.
- **Formato:** JSON UTF-8 (`application/json; charset=utf-8`).
- **Acceso:** `Público` significa que no requiere inicio de sesión; `Admin` significa que requiere una sesión válida del administrador.
- **Autenticación:** cookie de sesión propia `HttpOnly` y `Secure` (ver §8). El atributo `SameSite` se elige según el despliegue, porque el catálogo público y el panel del administrador son dos aplicaciones en orígenes distintos que comparten esta misma API.
- **Backend único, dos consumidores:** un solo servicio (Node.js + Express + TypeScript, con Prisma sobre PostgreSQL) atiende los endpoints públicos al catálogo y los de administración al panel. En desarrollo la base de datos es PostgreSQL local (Docker Compose); en producción será PostgreSQL gestionado en plan gratuito, por confirmar al desplegar.
- **Orígenes permitidos (CORS):** solo los orígenes del catálogo público y del panel del administrador, con credenciales solo donde se necesite la sesión. Ningún otro origen puede llamar a la API con la cookie de administrador.
- **Privacidad:** las respuestas públicas nunca deben incluir `correo`, `correo_o_huella`, `password_hash`, `token_verificacion` ni `fecha_expiracion_token`.
- **Proyectos privados:** en los endpoints públicos, un proyecto privado responde `404 Not Found` para no revelar su existencia.
- **Identificadores:** los endpoints públicos de proyecto usan `slug`; los del panel de administración usan `id` interno.
- **Errores:** las respuestas de error deben devolver un JSON con un campo `error` descriptivo.

## 2. Autenticación del administrador

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Público | Inicia sesión del administrador (`mochicatdev`) y establece la cookie de sesión `HttpOnly`. |
| POST | `/api/auth/logout` | Admin | Cierra la sesión actual e invalida el token o limpia la cookie de sesión. Devuelve `204 No Content`. |
| GET | `/api/auth/me` | Admin | Verifica si la sesión del administrador sigue activa y devuelve los datos públicos del administrador (`id`, `usuario`, `correo`, `ultimo_acceso`). |

Cuerpo de `POST /api/auth/login`:

```json
{
  "usuario": "mochicatdev",
  "password": "••••••••"
}
```

Notas:

- Las credenciales incorrectas deben responder `401 Unauthorized` sin indicar si el error fue en el usuario o en la contraseña.
- La contraseña se verifica contra un hash seguro (`argon2`); nunca se almacena ni se registra en texto plano.
- Los intentos fallidos de inicio de sesión tienen límite de frecuencia y responden `429 Too Many Requests` al superarlo.
- La cookie de sesión lleva protección CSRF y los atributos `HttpOnly` y `Secure`; `SameSite` se ajusta al despliegue entre los orígenes del catálogo y del panel.

## 3. Proyectos

### 3.1 Endpoints públicos

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/api/projects` | Público | Lista solo proyectos con `visibilidad = publico`. Acepta parámetros de consulta opcionales: `q` (palabra clave), `materia`, `anio` (filtra por `curso_anio`), `estado`, `tecnologia` (filtra por `tecnologias`) y `tag` (filtra por `tags`). |
| GET | `/api/projects/:slug` | Público | Devuelve el detalle de un proyecto público, su resumen de calificaciones (promedio y total) y sus comentarios verificados. Responde `404` si el proyecto no existe o es privado. |

Notas:

- Los parámetros `anio`, `tecnologia` y `tag` se mapean a los campos `curso_anio`, `tecnologias` y `tags` del modelo de datos.
- La respuesta de detalle incluye los campos públicos del proyecto (`slug`, `nombre`, `descripcion_corta`, `descripcion_larga`, `materia`, `curso_anio`, `tags`, `tecnologias`, `estado`, `ruta_github`, `url_demo`, `portada_url`, `fecha_creacion` y `fecha_actualizacion_github`), el resumen de calificaciones (`promedio` y `total`) y los comentarios verificados (`id`, `autor_nombre`, `contenido` y `fecha_creacion`).
- Nunca se devuelven el `correo` ni los tokens de verificación de los comentarios. Los comentarios en estado `pendiente` tampoco se muestran.

### 3.2 Endpoints del administrador

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/api/admin/projects` | Admin | Lista todos los proyectos (públicos y privados), incluyendo su visibilidad y metadatos de administración. |
| POST | `/api/admin/projects` | Admin | Crea un proyecto nuevo. Valida los campos obligatorios y que el `slug` no esté duplicado (`409 Conflict` si ya existe). Devuelve `201 Created`. |
| PATCH | `/api/admin/projects/:id` | Admin | Edita campos del proyecto o alterna su visibilidad (`publico` / `privado`). Si se modifica el `slug`, valida que siga siendo único. |
| DELETE | `/api/admin/projects/:id` | Admin | Elimina un proyecto y sus registros asociados (comentarios y calificaciones). Devuelve `204 No Content`. |
| POST | `/api/admin/projects/:id/sync-github` | Admin | Consulta el último commit de la carpeta del proyecto en GitHub y actualiza `fecha_actualizacion_github`. Devuelve el proyecto actualizado o la fecha sincronizada. |

Notas:

- Al crear un proyecto, `id`, `fecha_creacion` y `fecha_actualizacion_github` se generan automáticamente; el cuerpo de la petición incluye los demás campos editables del modelo `Proyecto`.
- Todos los endpoints de administración responden `401 Unauthorized` si no hay una sesión válida.
- La actualización automática de fechas mediante webhook o tarea programada se contempla como mejora futura (Fase 4). Por ahora, la sincronización se dispara desde `POST /api/admin/projects/:id/sync-github`.

## 4. Comentarios y verificación de correo

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/projects/:slug/comments` | Público | Recibe `{ autor_nombre?, correo, contenido }`. Valida el formato del correo, crea el comentario en estado `pendiente` y envía el correo de verificación. Devuelve `201 Created`. |
| GET | `/api/comments/verify?token=...` | Público | Valida el token enviado al correo, cambia el estado a `verificado` y hace visible el comentario. Devuelve `200 OK` si la verificación es correcta y `400 Bad Request` si el token es inválido o expiró. |
| GET | `/api/admin/comments` | Admin | Lista los comentarios recibidos, incluyendo el `correo` y el estado de verificación para moderación y detección de spam. |
| DELETE | `/api/admin/comments/:id` | Admin | Elimina un comentario indebido o spam. Devuelve `204 No Content`. |

Cuerpo de `POST /api/projects/:slug/comments`:

```json
{
  "autor_nombre": "Visitante",
  "correo": "visitante@ejemplo.com",
  "contenido": "Muy buen proyecto."
}
```

Notas:

- `autor_nombre` es opcional; `correo` y `contenido` son obligatorios.
- Solo se permiten comentarios en proyectos públicos; si el proyecto no existe o es privado, se responde `404 Not Found`.
- El token de verificación debe ser de un solo uso, tener expiración (`fecha_expiracion_token`) y no exponerse en respuestas públicas ni en registros.
- Un comentario solo aparece en `GET /api/projects/:slug` cuando su estado es `verificado`.

## 5. Calificaciones

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/projects/:slug/rating` | Público | Registra o actualiza la puntuación de un proyecto público. Devuelve `201 Created` al crear la calificación o `200 OK` al actualizarla, junto con el promedio y el total actualizados. |

Cuerpo de `POST /api/projects/:slug/rating`:

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `puntaje` | entero | Sí | Valoración de 1 a 5. |
| `correo_o_huella` | cadena | Sí | Huella anónima del visitante: un identificador aleatorio generado en su navegador (por ejemplo, un UUID en `localStorage`). El servidor guarda solo su hash y lo usa para evitar votos duplicados y permitir actualizar la propia calificación. No se pide correo verificado para calificar. |

Notas:

- El endpoint solo acepta proyectos públicos; si el proyecto no existe o es privado, responde `404 Not Found`.
- `puntaje` debe ser un entero entre 1 y 5; en caso contrario se responde `400 Bad Request`.
- La huella se guarda hasheada con unicidad por proyecto: la misma huella actualiza su voto (200) en lugar de crear otro. Es una protección razonable a escala escolar; borrar los datos del navegador permite volver a votar, limitación aceptada y documentada.
- El resumen de calificaciones se consulta en `GET /api/projects/:slug`. No se expone la lista de calificaciones individuales ni el identificador del visitante.

## 6. Códigos de estado

| Código | Nombre | Uso |
| --- | --- | --- |
| 200 | OK | Consultas exitosas y actualizaciones (inicio de sesión, verificación de correo, edición de proyectos o actualización de calificación). |
| 201 | Created | Creación de proyectos, comentarios o calificaciones nuevas. |
| 204 | No Content | Eliminación exitosa de proyectos o comentarios, y cierre de sesión. |
| 400 | Bad Request | Datos inválidos: correo con formato incorrecto, puntaje fuera de 1 a 5, token inválido o expirado o campos obligatorios faltantes. |
| 401 | Unauthorized | Falta la sesión del administrador o el token o cookie no es válido. |
| 404 | Not Found | El proyecto no existe o es privado en un endpoint público, o el recurso solicitado no existe en administración. |
| 409 | Conflict | `slug` duplicado al crear o editar un proyecto. |
| 429 | Too Many Requests | Se superó el límite de intentos de inicio de sesión o de envíos de comentarios o calificaciones. |
| 500 | Internal Server Error | Error no controlado del servidor. |
| 502 / 503 | Bad Gateway / Service Unavailable | Falla un servicio externo, como GitHub al sincronizar o el proveedor de correo al enviar la verificación. |

## 7. Notas de diseño y seguridad

- **Privacidad estricta:** en las respuestas públicas, el campo `correo` de los comentarios nunca se envía al frontend. Pasa lo mismo con `correo_o_huella`, los tokens de verificación y cualquier dato de sesión.
- **Autenticación:** las contraseñas se almacenan con hash seguro (`argon2`). La sesión es una cookie `HttpOnly` protegida contra CSRF, válida solo para el panel del administrador; los endpoints de administración responden `401` sin sesión válida, sin importar desde qué frontend se llamen.
- **Separación catálogo/panel:** que el panel viva en un repositorio privado y en otro origen no lo protege por sí solo; su JavaScript es descargable por cualquiera que conozca la URL. La protección real es la sesión del servidor, los límites de frecuencia y no guardar nunca secretos en el frontend (ver planificación §2.3).
- **Verificación de correo:** el enlace del correo abre una página de confirmación que ejecuta la verificación con `POST`; `GET /api/comments/verify?token=...` no debe tener efectos secundarios por sí solo (prefetch de correos, escáneres). El token se guarda hasheado, con expiración y un solo uso; solo los comentarios `verificado` se publican automáticamente, sin aprobación manual previa.
- **Sincronización con GitHub:** además del botón manual `sync-github`, la actualización puede dispararse automáticamente con un webhook o una tarea programada en una fase posterior. Conviene cachear los resultados para evitar límites de peticiones de la API de GitHub.
- **Duplicados:** el `slug` debe normalizarse y validarse como único antes de crear o editar un proyecto, reforzado por una restricción única en la base de datos; el conflicto responde `409`.
- **Control de abuso:** se aplican límites de frecuencia a comentarios, calificaciones e intentos de inicio de sesión.

## 8. Decisiones cerradas y pendientes

| Tema | Estado |
| --- | --- |
| Mecanismo de autenticación | **Cerrado:** cookie de sesión `HttpOnly` propia, con protección CSRF y hash `argon2` de la contraseña. Pendiente solo ajustar `SameSite` y CORS según los orígenes finales. |
| Backend y persistencia | **Cerrado:** un único backend Node.js + Express + TypeScript con Prisma sobre PostgreSQL. Desarrollo contra base local (Docker Compose); producción en PostgreSQL gestionado gratuito por confirmar al desplegar. Los cambios del panel se guardan en la base de datos, que es la fuente de verdad; `project.json` es solo la semilla inicial. |
| Aplicaciones consumidoras | **Cerrado:** dos frontends y un backend: `catalogo-web/` (público, en este repositorio) y `panel-web/` (privado, en un repositorio separado junto al backend). Los endpoints públicos no requieren sesión; los de administración exigen la cookie del administrador. |
| Identificador de calificación | **Cerrado:** huella anónima del navegador guardada hasheada, única por proyecto; permite actualizar el voto. Sin correo verificado para calificar. |
| Moderación de comentarios | **Cerrado:** la verificación del correo basta para publicar automáticamente; el administrador modera y elimina desde el panel, sin aprobación manual previa. |
| Verificación por enlace | **Cerrado:** el enlace abre una página de confirmación que verifica con `POST`; el token se guarda hasheado, con expiración y un solo uso. |
| Envío de correos | **Pendiente:** elegir el proveedor (candidato: Resend) tras una capa `mailer` propia, confirmar el plan gratuito y disponer de un dominio verificado para enviar a visitantes reales. |
