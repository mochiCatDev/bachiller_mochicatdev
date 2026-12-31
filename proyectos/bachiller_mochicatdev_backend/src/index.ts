import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import authRoutes from "./routes/auth.routes.js";
import session from "express-session";
import projectsRoutes from "./routes/projects.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import commentsRoutes from "./routes/comments.routes.js";
import { RES } from "./utilidades.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

const origenes = (process.env.CORS_ORIGINS ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: origenes.length > 0 ? origenes : true,
    credentials: true,
  }),
);
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  }),
);
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/comments", commentsRoutes);

app.get("/", (req, res) => {
  res.json({ ok: true, mensaje: "Servidor activo." });
});

// ── Errores ──

app.use((req: Request, res: Response) => {
  return res.status(404).json(RES.err("NOT_FOUND", "Ruta no encontrada."));
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  if (res.headersSent) {
    return;
  }
  return res.status(500).json(RES.err("INTERNAL_ERROR", "Error en el sistema."));
});

app.listen(PORT, () => {
  console.log(`(⌐■_■) Escuchando servidor activo en el puerto: ${PORT}`);
});
