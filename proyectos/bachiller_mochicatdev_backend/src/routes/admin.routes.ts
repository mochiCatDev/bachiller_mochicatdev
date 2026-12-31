import { Router } from "express";
import {
  eliminarAdminComentario,
  listarAdminComentarios,
} from "../controllers/comentarios.controller.js";
import {
  actualizarProyecto,
  crearProyecto,
  eliminarProyecto,
  listarAdminProyectos,
  sincronizarGithub,
} from "../controllers/proyectos.controller.js";
import { csrfProtect } from "../middlewares/csrf.js";
import { requiereAuth } from "../middlewares/requiere-auth.js";

const router = Router();

router.use(requiereAuth);

router.get("/projects", listarAdminProyectos);
router.post("/projects", csrfProtect, crearProyecto);
router.patch("/projects/:id", csrfProtect, actualizarProyecto);
router.delete("/projects/:id", csrfProtect, eliminarProyecto);
router.post("/projects/:id/sync-github", csrfProtect, sincronizarGithub);
router.get("/comments", listarAdminComentarios);
router.delete("/comments/:id", csrfProtect, eliminarAdminComentario);

export default router;
