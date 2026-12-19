# Especificación de la API — bachiller_mochicatdev

| Campo | Valor |
| --- | --- |
| Proyecto | `bachiller_mochicatdev` |
| Estado | Borrador (en planificación) |
| Versión | 0.1 |
| Última actualización | 2026-12-18 |
| Documento relacionado | [Planificación del proyecto](../planificacion/bachiller_mochicatdev.md) |

> **Nota:** esta especificación es una propuesta inicial. Los endpoints aún no están implementados y las decisiones técnicas pendientes se detallan al final del documento y en la planificación del proyecto.

## Contenido

1. [Convenciones generales](#1-convenciones-generales)
2. [Autenticación del administrador](#2-autenticación-del-administrador)
3. [Proyectos](#3-proyectos)
4. [Comentarios y verificación de correo](#4-comentarios-y-verificación-de-correo)
5. [Calificaciones](#5-calificaciones)
6. [Códigos de estado](#6-códigos-de-estado)
7. [Notas de diseño y seguridad](#7-notas-de-diseño-y-seguridad)
8. [Decisiones pendientes](#8-decisiones-pendientes)

## 1. Convenciones generales

- **Ruta base:** `/api`.
- **Formato:** JSON UTF-8 (`application/json; charset=utf-8`).
- **Acceso:** `Público` significa que no requiere inicio de sesión; `Admin` significa que requiere una sesión válida del administrador.
- **Autenticación:** se propone usar una cookie `HttpOnly`, `Secure` y `SameSite` o un token JWT; el mecanismo definitivo está pendiente (ver [Decisiones pendientes](#8-decisiones-pendientes)).
- **Privacidad:** las respuestas públicas nunca deben incluir `correo`, `correo_o_huella`, `password_hash`, `token_verificacion` ni `fecha_expiracion_token`.
- **Proyectos privados:** en los endpoints públicos, un proyecto privado responde `404 Not Found` para no revelar su existencia.
- **Identificadores:** los endpoints públicos de proyecto usan `slug`; los del panel de administración usan `id` interno.
- **Errores:** las respuestas de error deben devolver un JSON con un campo `error` descriptivo.

## 2. Autenticación del administrador

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Público | Inicia sesión del administrador (`mochicatdev`) y devuelve un token de sesión (JWT o cookie `HttpOnly`, a definir). |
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
- Se recomienda limitar los intentos fallidos de inicio de sesión y responder `429 Too Many Requests` cuando se supere el límite.
- Si se utiliza una cookie de sesión, deben añadirse protección CSRF y los atributos `HttpOnly`, `Secure` y `SameSite`.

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
| `correo_o_huella` | cadena | Según decisión pendiente | Identificador del visitante para evitar votos duplicados y permitir actualizar su propia calificación. Su formato definitivo está pendiente. |

Notas:

- El endpoint solo acepta proyectos públicos; si el proyecto no existe o es privado, responde `404 Not Found`.
- `puntaje` debe ser un entero entre 1 y 5; en caso contrario se responde `400 Bad Request`.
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
- **Autenticación:** las contraseñas se almacenan con hash seguro. Si se usa JWT, debe definirse su expiración y revocación; si se usa cookie, debe protegerse contra CSRF.
- **Verificación de correo:** `GET /api/comments/verify` se plantea así porque el enlace se abre desde el correo, pero tiene efecto secundario. Como alternativa más estricta, el enlace puede mostrar una página de confirmación que ejecute la verificación mediante `POST`.
- **Sincronización con GitHub:** además del botón manual `sync-github`, la actualización puede dispararse automáticamente con un webhook o una tarea programada en una fase posterior. Conviene cachear los resultados para evitar límites de peticiones de la API de GitHub.
- **Duplicados:** el `slug` debe normalizarse y validarse como único antes de crear o editar un proyecto; el conflicto responde `409`.
- **Control de abuso:** se recomienda aplicar límites de frecuencia a comentarios, calificaciones e intentos de inicio de sesión.

## 8. Decisiones pendientes

| Tema | Decisión pendiente |
| --- | --- |
| Mecanismo de autenticación | Definir si se usa cookie `HttpOnly` o token JWT, la duración de la sesión y la estrategia de revocación. |
| Backend y persistencia | Elegir backend o BaaS (Supabase, Firebase, Cloudflare D1 o funciones serverless) y definir si los cambios del panel se guardan en una base de datos o se sincronizan con `project.json` en Git. |
| Identificador de calificación | Definir si se exige correo verificado o si se controla por huella del navegador o IP, y si una misma calificación puede actualizarse. |
| Moderación de comentarios | Definir si basta con la verificación de correo o si se requiere aprobación manual del administrador antes de publicar. |
| Verificación por enlace | Confirmar si se mantiene `GET /api/comments/verify` o si se usa una página intermedia que ejecute un `POST`. |
| Envío de correos | Elegir proveedor de correo (por ejemplo, Resend o SendGrid) y confirmar que el plan gratuito sea suficiente. |
