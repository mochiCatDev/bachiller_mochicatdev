import { type NextFunction, type Request, type Response } from "express";
import { RES } from "../utilidades.js";

type OpcionesLimitador = {
  ventanaMs: number;
  limite: number;
  soloFallos?: boolean;
  mensaje: string;
};

// ── Limitadores ──

const hacerLimitador = (opciones: OpcionesLimitador) => {
  const intentos = new Map<string, { cantidad: number; reiniciaEn: number }>();

  const contar = (clave: string) => {
    const ahora = Date.now();
    const registro = intentos.get(clave);
    if (!registro || registro.reiniciaEn <= ahora) {
      intentos.set(clave, { cantidad: 1, reiniciaEn: ahora + opciones.ventanaMs });
    } else {
      registro.cantidad += 1;
    }
    if (intentos.size > 5000) {
      for (const [k, v] of intentos) {
        if (v.reiniciaEn <= ahora) intentos.delete(k);
      }
    }
  };

  return (req: Request, res: Response, next: NextFunction) => {
    const clave = req.ip ?? req.socket.remoteAddress ?? "desconocida";
    const registro = intentos.get(clave);
    if (registro && registro.reiniciaEn > Date.now() && registro.cantidad >= opciones.limite) {
      return res.status(429).json(RES.err("TOO_MANY_REQUESTS", opciones.mensaje));
    }
    if (opciones.soloFallos) {
      res.on("finish", () => {
        if (res.statusCode >= 400) contar(clave);
      });
    } else {
      contar(clave);
    }
    return next();
  };
};

export const limiteLogin = hacerLimitador({
  ventanaMs: 15 * 60 * 1000,
  limite: 5,
  soloFallos: true,
  mensaje: "Demasiados intentos. Inténtalo de nuevo en unos minutos.",
});

export const limiteComentarios = hacerLimitador({
  ventanaMs: 10 * 60 * 1000,
  limite: 5,
  mensaje: "Demasiados comentarios. Inténtalo de nuevo en unos minutos.",
});

export const limiteCalificaciones = hacerLimitador({
  ventanaMs: 10 * 60 * 1000,
  limite: 30,
  mensaje: "Demasiadas calificaciones. Inténtalo de nuevo en unos minutos.",
});
