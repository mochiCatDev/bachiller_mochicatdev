import { type Request, type Response } from "express";
import prisma from "../database/prisma.js";
import { RES, leerTexto, parseId } from "../utilidades.js";

const USERNAME_RE = /^[\p{L}\p{N}_.-]+$/u;

// ── Públicos ──

export const crearComentario = async (req: Request, res: Response) => {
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
  const autorNombre = leerTexto(body.autor_nombre ?? body.username ?? body.usuario);
  const contenido = leerTexto(body.contenido);

  if (
    !autorNombre ||
    autorNombre.length < 2 ||
    autorNombre.length > 30 ||
    !USERNAME_RE.test(autorNombre) ||
    !contenido ||
    contenido.length > 1000
  ) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Usuario o contenido inválidos."));
  }

  const reservado = await prisma.administradores.findFirst({
    where: { usuario: { equals: autorNombre, mode: "insensitive" } },
    select: { id: true },
  });
  if (reservado) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Ese nombre de usuario está reservado."));
  }

  const comentario = await prisma.comentarios.create({
    data: {
      proyectosId: proyecto.id,
      autor_nombre: autorNombre,
      contenido,
    },
    select: { id: true, autor_nombre: true, estado_verificacion: true },
  });

  return res
    .status(201)
    .json(
      RES.ok(
        comentario,
        "Comentario recibido. Quedará visible cuando un administrador lo apruebe.",
      ),
    );
};

// ── Administración ──

const camposAdmin = {
  id: true,
  proyectosId: true,
  autor_nombre: true,
  estado_verificacion: true,
  contenido: true,
  fecha_creacion: true,
  fecha_actualizacion: true,
} as const;

export const listarAdminComentarios = async (req: Request, res: Response) => {
  const comentarios = await prisma.comentarios.findMany({
    select: camposAdmin,
    orderBy: { fecha_creacion: "desc" },
  });
  return res.status(200).json(RES.ok(comentarios, "Comentarios obtenidos."));
};

export const aprobarAdminComentario = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El ID no es válido."));
  }

  const existente = await prisma.comentarios.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existente) {
    return res.status(404).json(RES.err("NOT_FOUND", "Comentario no encontrado."));
  }

  const actualizado = await prisma.comentarios.update({
    where: { id },
    data: { estado_verificacion: "verificado" },
    select: camposAdmin,
  });

  return res.status(200).json(RES.ok(actualizado, "Comentario aprobado."));
};

export const eliminarAdminComentario = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El ID no es válido."));
  }
  const borrado = await prisma.comentarios.deleteMany({ where: { id } });
  if (borrado.count === 0) {
    return res.status(404).json(RES.err("NOT_FOUND", "Comentario no encontrado."));
  }
  return res.status(204).end();
};
