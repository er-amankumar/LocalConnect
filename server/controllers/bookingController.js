
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import { createNotification } from "../utils/createNotification.js";

// Create Booking
export async function createBooking(req, res, next) {
  try {
    const {
      serviceId,
      bookingDate,
      bookingTime,
      address,
      notes
    } = req.body;

    if (
      !mongoose.isValidObjectId(serviceId) ||
      !bookingDate ||
      !bookingTime ||
      !address?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid service, date and address are required"
      });
    }

    const date = new Date(bookingDate);

    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Booking date must be in the future"
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      service: service._id,
      provider: service.provider || null,
      bookingDate: date,
      bookingTime,
      address: address.trim(),
      notes: notes?.trim() || "",
      totalAmount: service.price
    });

    // Notify Provider about new booking
    if (booking.provider) {
      await createNotification({
        recipient: booking.provider,
        title: "New Booking Received",
        message: `You have received a new booking for ${service.name}.`,
        type: "booking",
        relatedBooking: booking._id
      });
    }

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking
    });

  } catch (error) {
    next(error);
  }
}


// Get Customer Bookings
export async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({
      customer: req.user._id
    })
      .populate("service", "name category price image")
      .populate("provider", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });

  } catch (error) {
    next(error);
  }
}


// Cancel Booking
export async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      customer: req.user._id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (!["pending", "accepted"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: "This booking cannot be cancelled"
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "A refund must be processed before cancellation"
      });
    }

    booking.status = "cancelled";
    await booking.save();

    // Notify Provider about cancellation
    if (booking.provider) {
      await createNotification({
        recipient: booking.provider,
        title: "Booking Cancelled",
        message: "A customer has cancelled their booking.",
        type: "booking",
        relatedBooking: booking._id
      });
    }

    return res.json({
      success: true,
      message: "Booking cancelled",
      booking
    });

  } catch (error) {
    next(error);
  }
}
