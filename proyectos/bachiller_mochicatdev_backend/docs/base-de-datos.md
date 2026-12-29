# Base de datos — bachiller_mochicatdev_backend

| Campo | Valor |
| --- | --- |
| Proyecto | `bachiller_mochicatdev` (backend) |
| Motor | PostgreSQL local, base `bachiller_mochicatdev_db`, schema `public` |
| ORM | Prisma 7.10.1 (`prisma/schema.prisma`, `prisma7.config.ts`) |
| Estado | Diseño documentado; **pendiente** de implementar en `schema.prisma` y de la primera migración |
| Fuentes | [Planificación §7](../../../docs/bachiller_mochicatdev.md#7-modelo-de-datos) · [Especificación de la API](../../../docs/api_spec.md) |
| Última actualización | 2026-12-29 |

> Este documento es la especificación de las tablas. Todavía no hay modelos ni migración creada: la base local está vacía. Cuando se apruebe, el borrador de §8 se copia a `prisma/schema.prisma` y se genera la primera migración con `npx prisma migrate dev`.

## 1. Decisiones generales

- **4 tablas:** `administradores`, `proyectos`, `comentarios`, `calificaciones`. Nada más en el MVP.
- **Nombres:** tablas y columnas en `snake_case` en PostgreSQL (`@@map` / `@map`); en Prisma/TypeScript los campos van en `camelCase`. Los JSON de la API pública usan los nombres de la especificación (`descripcion_corta`, `curso_anio`, …).
- **IDs:** `Int` autoincremental (`integer` en PostgreSQL, `number` en TypeScript). El panel usa el `id` interno; el público usa el `slug` único del proyecto.
- **`String` en Prisma = `TEXT` en PostgreSQL** (sin límite de longitud). Los límites razonables (p. ej. largo de un correo) se validan en la API, no en la base.
- **Fechas:** `DateTime` con `@db.Timestamptz(6)`. `fecha_creacion` se rellena con `@default(now())` y `fecha_actualizacion` con `@updatedAt`.
- **`tags` y `tecnologias` son arrays** (`String[]` → `text[]`), no tablas separadas: con el volumen escolar basta y Prisma filtra con el operador `has`. Solo se normalizarían a tablas si más adelante hicieran falta conteos o renombrados masivos.
- **Enumerados:** `estado`, `visibilidad` y `estado_verificacion` son enums de PostgreSQL (en TS llegan como tipos unión generados).
- **El promedio de calificaciones no se guarda:** `promedio` y `total` se calculan con `AVG`/`COUNT` al responder el detalle. Guardarlos como columnas crearía inconsistencias.
- **Sin FK del administrador:** no hay relación de propiedad entre `Administrador` y `Proyecto`; cualquier endpoint de administración exige la sesión, no un dueño por fila.

## 2. Tipos: Prisma ↔ PostgreSQL ↔ TypeScript

| Prisma | PostgreSQL | TypeScript | Uso en este proyecto |
| --- | --- | --- | --- |
| `Int` | `integer` | `number` | `id`, `proyecto_id`, `puntaje`, `curso_anio` |
| `String` | `text` | `string` | nombres, URLs, correo, contenido |
| `String[]` | `text[]` | `string[]` | `tags`, `tecnologias` |
| `DateTime` | `timestamptz` | `Date` | fechas de creación, expiración, último acceso |
| `Enum` | tipo enum PG | unión de literales | `estado`, `visibilidad`, `estado_verificacion` |
| `Tipo?` | columna nullable | `Tipo \| null` | campos opcionales (URLs, token ya usado, …) |
| `@unique` | restricción `UNIQUE` (+ índice) | — | `slug`, correo/usuario, huella por proyecto |
| `@default(autoincrement())` | `serial` | — | las claves primarias `id` |

## 3. Tablas

### 3.1 `administradores`

Un solo administrador real (mochicatdev), pero la tabla permite registrarlo de forma segura.

| Campo (columna) | Tipo Prisma | Obligatorio / default | Descripción |
| --- | --- | --- | --- |
| `id` | `Int` PK autoincrement | — | Identificador interno |
| `usuario` | `String @unique` | Sí | Nombre de inicio de sesión |
| `correo` | `String @unique` | Sí | Correo del administrador |
| `password_hash` | `String` | Sí | Hash `argon2`. Nunca la contraseña en texto plano |
| `ultimo_acceso` | `DateTime?` | No | Se actualiza en cada login; `null` hasta el primero |
| `fecha_creacion` | `DateTime` | `@default(now())` | Añadido por convención |
| `fecha_actualizacion` | `DateTime` | `@updatedAt` | Añadido por convención |

### 3.2 `proyectos`

| Campo (columna) | Tipo Prisma | Obligatorio / default | Descripción |
| --- | --- | --- | --- |
| `id` | `Int` PK autoincrement | — | Identificador interno (panel) |
| `slug` | `String @unique` | Sí | Identificador público y semilla: `eco-hogar`. Formato `^[a-z0-9-]+$`, validado en la API |
| `nombre` | `String` | Sí | Nombre visible |
| `descripcion_corta` | `String` | Sí | Tarjeta del catálogo |
| `descripcion_larga` | `String?` | No | Detalle del proyecto; opcional hasta que el panel lo exija |
| `materia` | `String` | Sí | Asignatura; filtro exacto del catálogo (índice) |
| `curso_anio` | `Int` | Sí | Año lectivo (filtro `anio`); índice |
| `tags` | `String[]` | `@default([])` | Etiquetas; filtro con `has` |
| `tecnologias` | `String[]` | `@default([])` | Tecnologías; filtro con `has` |
| `estado` | `EstadoProyecto` | `@default(en_progreso)` | `en_progreso` · `terminado` · `cancelado` |
| `visibilidad` | `Visibilidad` | `@default(privado)` | `publico` · `privado`. Privado por defecto: se publica a propósito |
| `ruta_github` | `String?` | No | URL/carpeta del proyecto en GitHub; base de la sincronización |
| `url_demo` | `String?` | No | Demo en vivo, si existe |
| `portada_url` | `String?` | No | Imagen de portada, si existe |
| `fecha_creacion` | `DateTime` | `@default(now())` | Alta del registro |
| `fecha_actualizacion_github` | `DateTime?` | No | Último commit en GitHub; `null` hasta la primera sincronización |
| `fecha_actualizacion` | `DateTime` | `@updatedAt` | Última edición desde el panel. **Distinto** de la fecha de GitHub |

Relaciones: tiene muchos `comentarios` y muchas `calificaciones` (§4).

### 3.3 `comentarios`

| Campo (columna) | Tipo Prisma | Obligatorio / default | Descripción |
| --- | --- | --- | --- |
| `id` | `Int` PK autoincrement | — | Identificador interno |
| `proyecto_id` | `Int` FK → `proyectos.id` | Sí | Proyecto comentado (índice) |
| `autor_nombre` | `String?` | No | Nombre público opcional del visitante |
| `correo` | `String` | Sí | **Privado**: nunca sale en la API pública |
| `estado_verificacion` | `EstadoVerificacion` | `@default(pendiente)` | `pendiente` · `verificado`; solo se publica `verificado` |
| `token_verificacion_hash` | `String? @unique` | No | Solo el hash del token (nunca el token crudo). Se limpia (`null`) al verificar: un solo uso |
| `fecha_expiracion_token` | `DateTime?` | No | Expiración del token; se limpia al verificar |
| `contenido` | `String` | Sí | Texto del comentario |
| `fecha_creacion` | `DateTime` | `@default(now())` | — |
| `fecha_actualizacion` | `DateTime` | `@updatedAt` | Cambia al verificarse |

La moderación es por borrado: el panel elimina la fila (spam), no hay estado «rechazado».

### 3.4 `calificaciones`

| Campo (columna) | Tipo Prisma | Obligatorio / default | Descripción |
| --- | --- | --- | --- |
| `id` | `Int` PK autoincrement | — | Identificador interno |
| `proyecto_id` | `Int` FK → `proyectos.id` | Sí | Proyecto calificado |
| `puntaje` | `Int` | Sí | 1 a 5. Se valida en la API y se refuerza con `CHECK` en la migración |
| `huella_hash` | `String` | Sí | Hash de la huella anónima del navegador. Privado: nunca se expone |
| `fecha_creacion` | `DateTime` | `@default(now())` | Primer voto |
| `fecha_actualizacion` | `DateTime` | `@updatedAt` | Último cambio de voto |

Restricción clave: `@@unique([proyecto_id, huella_hash])` — la misma huella actualiza su voto en vez de crear otro (`200` en la API, no `201`).

## 4. Relaciones

```mermaid
erDiagram
    ADMINISTRADORES ||--o{ PROYECTOS : "gestiona (sin FK)"
    PROYECTOS ||--o{ COMENTARIOS : "tiene"
    PROYECTOS ||--o{ CALIFICACIONES : "tiene"
```

| Relación | Tipo | Clave | Al borrar el proyecto |
| --- | --- | --- | --- |
| Proyecto → Comentarios | 1 : N | `comentarios.proyecto_id` → `proyectos.id` | Cascada: se borran sus comentarios |
| Proyecto → Calificaciones | 1 : N | `calificaciones.proyecto_id` → `proyectos.id` | Cascada: se borran sus calificaciones |

En Prisma: `onDelete: Cascade` en la relación. No hay relaciones N:M ni FK desde `administradores`.

## 5. Restricciones e índices

| Tabla | Restricción / índice | Para qué |
| --- | --- | --- |
| `proyectos` | `UNIQUE (slug)` | Anti-duplicados (la API responde `409`); es la clave de la semilla |
| `administradores` | `UNIQUE (usuario)`, `UNIQUE (correo)` | Un solo login por identidad |
| `comentarios` | `UNIQUE (token_verificacion_hash)` nullable | Búsqueda del token al verificar; `null` no choca en PostgreSQL |
| `calificaciones` | `UNIQUE (proyecto_id, huella_hash)` | Un voto por huella y proyecto |
| `comentarios` | `INDEX (proyecto_id, estado_verificacion)` | Comentarios visibles de un proyecto |
| `proyectos` | `INDEX (materia)`, `INDEX (curso_anio)`, `INDEX (visibilidad, estado)` | Filtros y listado público del catálogo |

## 6. Qué garantiza la base y qué garantiza la API

La base garantiza: claves primarias y foráneas, unicidad de `slug`/huella, enums cerrados, `NOT NULL` y borrado en cascada.

La API garantiza (la base no lo puede expresar sola): formato del `slug` y del correo, `puntaje` entre 1 y 5, que un proyecto `privado` responda `404` en lo público, que el token no haya expirado, y que los campos privados nunca salgan al frontend.

## 7. Privacidad por diseño

Nunca se devuelven en endpoints públicos: `administradores.password_hash`, `comentarios.correo`, `comentarios.token_verificacion_hash`, `comentarios.fecha_expiracion_token`, `calificaciones.huella_hash`.

## 8. Borrador de `prisma/schema.prisma`

Referencia para cuando se implemente; puede ajustarse si en el panel aparecen campos nuevos.

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum EstadoProyecto {
  en_progreso
  terminado
  cancelado

  @@map("estado_proyecto")
}

enum Visibilidad {
  publico
  privado

  @@map("visibilidad")
}

enum EstadoVerificacion {
  pendiente
  verificado

  @@map("estado_verificacion")
}

model Administrador {
  id                  Int       @id @default(autoincrement())
  usuario             String    @unique
  correo              String    @unique
  passwordHash        String    @map("password_hash")
  ultimoAcceso        DateTime? @map("ultimo_acceso") @db.Timestamptz(6)
  fechaCreacion       DateTime  @default(now()) @map("fecha_creacion") @db.Timestamptz(6)
  fechaActualizacion  DateTime  @updatedAt @map("fecha_actualizacion") @db.Timestamptz(6)

  @@map("administradores")
}

model Proyecto {
  id                         Int       @id @default(autoincrement())
  slug                       String    @unique
  nombre                     String
  descripcionCorta           String    @map("descripcion_corta")
  descripcionLarga           String?   @map("descripcion_larga")
  materia                    String
  cursoAnio                  Int       @map("curso_anio")
  tags                       String[]  @default([])
  tecnologias                String[]  @default([])
  estado                     EstadoProyecto @default(en_progreso)
  visibilidad                Visibilidad    @default(privado)
  rutaGithub                 String?   @map("ruta_github")
  urlDemo                    String?   @map("url_demo")
  portadaUrl                 String?   @map("portada_url")
  fechaCreacion              DateTime  @default(now()) @map("fecha_creacion") @db.Timestamptz(6)
  fechaActualizacionGithub   DateTime? @map("fecha_actualizacion_github") @db.Timestamptz(6)
  fechaActualizacion         DateTime  @updatedAt @map("fecha_actualizacion") @db.Timestamptz(6)
  comentarios                Comentario[]
  calificaciones             Calificacion[]

  @@index([materia])
  @@index([cursoAnio])
  @@index([visibilidad, estado])
  @@map("proyectos")
}

model Comentario {
  id                   Int               @id @default(autoincrement())
  proyectoId           Int               @map("proyecto_id")
  proyecto             Proyecto          @relation(fields: [proyectoId], references: [id], onDelete: Cascade)
  autorNombre          String?           @map("autor_nombre")
  correo               String
  estadoVerificacion   EstadoVerificacion @default(pendiente) @map("estado_verificacion")
  tokenVerificacionHash String?          @unique @map("token_verificacion_hash")
  fechaExpiracionToken DateTime?         @map("fecha_expiracion_token") @db.Timestamptz(6)
  contenido            String
  fechaCreacion        DateTime          @default(now()) @map("fecha_creacion") @db.Timestamptz(6)
  fechaActualizacion   DateTime          @updatedAt @map("fecha_actualizacion") @db.Timestamptz(6)

  @@index([proyectoId, estadoVerificacion])
  @@map("comentarios")
}

model Calificacion {
  id                 Int      @id @default(autoincrement())
  proyectoId         Int      @map("proyecto_id")
  proyecto           Proyecto @relation(fields: [proyectoId], references: [id], onDelete: Cascade)
  puntaje            Int
  huellaHash         String   @map("huella_hash")
  fechaCreacion      DateTime @default(now()) @map("fecha_creacion") @db.Timestamptz(6)
  fechaActualizacion DateTime @updatedAt @map("fecha_actualizacion") @db.Timestamptz(6)

  @@unique([proyectoId, huellaHash])
  @@map("calificaciones")
}
```

## 9. Semilla inicial (`project.json`)

Cada carpeta de `proyectos/` tendrá un `project.json` (pendiente de crear) con los metadatos del proyecto. Se importará una sola vez con un script idempotente por `slug`: si el `slug` ya existe, se actualiza; si no, se crea. Desde ese momento manda la base de datos, no el archivo.

## 10. Siguiente paso

1. Copiar el borrador de §8 a `prisma/schema.prisma` y validar: `npx prisma validate`.
2. Primera migración: `npx prisma migrate dev --name init`.
3. Crear los `project.json` y el script de semilla por `slug`.
