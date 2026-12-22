import { Router } from "express";
import { register, login, me, logout } from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.js";
import verifyToken from "../middlewares/verifyToken.js";
import { registerSchema, loginSchema } from "../validators/auth.schema.js";

const router = Router();
router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", verifyToken, me);
export default router;
