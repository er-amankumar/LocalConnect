
import express from "express";

import {
  createReview,
  getPublicServiceRatingSummary,
  getPublicServiceReviews
} from "../controllers/reviewController.js";

import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Public routes - login required nahi hai
router.get("/public/services/summary", getPublicServiceRatingSummary);
router.get("/public/services/:serviceId", getPublicServiceReviews);

// Customer-only route
router.use(protect, authorize("customer"));
router.post("/", createReview);

export default router;
