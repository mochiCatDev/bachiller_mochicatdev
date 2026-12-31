import express from "express";
import authRoutes from "./routes/auth.routes.js";
import session from "express-session";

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

app.get("/", (req, res) => {
  res.json({ ok: true, mensaje: "Servidor activo." });
});

app.listen(PORT, () => {
  console.log(`(⌐■_■) Escuchando servidor activo en el puerto: ${PORT}`);
});
