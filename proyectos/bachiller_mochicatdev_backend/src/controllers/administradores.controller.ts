import { type Request, type Response } from "express";
import prisma from "../database/prisma.js";
import { RES } from "../utilidades.js";
import argon2 from "argon2";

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
      : false;

    if (!admin || !passwordCorrect) {
      return res
        .status(401)
        .json(RES.err("UNAUTHORIZED", "Credenciales incorrectas."));
    }

    return res.status(200).json(
      RES.ok(
        {
          id: admin.id,
          usuario: admin.usuario,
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
