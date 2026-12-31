import { Router } from "express";
import {
  csrf,
  login,
  logout,
  me,
} from "../controllers/administradores.controller.js";
import { csrfProtect } from "../middlewares/csrf.js";
import { limiteLogin } from "../middlewares/limitadores.js";
import { requiereAuth } from "../middlewares/requiere-auth.js";

const router = Router();

router.post("/login", limiteLogin, login);
router.get("/csrf", requiereAuth, csrf);
router.get("/me", requiereAuth, me);
router.post("/logout", requiereAuth, csrfProtect, logout);

export default router;
