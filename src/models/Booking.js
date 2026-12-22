import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const bookingSchema = new mongoose.Schema(
  {
    student: { type: ObjectId, ref: "User", required: true },
    mentor: { type: ObjectId, ref: "User", required: true },
    service: { type: ObjectId, ref: "Service", required: true },
    date: { type: String, required: true },
    slot: { type: String, required: true },
    problem: { type: String, required: true },
    tried: { type: String, required: true },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "paid", "approved", "completed", "cancelled"],
      default: "pending",
    },
    isActive: { type: Boolean, default: true },
    prescription: {
      mistakeType: String,
      mistake: String,
      cause: String,
      fix: String,
      practice: String,
    },
  },
  { timestamps: true },
);

// এক mentor-এর এক slot-এ একটাই active booking
bookingSchema.index(
  { mentor: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { isActive: true } },
);

export default mongoose.model("Booking", bookingSchema);
