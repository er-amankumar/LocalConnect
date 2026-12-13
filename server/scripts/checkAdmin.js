
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

async function checkAdmin() {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    const user = await User.findOne({ email }).select("+password");

    console.log("Admin exists:", !!user);
    console.log("Admin role:", user?.role);
    console.log("Admin active:", user?.isActive);
    
    if (user) {
      console.log(
        "Password matches:",
        await user.comparePassword(password)
      );
    }
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkAdmin();
