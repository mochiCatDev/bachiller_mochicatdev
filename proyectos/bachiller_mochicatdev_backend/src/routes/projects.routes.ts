import { Router } from "express";
import { calificarProyecto } from "../controllers/calificaciones.controller.js";
import { crearComentario } from "../controllers/comentarios.controller.js";
import {
  listarProyectos,
  obtenerProyecto,
} from "../controllers/proyectos.controller.js";

const router = Router();

router.get("/", listarProyectos);
router.get("/:slug", obtenerProyecto);
router.post("/:slug/comments", crearComentario);
router.post("/:slug/rating", calificarProyecto);

export default router;
