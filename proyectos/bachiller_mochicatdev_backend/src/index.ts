import express from "express";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ ok: true, mensaje: "Servidor activo." });
});

app.listen(PORT, () => {
  console.log(`(⌐■_■) Escuchando servidor activo en el puerto: ${PORT}`);
});
