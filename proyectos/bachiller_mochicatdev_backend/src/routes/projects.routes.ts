import { Router } from "express";
import {
  listarProyectos,
  obtenerProyecto,
} from "../controllers/proyectos.controller.js";

const router = Router();

router.get("/", listarProyectos);
router.get("/:slug", obtenerProyecto);

export default router;
