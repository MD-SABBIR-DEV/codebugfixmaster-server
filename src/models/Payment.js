import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const paymentSchema = new mongoose.Schema(
  {
    booking: { type: ObjectId, ref: "Booking", required: true },
    student: { type: ObjectId, ref: "User", required: true },
    tranId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["initiated", "success", "failed"],
      default: "initiated",
    },
    valId: String,
  },
  { timestamps: true },
);

export default mongoose.model("Payment", paymentSchema);
