
import { Router } from "express";

import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  verifyEmail,
  resendVerificationOTP,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";

const router = Router();

// Registration and login
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

// Email verification
router.post("/verify-email", verifyEmail);
router.post("/resend-otp", resendVerificationOTP);

// Forgot password
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOTP);
router.post("/reset-password", resetPassword);

// Profile
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);

export default router;
