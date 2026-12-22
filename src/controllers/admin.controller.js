import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";

export const listUsers = async (req, res) =>
  res.json(await User.find().sort("-createdAt"));

export async function updateUser(req, res) {
  if (req.user._id.equals(req.params.id))
    return res.status(400).json({ message: "You cannot change yourself" });
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
  });
  if (!user) return res.status(404).json({ message: "Not found" });
  res.json(user);
}

export const listPayments = async (req, res) =>
  res.json(
    await Payment.find().populate("student", "name email").sort("-createdAt"),
  );

const countBy = (Model, field, match = {}) =>
  Model.aggregate([
    { $match: match },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);

export async function getStats(req, res) {
  const { role, _id } = req.user;
  const match = role === "admin" ? {} : { [role]: _id };
  const data = { bookings: await countBy(Booking, "status", match) };

  if (role === "student")
    data.mistakes = await countBy(Booking, "prescription.mistakeType", {
      ...match,
      status: "completed",
    });
  if (role === "admin") {
    data.users = await countBy(User, "role");
    const [sum] = await Payment.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    data.revenue = sum?.total || 0;
  }
  res.json(data);
}
