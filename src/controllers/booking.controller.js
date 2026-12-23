import Booking from "../models/Booking.js";
import Service from "../models/Service.js";

export async function createBooking(req, res) {
  const { serviceId, ...data } = req.body;
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });
  if (data.date <= today)
    return res.status(400).json({ message: "Pick a future date" });
  const service = await Service.findOne({ _id: serviceId, isActive: true });
  if (!service) return res.status(404).json({ message: "Service not found" });
  const booking = await Booking.create({
    ...data,
    service: service._id,
    mentor: service.mentor,
    student: req.user._id,
    price: service.price,
  });
  res.status(201).json(booking);
}

export async function myBookings(req, res) {
  const key = req.user.role === "mentor" ? "mentor" : "student";
  res.json(
    await Booking.find({ [key]: req.user._id })
      .populate("service", "title")
      .populate("student mentor", "name")
      .sort("-createdAt"),
  );
}

async function move(res, filter, update) {
  const booking = await Booking.findOneAndUpdate(filter, update, {
    returnDocument: "after",
  });
  if (!booking) return res.status(409).json({ message: "Action not allowed" });
  res.json(booking);
}

export const setStatus = (req, res) =>
  move(
    res,
    { _id: req.params.id, mentor: req.user._id, status: "paid" },
    { status: req.body.status, isActive: req.body.status !== "cancelled" },
  );

export const cancelBooking = (req, res) =>
  move(
    res,
    { _id: req.params.id, student: req.user._id, status: "pending" },
    { status: "cancelled", isActive: false },
  );

export const addPrescription = (req, res) =>
  move(
    res,
    { _id: req.params.id, mentor: req.user._id, status: "approved" },
    { status: "completed", prescription: req.body },
  );
  export const editBooking = (req, res) =>
  move(res, { _id: req.params.id, student: req.user._id, status: { $in: ["pending", "paid"] } }, req.body);

export async function deleteBooking(req, res) {
  const booking = await Booking.findOneAndDelete({
    _id: req.params.id, student: req.user._id, status: "cancelled",
  });
  if (!booking) return res.status(409).json({ message: "Action not allowed" });
  res.json({ ok: true });
}
