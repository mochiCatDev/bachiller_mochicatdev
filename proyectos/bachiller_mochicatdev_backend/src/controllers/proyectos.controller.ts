import { type Request, type Response } from "express";
import prisma from "../database/prisma.js";
import { RES, leerEntero, leerTexto } from "../utilidades.js";

const camposPublicos = {
  id: true,
  slug: true,
  nombre: true,
  descripcion_corta: true,
  descripcion_larga: true,
  materia: true,
  curso_anio: true,
  tags: true,
  tecnologias: true,
  estado: true,
  visibilidad: true,
  ruta_github: true,
  url_demo: true,
  portada_url: true,
  fecha_creacion: true,
  fecha_actualizacion_github: true,
} as const;

const ESTADOS = ["en_progreso", "terminado", "cancelado"] as const;

// ── Públicos ──

export const listarProyectos = async (req: Request, res: Response) => {
  const q = leerTexto(req.query.q);
  const materia = leerTexto(req.query.materia);
  const tecnologia = leerTexto(req.query.tecnologia);
  const tag = leerTexto(req.query.tag);
  const estado = leerTexto(req.query.estado);
  const anio = req.query.anio !== undefined ? leerEntero(req.query.anio) : null;

  if (req.query.anio !== undefined && anio === null) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El año debe ser un número entero."));
  }
  if (estado !== null && !ESTADOS.includes(estado as (typeof ESTADOS)[number])) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Estado inválido."));
  }

  const proyectos = await prisma.proyectos.findMany({
    where: {
      visibilidad: "publico",
      ...(materia ? { materia } : {}),
      ...(anio !== null ? { curso_anio: anio } : {}),
      ...(estado ? { estado: estado as (typeof ESTADOS)[number] } : {}),
      ...(tecnologia ? { tecnologias: { has: tecnologia } } : {}),
      ...(tag ? { tags: { has: tag } } : {}),
      ...(q
        ? {
            OR: [
              { nombre: { contains: q, mode: "insensitive" as const } },
              { descripcion_corta: { contains: q, mode: "insensitive" as const } },
              { materia: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    select: camposPublicos,
    orderBy: { fecha_creacion: "desc" },
  });

  return res.status(200).json(RES.ok(proyectos, "Proyectos obtenidos."));
};

export const obtenerProyecto = async (req: Request, res: Response) => {
  const slug = leerTexto(req.params.slug);
  if (!slug) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El slug no es válido."));
  }

  const proyecto = await prisma.proyectos.findFirst({
    where: { slug, visibilidad: "publico" },
    select: {
      ...camposPublicos,
      comentarios: {
        where: { estado_verificacion: "verificado" },
        select: {
          id: true,
          autor_nombre: true,
          contenido: true,
          fecha_creacion: true,
        },
        orderBy: { fecha_creacion: "asc" },
      },
    },
  });

  if (!proyecto) {
    return res.status(404).json(RES.err("NOT_FOUND", "Proyecto no encontrado."));
  }

  const resumen = await prisma.calificaciones.aggregate({
    where: { proyectosId: proyecto.id },
    _avg: { puntaje: true },
    _count: { _all: true },
  });

  const { comentarios, ...datos } = proyecto;

  return res.status(200).json(
    RES.ok(
      {
        ...datos,
        promedio: resumen._avg.puntaje,
        total_calificaciones: resumen._count._all,
        comentarios,
      },
      "Proyecto obtenido.",
    ),
  );
};
