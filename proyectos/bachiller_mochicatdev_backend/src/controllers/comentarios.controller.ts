import { createHash, randomBytes } from "node:crypto";
import { type Request, type Response } from "express";
import prisma from "../database/prisma.js";
import { enviarCorreoVerificacion } from "../services/mailer.js";
import { RES, leerTexto, parseId } from "../utilidades.js";

const CORREO_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXPIRACION_MS = 24 * 60 * 60 * 1000;

const sha256Hex = (valor: string): string =>
  createHash("sha256").update(valor).digest("hex");

// ── Públicos ──

export const crearComentario = async (req: Request, res: Response) => {
  const slug = leerTexto(req.params.slug);
  if (!slug) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El slug no es válido."));
  }

  const proyecto = await prisma.proyectos.findFirst({
    where: { slug, visibilidad: "publico" },
    select: { id: true, nombre: true },
  });
  if (!proyecto) {
    return res.status(404).json(RES.err("NOT_FOUND", "Proyecto no encontrado."));
  }

  const body = req.body ?? {};
  const correo = leerTexto(body.correo)?.toLowerCase() ?? null;
  const contenido = leerTexto(body.contenido);

  if (!correo || !CORREO_RE.test(correo) || !contenido || contenido.length > 1000) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Correo o contenido inválidos."));
  }

  let autorNombre: string | null = null;
  if (body.autor_nombre !== undefined && body.autor_nombre !== null) {
    if (typeof body.autor_nombre !== "string") {
      return res.status(400).json(RES.err("BAD_REQUEST", "autor_nombre inválido."));
    }
    autorNombre = body.autor_nombre.trim() || null;
    if (autorNombre !== null && autorNombre.length > 80) {
      return res.status(400).json(RES.err("BAD_REQUEST", "autor_nombre inválido."));
    }
  }

  const tokenRaw = randomBytes(32).toString("hex");
  const comentario = await prisma.comentarios.create({
    data: {
      proyectosId: proyecto.id,
      autor_nombre: autorNombre,
      correo,
      contenido,
      token_verificacion_hash: sha256Hex(tokenRaw),
      fecha_expiracion_token: new Date(Date.now() + EXPIRACION_MS),
    },
    select: { id: true, estado_verificacion: true },
  });

  const frontendUrl = (process.env.FRONTEND_URL ?? "http://localhost:5173").replace(/\/$/, "");
  const enlace = `${frontendUrl}/comments/verify?token=${tokenRaw}`;

  try {
    await enviarCorreoVerificacion({
      correo,
      enlace,
      proyecto: proyecto.nombre,
    });
  } catch (error) {
    console.error("Error al enviar correo de verificación:", error);
    await prisma.comentarios.delete({ where: { id: comentario.id } });
    return res
      .status(503)
      .json(RES.err("SERVICE_UNAVAILABLE", "No se pudo enviar el correo de verificación."));
  }

  return res
    .status(201)
    .json(
      RES.ok(
        comentario,
        "Comentario recibido. Revisa tu correo para verificarlo.",
      ),
    );
};

export const verificarComentario = async (req: Request, res: Response) => {
  const token = req.body?.token;
  if (typeof token !== "string" || !token.trim()) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Token inválido o expirado."));
  }

  const comentario = await prisma.comentarios.findFirst({
    where: { token_verificacion_hash: sha256Hex(token.trim()) },
    select: { id: true, fecha_expiracion_token: true },
  });

  if (
    !comentario ||
    !comentario.fecha_expiracion_token ||
    comentario.fecha_expiracion_token.getTime() < Date.now()
  ) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Token inválido o expirado."));
  }

  const actualizado = await prisma.comentarios.update({
    where: { id: comentario.id },
    data: {
      estado_verificacion: "verificado",
      token_verificacion_hash: null,
      fecha_expiracion_token: null,
    },
    select: { id: true, estado_verificacion: true },
  });

  return res.status(200).json(RES.ok(actualizado, "Correo verificado."));
};

// ── Administración ──

export const listarAdminComentarios = async (req: Request, res: Response) => {
  const comentarios = await prisma.comentarios.findMany({
    select: {
      id: true,
      proyectosId: true,
      autor_nombre: true,
      correo: true,
      estado_verificacion: true,
      contenido: true,
      fecha_creacion: true,
      fecha_actualizacion: true,
    },
    orderBy: { fecha_creacion: "desc" },
  });
  return res.status(200).json(RES.ok(comentarios, "Comentarios obtenidos."));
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
