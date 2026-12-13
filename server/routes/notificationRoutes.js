
import express from "express";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

// All routes require login
router.use(protect);

// Get all notifications
router.get("/", getMyNotifications);

// Get unread count
router.get("/unread-count", getUnreadNotificationCount);

// Mark all as read
router.patch("/read-all", markAllNotificationsRead);

// Mark one as read
router.patch("/:id/read", markNotificationRead);

// Delete one notification
router.delete("/:id", deleteNotification);

export default router;
