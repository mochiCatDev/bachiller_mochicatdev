import { randomBytes, timingSafeEqual } from "node:crypto";
import { type NextFunction, type Request, type Response } from "express";
import { RES } from "../utilidades.js";

export const generarCsrfToken = (): string => randomBytes(32).toString("hex");

export const csrfProtect = (req: Request, res: Response, next: NextFunction) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }
  const esperado = req.session?.csrfToken;
  const recibido = req.header("x-csrf-token");
  if (!esperado || !recibido) {
    return res.status(403).json(RES.err("FORBIDDEN", "Token CSRF inválido."));
  }
  const a = Buffer.from(esperado);
  const b = Buffer.from(recibido);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return res.status(403).json(RES.err("FORBIDDEN", "Token CSRF inválido."));
  }
  return next();
};
