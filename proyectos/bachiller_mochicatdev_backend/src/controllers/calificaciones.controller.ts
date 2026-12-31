import { createHash } from "node:crypto";
import { type Request, type Response } from "express";
import prisma from "../database/prisma.js";
import { RES, leerEntero, leerTexto } from "../utilidades.js";

export const calificarProyecto = async (req: Request, res: Response) => {
  const slug = leerTexto(req.params.slug);
  if (!slug) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El slug no es válido."));
  }

  const proyecto = await prisma.proyectos.findFirst({
    where: { slug, visibilidad: "publico" },
    select: { id: true },
  });
  if (!proyecto) {
    return res.status(404).json(RES.err("NOT_FOUND", "Proyecto no encontrado."));
  }

  const body = req.body ?? {};
  const puntaje =
    typeof body.puntaje === "number"
      ? Number.isInteger(body.puntaje)
        ? body.puntaje
        : null
      : leerEntero(body.puntaje);
  const correoOhuella = leerTexto(body.correo_o_huella);

  if (puntaje === null || puntaje < 1 || puntaje > 5 || !correoOhuella || correoOhuella.length > 200) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Puntaje o huella inválidos."));
  }

  const huellaHash = createHash("sha256").update(correoOhuella).digest("hex");

  const existente = await prisma.calificaciones.findFirst({
    where: { proyectosId: proyecto.id, huella_hash: huellaHash },
    select: { id: true },
  });

  const guardada = await prisma.calificaciones.upsert({
    where: {
      proyectosId_huella_hash: {
        proyectosId: proyecto.id,
        huella_hash: huellaHash,
      },
    },
    update: { puntaje },
    create: {
      proyectosId: proyecto.id,
      puntaje,
      huella_hash: huellaHash,
    },
    select: { puntaje: true },
  });

  const resumen = await prisma.calificaciones.aggregate({
    where: { proyectosId: proyecto.id },
    _avg: { puntaje: true },
    _count: { _all: true },
  });

  return res.status(existente ? 200 : 201).json(
    RES.ok(
      {
        puntaje: guardada.puntaje,
        promedio: resumen._avg.puntaje,
        total_calificaciones: resumen._count._all,
      },
      existente ? "Calificación actualizada." : "Calificación creada.",
    ),
  );
};
