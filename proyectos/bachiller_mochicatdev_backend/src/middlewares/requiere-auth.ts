import { type NextFunction, type Request, type Response } from "express";
import { RES } from "../utilidades.js";

export const requiereAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session?.adminId) {
    return res.status(401).json(RES.err("UNAUTHORIZED", "Debes iniciar sesión."));
  }
  return next();
};
