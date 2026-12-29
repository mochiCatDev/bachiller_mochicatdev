# bachiller_mochicatdev

Monorepositorio personal de **mochicatdev** para reunir, organizar y publicar sus proyectos escolares de bachillerato en un solo lugar.

En lugar de crear un repositorio distinto por cada trabajo, todos los proyectos viven en carpetas independientes dentro de este repositorio. Así el perfil de GitHub se mantiene ordenado y cada proyecto conserva su propio código, dependencias y documentación.

> **Estado:** en construcción, con las decisiones de arquitectura cerradas. Ya hay tres subproyectos web publicados; el backend, el panel del administrador y el catálogo web están planificados y ordenados admin-primero (ver «Flujo de trabajo»). La planificación completa y la especificación de la API están en [`docs/`](docs/).

## Qué incluye

- **`docs/`** — planificación del repositorio, especificación (en borrador) de la API del futuro catálogo y enlaces a las versiones publicadas.
- **`proyectos/`** — un subproyecto por carpeta, cada uno con su propio `package.json`. Hoy hay tres sitios web: dos sobre temas ambientales y uno reflexivo/personal.
- **Catálogo web (planificado)** — una página pública para descubrir los proyectos con búsqueda y filtros, que leerá la base de datos a través de la API una vez que el panel la pueble. Aún no está creado.
- **Backend y panel del administrador (planificados, repositorio privado separado)** — la API (Node.js + Express + Prisma sobre PostgreSQL) y el panel web vivirán en un repositorio privado fuera de este monorepo, no en esta publicación. Comparten un único backend con el catálogo; la seguridad no depende de la separación de repositorios, sino de la autenticación y los controles del servidor (ver la planificación, §2.3).

## Estructura

```text
bachiller_mochicatdev/
├── README.md                  # este archivo
├── LICENSE                    # licencia MIT
├── docs/
│   ├── bachiller_mochicatdev.md   # planificación: objetivos, requisitos, fases y riesgos
│   ├── api_spec.md                # especificación de la API del catálogo (borrador)
│   └── proyectos.md               # enlaces a los sitios publicados
└── proyectos/
    ├── eco_hogar/                 # sitio web: plan de compostaje en el hogar
    ├── huella_ecologica/          # sitio web: huella ecológica y hábitos diarios
    └── mi_vida_en_una_cancion/    # sitio web: reflexión sobre una canción y metas personales
```

El árbol anterior es solo este repositorio público. El backend y el panel del administrador se desarrollarán en un repositorio privado separado (nombre provisional: `bachiller-panel-privado/`), con la estructura `backend/` + `panel-web/`; no forman parte de esta publicación.

Las carpetas `node_modules/` y `dist/` se generan al instalar y compilar, y están excluidas con `.gitignore`; no forman parte del contenido del repositorio.

## Subproyectos

| Subproyecto | De qué trata | Publicado en |
| --- | --- | --- |
| [`proyectos/eco_hogar/`](proyectos/eco_hogar/) | **Eco Hogar — Plan de Compostaje.** Sitio que presenta una propuesta para convertir residuos orgánicos del hogar en abono: introducción, clasificación de residuos (verdes y secos), proceso de compostaje en cinco pasos, logística y ubicación, y uso final del compost. La información vive en `src/data/informacion.json` y se muestra con tarjetas (`CardMainDato`) que abren una ventana modal (`Modal`) con el detalle. | <https://ecohogar-phi.vercel.app/> |
| [`proyectos/huella_ecologica/`](proyectos/huella_ecologica/) | **Huella Ecológica.** Sitio informativo con modo oscuro fijo sobre el impacto ambiental de la rutina diaria: definición, impactos de la alimentación, el transporte, el gasto de energía y los desechos; pasos para reducir la huella (incluidas las 3R); consumo y contaminación; una reflexión final y un diario ambiental con recursos y gastos. Los contenidos están en `src/data/content.ts` y los iconos en FontAwesome. | <https://huellaecologica.vercel.app/> |
| [`proyectos/mi_vida_en_una_cancion/`](proyectos/mi_vida_en_una_cancion/) | **Mi vida en una canción.** Sitio reflexivo que responde a "Si tu vida fuera una canción ¿cuál sería?" a partir de "my future" de Billie Eilish: cinco preguntas con su respuesta en `src/data/informacion.ts`, renderizadas una por bloque (`BloquePregunta`), con tema claro/oscuro alternable desde un botón e iconos de FontAwesome. | <https://mividaenunacancion.vercel.app/> |

Los enlaces oficiales de cada versión publicada están registrados en [`docs/proyectos.md`](docs/proyectos.md).

## Tecnologías

Los tres subproyectos usan la misma base y se instalan por separado, porque cada uno tiene su propio `package.json` y su `package-lock.json`:

- **React 19** y **TypeScript**, compilados con **Vite**.
- **CSS** propio por componente, con hojas de estilos separadas por carpeta.
- **ESLint** con reglas de React y de hooks.
- **FontAwesome** (`@fortawesome/*`): en `huella_ecologica` como iconos SVG con React y en `mi_vida_en_una_cancion` como CSS (`@fortawesome/fontawesome-free`); `eco_hogar` no lo usa.

No hay un `package.json` en la raíz: no se instala todo junto, se trabaja dentro de la carpeta de cada subproyecto.

El stack decidido para el catálogo, el backend y el panel (todavía sin implementar) es:

- **Frontend público y panel:** React, TypeScript y Vite, como los subproyectos actuales; dos aplicaciones separadas que comparten un único backend.
- **Backend:** Node.js (LTS), Express y TypeScript, organizado por capas, con Prisma como ORM.
- **Base de datos:** PostgreSQL; en desarrollo, una instancia **local** con Docker Compose. El destino en producción (plan gratuito) se confirmará al desplegar.
- **Persistencia:** la base de datos es la fuente de verdad que puebla el panel; `project.json` solo siembra los proyectos iniciales. La autenticación del administrador es propia (cookie `HttpOnly` y hash seguro), sin BaaS como backend principal.

## Cómo ejecutar un subproyecto

```bash
cd proyectos/eco_hogar        # o proyectos/huella_ecologica / proyectos/mi_vida_en_una_cancion
npm install
npm run dev                   # servidor de desarrollo
npm run build                 # compilación de producción
npm run lint                  # revisión de código
npm run preview               # vista previa de la compilación
```

`huella_ecologica` y `mi_vida_en_una_cancion` además ofrecen `npm run dev:mobile`, que expone el servidor a la red local para abrirlo desde el teléfono.

## Flujo de trabajo

El historial de Git sigue un flujo por ramas: el trabajo avanzado en ramas `feature/*` se integra en `develop`, pasa por ramas `release/v0.0X` y llega a `main`.

La construcción del repositorio completo sigue las fases definidas en [`docs/bachiller_mochicatdev.md`](docs/bachiller_mochicatdev.md):

El orden de construcción es **panel primero, catálogo después**: el panel funcional es el primer consumidor de la API y puebla la base de datos; el catálogo público lee después esa misma base a través de los endpoints públicos.

1. **Fase 0 — Datos y núcleo del backend (repositorio privado):** estándar `project.json` por subproyecto como semilla, PostgreSQL local con Docker, esquema Prisma y esqueleto Express probado con un cliente API.
2. **Fase 1 — Panel de administración funcional (repositorio privado):** inicio de sesión y CRUD de proyectos con validación de duplicados, cambio de visibilidad y sincronización de fechas desde GitHub.
3. **Fase 2 — Catálogo web público (este repositorio, MVP visible):** `catalogo-web/` con búsqueda y filtros por materia, año, estado, tecnología y etiquetas; solo proyectos públicos, leyendo la base de datos vía API.
4. **Fase 3 — Participación de visitantes:** calificaciones de 1 a 5 con control por huella hasheada y comentarios publicados tras verificar el correo, con moderación desde el panel.
5. **Fase 4 — Mejoras y producción:** sincronización automática de fechas, estadísticas, accesibilidad y rendimiento; migración de la base local a PostgreSQL gestionado en plan gratuito.

La especificación de los endpoints de esas fases (autenticación, proyectos, comentarios y calificaciones) está en borrador en [`docs/api_spec.md`](docs/api_spec.md), con las decisiones de arquitectura ya cerradas; todavía no hay una implementación en el repositorio.

## Pendiente por construir

- La carpeta `catalogo-web/` prevista en la planificación aún no existe; se creará en la Fase 2, cuando el panel ya pueble la base de datos.
- Ningún subproyecto incluye todavía su `project.json`; ese archivo reunirá los metadatos (nombre, descripción, materia, año, tecnologías, estado y visibilidad) que se importarán como semilla inicial a la base de datos.
- El backend y el panel del administrador aún no existen: se crearán en el repositorio privado separado, empezando por la Fase 0 (PostgreSQL local con Docker y esquema Prisma) y la Fase 1 (panel funcional).
- Quedan pendientes solo dos decisiones de despliegue: el proveedor de correo con dominio verificado para la verificación de comentarios, y el destino gratuito de producción para la API y la base de datos.

## Documentación

- [Planificación del proyecto](docs/bachiller_mochicatdev.md) — descripción, requisitos funcionales y no funcionales, reglas de negocio, estructura de datos, mapa de pantallas, fases, riesgos y criterios de aceptación del MVP.
- [Especificación de la API](docs/api_spec.md) — endpoints propuestos del catálogo, códigos de estado, notas de seguridad y decisiones cerradas y pendientes.
- [Proyectos publicados](docs/proyectos.md) — enlaces a las versiones en línea de cada subproyecto.

## Licencia

Este repositorio se distribuye bajo la licencia MIT; consulta el archivo [LICENSE](LICENSE) para el texto completo.
