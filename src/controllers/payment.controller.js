import crypto from "node:crypto";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";

const BASE = "https://sandbox.sslcommerz.com";

export async function initPayment(req, res) {
  const booking = await Booking.findOne({
    _id: req.params.bookingId,
    student: req.user._id,
    status: "pending",
  });
  if (!booking) return res.status(409).json({ message: "Nothing to pay" });

  const tranId = "CBF" + crypto.randomBytes(8).toString("hex");
  await Payment.create({
    booking: booking._id,
    student: req.user._id,
    tranId,
    amount: booking.price,
  });

  const callback = `${process.env.SERVER_URL}/api/payments`;
  const body = new URLSearchParams({
    store_id: process.env.STORE_ID,
    store_passwd: process.env.STORE_PASSWORD,
    total_amount: booking.price,
    currency: "BDT",
    tran_id: tranId,
    success_url: `${callback}/success`,
    fail_url: `${callback}/fail`,
    cancel_url: `${callback}/fail`,
    cus_name: req.user.name,
    cus_email: req.user.email,
    cus_add1: "Dhaka",
    cus_city: "Dhaka",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",
    shipping_method: "NO",
    product_name: "Mentor session",
    product_category: "Education",
    product_profile: "non-physical-goods",
  });
  const data = await (
    await fetch(`${BASE}/gwprocess/v4/api.php`, { method: "POST", body })
  ).json();
  if (!data.GatewayPageURL)
    return res.status(502).json({ message: "Gateway error" });
  res.json({ url: data.GatewayPageURL });
}

export async function paymentSuccess(req, res) {
  const { tran_id, val_id } = req.body;
  const fail = () =>
    res.redirect(303, `${process.env.CLIENT_URL}/payment/fail`);
  const payment = await Payment.findOne({ tranId: String(tran_id) });
  if (!payment || !val_id) return fail();

  const query = new URLSearchParams({
    val_id,
    store_id: process.env.STORE_ID,
    store_passwd: process.env.STORE_PASSWORD,
    format: "json",
  });
  const data = await (
    await fetch(`${BASE}/validator/api/validationserverAPI.php?${query}`)
  ).json();
  const valid =
    ["VALID", "VALIDATED"].includes(data.status) &&
    data.tran_id === payment.tranId &&
    Number(data.amount) === payment.amount;
  if (!valid) return fail();

  payment.status = "success";
  payment.valId = val_id;
  await payment.save();
  await Booking.updateOne(
    { _id: payment.booking, status: "pending" },
    { status: "paid" },
  );
  const booking = await Booking.findById(payment.booking);
  if (booking?.status === "cancelled") return fail();
  res.redirect(303, `${process.env.CLIENT_URL}/payment/success`);
}


export async function paymentFail(req, res) {
  await Payment.updateOne(
    { tranId: String(req.body.tran_id), status: "initiated" },
    { status: "failed" },
  );
  res.redirect(303, `${process.env.CLIENT_URL}/payment/fail`);
}

export async function myPayments(req, res) {
  res.json(await Payment.find({ student: req.user._id }).sort("-createdAt"));
}
