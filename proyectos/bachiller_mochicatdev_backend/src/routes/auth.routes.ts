import { Router } from "express";
import { login } from "../controllers/administradores.controller.js";

const router = Router();

router.post("/login", login);

export default router;
