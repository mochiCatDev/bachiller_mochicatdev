# bachiller_mochicatdev

Monorepositorio personal de **mochicatdev** para reunir, organizar y publicar sus proyectos escolares de bachillerato en un solo lugar.

En lugar de crear un repositorio distinto por cada trabajo, todos los proyectos viven en carpetas independientes dentro de este repositorio. Así el perfil de GitHub se mantiene ordenado y cada proyecto conserva su propio código, dependencias y documentación.

> **Estado:** en planificación y construcción. La planificación completa y la especificación de la API están en [`docs/`](docs/), y ya hay tres subproyectos web, dos de ellos publicados. El catálogo web interactivo previsto todavía no existe: es la primera fase del plan.

## Qué incluye

- **`docs/`** — planificación del repositorio, especificación (en borrador) de la API del futuro catálogo y enlaces a las versiones publicadas.
- **`proyectos/`** — un subproyecto por carpeta, cada uno con su propio `package.json`. Hoy hay tres sitios web: dos sobre temas ambientales y uno reflexivo/personal, todavía pendiente de publicar.
- **Catálogo web (planificado)** — una página pública para descubrir los proyectos con búsqueda y filtros, más un panel privado de administración. Está definido en la planificación, pero aún no está creado.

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

Las carpetas `node_modules/` y `dist/` se generan al instalar y compilar, y están excluidas con `.gitignore`; no forman parte del contenido del repositorio.

## Subproyectos

| Subproyecto | De qué trata | Publicado en |
| --- | --- | --- |
| [`proyectos/eco_hogar/`](proyectos/eco_hogar/) | **Eco Hogar — Plan de Compostaje.** Sitio que presenta una propuesta para convertir residuos orgánicos del hogar en abono: introducción, clasificación de residuos (verdes y secos), proceso de compostaje en cinco pasos, logística y ubicación, y uso final del compost. La información vive en `src/data/informacion.json` y se muestra con tarjetas (`CardMainDato`) que abren una ventana modal (`Modal`) con el detalle. | <https://ecohogar-phi.vercel.app/> |
| [`proyectos/huella_ecologica/`](proyectos/huella_ecologica/) | **Huella Ecológica.** Sitio informativo con modo oscuro fijo sobre el impacto ambiental de la rutina diaria: definición, impactos de la alimentación, el transporte, el gasto de energía y los desechos; pasos para reducir la huella (incluidas las 3R); consumo y contaminación; una reflexión final y un diario ambiental con recursos y gastos. Los contenidos están en `src/data/content.ts` y los iconos en FontAwesome. | <https://huellaecologica.vercel.app/> |
| [`proyectos/mi_vida_en_una_cancion/`](proyectos/mi_vida_en_una_cancion/) | **Mi vida en una canción.** Sitio reflexivo que responde a "Si tu vida fuera una canción ¿cuál sería?" a partir de "my future" de Billie Eilish: cinco preguntas con su respuesta en `src/data/informacion.ts`, renderizadas una por bloque (`BloquePregunta`), con tema claro/oscuro alternable desde un botón e iconos de FontAwesome. | Pendiente de publicación en Vercel tras el merge a `main` |

Los enlaces oficiales de cada versión publicada están registrados en [`docs/proyectos.md`](docs/proyectos.md).

## Tecnologías

Los tres subproyectos usan la misma base y se instalan por separado, porque cada uno tiene su propio `package.json` y su `package-lock.json`:

- **React 19** y **TypeScript**, compilados con **Vite**.
- **CSS** propio por componente, con hojas de estilos separadas por carpeta.
- **ESLint** con reglas de React y de hooks.
- **FontAwesome** (`@fortawesome/*`): en `huella_ecologica` como iconos SVG con React y en `mi_vida_en_una_cancion` como CSS (`@fortawesome/fontawesome-free`); `eco_hogar` no lo usa.

No hay un `package.json` en la raíz: no se instala todo junto, se trabaja dentro de la carpeta de cada subproyecto.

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

1. **Fase 1 — Monorepo y catálogo público (MVP):** estándar de metadatos `project.json` por subproyecto, catálogo web público con búsqueda y filtros por materia, año, estado, tecnología y etiquetas, y fecha de actualización sincronizada desde GitHub. Solo se muestran proyectos públicos.
2. **Fase 2 — Panel de administración:** acceso privado para crear, editar, eliminar y mostrar u ocultar proyectos, con validación de nombres duplicados.
3. **Fase 3 — Participación de visitantes:** calificaciones de 1 a 5 y comentarios publicados solo tras verificar el correo del visitante, con moderación desde el panel.
4. **Fase 4 — Mejoras:** sincronización automática de fechas, estadísticas y ajustes de accesibilidad y rendimiento.

La especificación de los endpoints de esas fases (autenticación, proyectos, comentarios y calificaciones) está en borrador en [`docs/api_spec.md`](docs/api_spec.md); todavía no hay una implementación en el repositorio.

## Pendiente por construir

- Publicar `mi_vida_en_una_cancion` en Vercel una vez que llegue a `main` y registrar su enlace en la tabla de subproyectos y en [`docs/proyectos.md`](docs/proyectos.md).
- La carpeta `catalogo-web/` prevista en la planificación aún no existe.
- Ningún subproyecto incluye todavía su `project.json`; ese archivo reunirá los metadatos (nombre, descripción, materia, año, tecnologías, estado y visibilidad) que alimentarán el catálogo.
- Siguen abiertas las decisiones de la Fase 2 y la Fase 3: proveedor de persistencia y correo, mecanismo de sesión del administrador y control de votos duplicados.

## Documentación

- [Planificación del proyecto](docs/bachiller_mochicatdev.md) — descripción, requisitos funcionales y no funcionales, reglas de negocio, estructura de datos, mapa de pantallas, fases, riesgos y criterios de aceptación del MVP.
- [Especificación de la API](docs/api_spec.md) — endpoints propuestos del catálogo, códigos de estado, notas de seguridad y decisiones pendientes.
- [Proyectos publicados](docs/proyectos.md) — enlaces a las versiones en línea de cada subproyecto.

## Licencia

Este repositorio se distribuye bajo la licencia MIT; consulta el archivo [LICENSE](LICENSE) para el texto completo.
