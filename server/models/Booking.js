
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Service",
    required: true
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  bookingDate: {
    type: Date,
    required: true
  },
  
  bookingTime: {
  type: String,
  required: true
},
  address: {
    type: String,
    required: true,
    trim: true
  },
  notes: {
    type: String,
    default: "",
    maxlength: 1000
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: [
      "pending",
      "accepted",
      "in_progress",
      "completed",
      "cancelled"
    ],
    default: "pending"
  },
  paymentStatus: {
    type: String,
    enum: ["unpaid", "paid", "refunded"],
    default: "unpaid"
  }
}, { timestamps: true });

bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ provider: 1, status: 1 });

export default mongoose.model("Booking", bookingSchema);
