import { Router } from "express";
import { z } from "zod";
import * as c from "../controllers/admin.controller.js";
import validate from "../middlewares/validate.js";
import verifyToken from "../middlewares/verifyToken.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();
router.use(verifyToken, verifyRole("admin"));
router.get("/users", c.listUsers);
router.patch(
  "/users/:id/role",
  validate(z.object({ role: z.enum(["student", "mentor", "admin"]) })),
  c.updateUser,
);
router.patch(
  "/users/:id/block",
  validate(z.object({ isBlocked: z.boolean() })),
  c.updateUser,
);
router.get("/payments", c.listPayments);
export default router;
