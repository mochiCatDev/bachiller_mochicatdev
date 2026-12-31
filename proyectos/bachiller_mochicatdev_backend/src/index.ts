import express from "express";
import authRoutes from "./routes/auth.routes.js";
import session from "express-session";
import projectsRoutes from "./routes/projects.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import commentsRoutes from "./routes/comments.routes.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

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

app.listen(PORT, () => {
  console.log(`(⌐■_■) Escuchando servidor activo en el puerto: ${PORT}`);
});
