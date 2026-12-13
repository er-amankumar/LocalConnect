
import { Router } from "express";
import {
  createBooking,
  getMyBookings,
  cancelBooking,
} from "../controllers/bookingController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

// All booking routes require customer login
router.use(protect, authorize("customer"));

// Create booking
router.post("/", createBooking);

// Get bookings of the logged-in customer
router.get("/my", getMyBookings);

// Cancel own booking
router.patch("/:id/cancel", cancelBooking);

export default router;
