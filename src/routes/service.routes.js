import { Router } from "express";
import * as c from "../controllers/service.controller.js";
import validate from "../middlewares/validate.js";
import verifyToken from "../middlewares/verifyToken.js";
import verifyRole from "../middlewares/verifyRole.js";
import {
  serviceSchema,
  updateServiceSchema,
} from "../validators/service.schema.js";

const router = Router();
const owner = [verifyToken, verifyRole("mentor", "admin")];

router.get("/", c.listServices);
router.get("/mine", verifyToken, verifyRole("mentor"), c.myServices);
router.get("/:id", c.getService);
router.post(
  "/",
  verifyToken,
  verifyRole("mentor"),
  validate(serviceSchema),
  c.createService,
);
router.patch("/:id", owner, validate(updateServiceSchema), c.updateService);
router.delete("/:id", owner, c.deleteService);
export default router;
