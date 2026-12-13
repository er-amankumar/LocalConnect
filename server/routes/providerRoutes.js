

import { Router } from "express";
import {
  getProviderBookings,
  updateBookingStatus,
  getMyServices,
  createProviderService,
} from "../controllers/providerController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

// Only logged-in providers can access these routes
router.use(protect, authorize("provider"));

// Provider bookings
router.get("/bookings", getProviderBookings);
router.patch("/bookings/:id/status", updateBookingStatus);

// Provider services
router.get("/services", getMyServices);
router.post("/services", createProviderService);

export default router;
