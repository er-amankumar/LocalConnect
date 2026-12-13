
import express from "express";

import {
  getAdminStats,
  getAllCustomers,
  getAllProviders,
  updateUserStatus,
  getAllServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
  getAllBookings,
  updateBookingStatusByAdmin,
  getAdminReports,
} from "../controllers/adminController.js";

import { protect, authorize } from "../middleware/auth.js";

import {
  getAdminReviews,
  removeReview,
  getProviderRatings,
} from "../controllers/reviewController.js";

const router = express.Router();

// All admin routes require login and admin role
router.use(protect, authorize("admin"));

// review
router.get("/reviews", getAdminReviews);

router.get("/reviews/provider-ratings", getProviderRatings);

router.patch("/reviews/:id/remove", removeReview);

// Dashboard
router.get("/stats", getAdminStats);
router.get("/reports", getAdminReports);

// Customers
router.get("/customers", getAllCustomers);

// Providers
router.get("/providers", getAllProviders);

// Activate / deactivate customer or provider
router.patch("/users/:id/status", updateUserStatus);

// Services
router.get("/services", getAllServices);
router.post("/services", createAdminService);
router.patch("/services/:id", updateAdminService);
router.delete("/services/:id", deleteAdminService);

// Bookings
router.get("/bookings", getAllBookings);
router.patch("/bookings/:id/status", updateBookingStatusByAdmin);

export default router;
