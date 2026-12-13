
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import { createNotification } from "../utils/createNotification.js";

// Get bookings assigned to this provider
export async function getProviderBookings(req, res, next) {
  try {
    const bookings = await Booking.find({
      provider: req.user._id,
    })
      .populate("customer", "name email phone")
      .populate("service", "name category price image")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
}


// Update booking status
export async function updateBookingStatus(req, res, next) {
  try {
    const { status } = req.body;

    const allowedTransitions = {
      pending: ["accepted", "cancelled"],
      accepted: ["in_progress", "cancelled"],
      in_progress: ["completed", "cancelled"],
      completed: [],
      cancelled: [],
    };

    if (
      !["accepted", "in_progress", "completed", "cancelled"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status.",
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      provider: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (!allowedTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from ${booking.status} to ${status}.`,
      });
    }

    booking.status = status;
    await booking.save();

    // Notification details according to booking status
    const notificationMessages = {
      accepted: {
        title: "Booking Accepted",
        message: "Your service booking has been accepted by the provider.",
      },

      in_progress: {
        title: "Service Started",
        message: "Your service provider has started working on your booking.",
      },

      completed: {
        title: "Service Completed",
        message: "Your service booking has been marked as completed.",
      },

      cancelled: {
        title: "Booking Cancelled",
        message: "Your service provider has cancelled your booking.",
      },
    };

    const notification = notificationMessages[status];

    // Notify customer
    if (notification && booking.customer) {
      await createNotification({
        recipient: booking.customer,
        title: notification.title,
        message: notification.message,
        type: "booking",
        relatedBooking: booking._id,
      });
    }

    return res.json({
      success: true,
      message: "Booking status updated successfully.",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}


// Get services added by the logged-in provider
export async function getMyServices(req, res, next) {
  try {
    const services = await Service.find({
      provider: req.user._id,
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
}


// Add a new service
export async function createProviderService(req, res, next) {
  try {
    const { name, description, category, price, image } = req.body;

    if (
      !name?.trim() ||
      !description?.trim() ||
      !category ||
      price === undefined ||
      price === null ||
      price === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, description, category and price.",
      });
    }

    const allowedCategories = [
      "Cleaning",
      "Plumbing",
      "Electrical",
      "Painting",
      "Appliance Repair",
      "Carpentry",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service category.",
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid price.",
      });
    }

    const baseSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);

    const slug = `${baseSlug || "service"}-${req.user._id}-${Date.now()}`;

    const service = await Service.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      category,
      price: numericPrice,
      image: image?.trim() || "",
      provider: req.user._id,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Service added successfully.",
      data: service,
    });
  } catch (error) {
    next(error);
  }
}
