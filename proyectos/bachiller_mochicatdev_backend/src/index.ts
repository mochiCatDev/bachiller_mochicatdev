import express from "express";
import authRoutes from "./routes/auth.routes.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({ ok: true, mensaje: "Servidor activo." });
});

app.listen(PORT, () => {
  console.log(`(⌐■_■) Escuchando servidor activo en el puerto: ${PORT}`);
});
