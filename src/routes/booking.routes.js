import { Router } from "express";
import * as c from "../controllers/booking.controller.js";
import validate from "../middlewares/validate.js";
import verifyToken from "../middlewares/verifyToken.js";
import verifyRole from "../middlewares/verifyRole.js";
import {
  bookingSchema,
  statusSchema,
  prescriptionSchema,
  editBookingSchema,
} from "../validators/booking.schema.js";
const router = Router();
router.use(verifyToken);
router.post(
  "/",
  verifyRole("student"),
  validate(bookingSchema),
  c.createBooking,
);
router.get("/mine", verifyRole("student", "mentor"), c.myBookings);
router.patch(
  "/:id/status",
  verifyRole("mentor"),
  validate(statusSchema),
  c.setStatus,
);
router.patch("/:id/cancel", verifyRole("student"), c.cancelBooking);
router.patch(
  "/:id/prescription",
  verifyRole("mentor"),
  validate(prescriptionSchema),
  c.addPrescription,
);
router.patch(
  "/:id",
  verifyRole("student"),
  validate(editBookingSchema),
  c.editBooking,
);
router.delete("/:id", verifyRole("student"), c.deleteBooking);
export default router;
