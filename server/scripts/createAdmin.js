
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

async function createAdmin() {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } =
      process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PHONE || !ADMIN_PASSWORD) {
      throw new Error("Please configure all ADMIN_* variables in .env");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must be at least 8 characters");
    }

    await connectDB();

    const existingUser = await User.findOne({
      email: ADMIN_EMAIL.toLowerCase(),
    });

    if (existingUser) {
      throw new Error(
        "This email already exists. Use a different email for the first admin."
      );
    }

    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL.toLowerCase(),
      phone: ADMIN_PHONE,
      password: ADMIN_PASSWORD,
      role: "admin",
      isVerified: true,
      isActive: true,
    });

    console.log("Admin account created successfully!");
    console.log("Admin email:", admin.email);
    console.log("Admin role:", admin.role);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
