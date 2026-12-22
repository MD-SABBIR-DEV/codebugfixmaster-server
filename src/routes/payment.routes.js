import { Router } from "express";
import * as c from "../controllers/payment.controller.js";
import verifyToken from "../middlewares/verifyToken.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();
router.post(
  "/init/:bookingId",
  verifyToken,
  verifyRole("student"),
  c.initPayment,
);
router.get("/mine", verifyToken, verifyRole("student"), c.myPayments);
router.post("/success", c.paymentSuccess); // SSLCommerz ডাকে, তাই token নেই
router.post("/fail", c.paymentFail);
export default router;
