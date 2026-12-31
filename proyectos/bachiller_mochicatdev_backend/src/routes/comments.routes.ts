import { Router } from "express";
import { verificarComentario } from "../controllers/comentarios.controller.js";

const router = Router();

router.post("/verify", verificarComentario);

export default router;
