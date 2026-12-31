import { Router } from "express";
import { crearComentario } from "../controllers/comentarios.controller.js";
import {
  listarProyectos,
  obtenerProyecto,
} from "../controllers/proyectos.controller.js";

const router = Router();

router.get("/", listarProyectos);
router.get("/:slug", obtenerProyecto);
router.post("/:slug/comments", crearComentario);

export default router;
