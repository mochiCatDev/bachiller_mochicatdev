import { type Request, type Response } from "express";
import prisma from "../database/prisma.js";
import { RES } from "../utilidades.js";
import argon2 from "argon2";
import { generarCsrfToken } from "../middlewares/csrf.js";

const HASH_DUMMY =
  "$argon2id$v=19$m=65536,t=3,p=4$ajnegjQgQBKTKNoPeXohFQ$DPg6Ks3lJhPAB/+CanNbhsI3NDAlLg7filgECeeJQqI";

export const login = async (req: Request, res: Response) => {
  const { usuario, password } = req.body ?? {};

  if (typeof usuario !== "string" || typeof password !== "string") {
    return res
      .status(400)
      .json(
        RES.err("BAD_REQUEST", "Debes enviar usuario y contraseña válidos."),
      );
  }

  const cleanUsuario = usuario.trim();
  if (!cleanUsuario || !password) {
    return res
      .status(400)
      .json(RES.err("BAD_REQUEST", "Falta ingresar usuario o contraseña."));
  }

  try {
    const admin = await prisma.administradores.findFirst({
      where: { usuario: cleanUsuario },
      select: {
        id: true,
        usuario: true,
        password_hash: true,
      },
    });

    const passwordCorrect = admin
      ? await argon2.verify(admin.password_hash, password)
      : await argon2.verify(HASH_DUMMY, password);

    if (!admin || !passwordCorrect) {
      return res
        .status(401)
        .json(RES.err("UNAUTHORIZED", "Credenciales incorrectas."));
    }

    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((error) => (error ? reject(error) : resolve()));
    });
    req.session.adminId = admin.id;
    const csrfToken = generarCsrfToken();
    req.session.csrfToken = csrfToken;

    await prisma.administradores.update({
      where: { id: admin.id },
      data: { ultimo_acceso: new Date() },
    });

    return res.status(200).json(
      RES.ok(
        {
          id: admin.id,
          usuario: admin.usuario,
          csrfToken,
        },
        "Inicio de sesión exitoso.",
      ),
    );
  } catch (error) {
    console.error("Error en login:", error);
    return res
      .status(500)
      .json(RES.err("INTERNAL_ERROR", "Error en el sistema."));
  }
};

// ── Sesión ──

export const csrf = (req: Request, res: Response) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = generarCsrfToken();
  }
  return res
    .status(200)
    .json(RES.ok({ csrfToken: req.session.csrfToken }, "Token CSRF."));
};

export const logout = async (req: Request, res: Response) => {
  await new Promise<void>((resolve, reject) => {
    req.session.destroy((error) => (error ? reject(error) : resolve()));
  });
  res.clearCookie("connect.sid");
  return res.status(204).end();
};

export const me = async (req: Request, res: Response) => {
  const adminId = req.session.adminId;
  if (!adminId) {
    return res.status(401).json(RES.err("UNAUTHORIZED", "Debes iniciar sesión."));
  }
  const admin = await prisma.administradores.findUnique({
    where: { id: adminId },
    select: {
      id: true,
      usuario: true,
      correo: true,
      ultimo_acceso: true,
    },
  });
  if (!admin) {
    return res.status(401).json(RES.err("UNAUTHORIZED", "Debes iniciar sesión."));
  }
  return res.status(200).json(RES.ok(admin, "Sesión activa."));
};
