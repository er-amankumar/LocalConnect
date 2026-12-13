
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Service from "../models/Service.js";

const services = [
  {
    name: "Home Cleaning",
    slug: "home-cleaning",
    description: "Professional home cleaning for a clean and fresh home.",
    category: "Cleaning",
    price: 799,
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952"
  },
  {
    name: "Plumbing Service",
    slug: "plumbing-service",
    description: "Get help with leaking taps, pipes and plumbing repairs.",
    category: "Plumbing",
    price: 499,
    image: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39"
  },
  {
    name: "Electrical Repair",
    slug: "electrical-repair",
    description: "Professional help for common household electrical problems.",
    category: "Electrical",
    price: 599,
    image: "https://images.unsplash.com/photo-1621905251918-48416bd8575a"
  },
  {
    name: "Wall Painting",
    slug: "wall-painting",
    description: "Give your home a fresh look with professional painting.",
    category: "Painting",
    price: 1499,
    image: "https://images.unsplash.com/photo-1562259949-e8e7689d7828"
  },
  {
    name: "Appliance Repair",
    slug: "appliance-repair",
    description: "Repair support for common household appliances.",
    category: "Appliance Repair",
    price: 699,
    image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837"
  },
  {
    name: "Carpentry Service",
    slug: "carpentry-service",
    description: "Furniture assembly and basic woodwork repairs.",
    category: "Carpentry",
    price: 599,
    image: "https://images.unsplash.com/photo-1620626011761-996317b8d101"
  }
];

async function seedServices() {
  try {
    await connectDB();

    for (const service of services) {
      await Service.findOneAndUpdate(
        { slug: service.slug },
        { $set: service },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Demo services added successfully!");
  } catch (error) {
    console.error("Seed error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedServices();
