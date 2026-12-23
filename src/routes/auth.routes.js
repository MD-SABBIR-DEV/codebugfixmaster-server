import { Router } from "express";
import validate from "../middlewares/validate.js";
import {
  register,
  login,
  googleLogin,
  me,
  logout,
} from "../controllers/auth.controller.js";
import verifyToken from "../middlewares/verifyToken.js";
import { registerSchema, loginSchema } from "../validators/auth.schema.js";

const router = Router();
router.post("/register", validate(registerSchema), register);
router.post("/google", googleLogin);
router.post("/login", validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", verifyToken, me);
export default router;
