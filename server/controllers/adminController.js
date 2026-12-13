
import User from "../models/User.js";
import Service from "../models/Service.js";
import Booking from "../models/Booking.js";

// Helper: search text safely
const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// 1. ADMIN DASHBOARD STATISTICS
export async function getAdminStats(req, res, next) {
  try {
    const [
      totalCustomers,
      totalProviders,
      totalServices,
      totalBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      revenueResult,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "provider" }),
      Service.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "completed" }),
      Booking.countDocuments({ status: "cancelled" }),
      Booking.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalCustomers,
        totalProviders,
        totalServices,
        totalBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue: revenueResult[0]?.total || 0,
      },
    });
  } catch (error) {
    next(error);
  }
}

// 2. GET ALL CUSTOMERS
export async function getAllCustomers(req, res, next) {
  try {
    const search = escapeRegex(req.query.search || "");

    const filter = { role: "customer" };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const customers = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    next(error);
  }
}

// 3. GET ALL PROVIDERS
export async function getAllProviders(req, res, next) {
  try {
    const search = escapeRegex(req.query.search || "");

    const filter = { role: "provider" };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const providers = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: providers.length,
      data: providers,
    });
  } catch (error) {
    next(error);
  }
}

// 4. ACTIVATE / DEACTIVATE CUSTOMER OR PROVIDER
export async function updateUserStatus(req, res, next) {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: { $in: ["customer", "provider"] },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer or provider not found",
      });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "deactivated"} successfully`,
      data: {
        id: user._id,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
}

// 5. GET ALL SERVICES
export async function getAllServices(req, res, next) {
  try {
    const search = escapeRegex(req.query.search || "");

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const services = await Service.find(filter)
      .populate("provider", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    next(error);
  }
}

// 6. CREATE SERVICE
export async function createAdminService(req, res, next) {
  try {
    const { name, description, category, price, image } = req.body;

    if (!name || !description || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, description, category and price are required",
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid service price",
      });
    }

    const slug =
      `${name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

    const service = await Service.create({
      name,
      slug,
      description,
      category,
      price: numericPrice,
      image: image || "",
      isActive: true,
      provider: null,
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    next(error);
  }
}

// 7. UPDATE SERVICE
export async function updateAdminService(req, res, next) {
  try {
    const allowedFields = [
      "name",
      "description",
      "category",
      "price",
      "image",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid price",
        });
      }
    }

    if (updates.name !== undefined) {
      updates.slug =
        `${updates.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
    }

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: service,
    });
  } catch (error) {
    next(error);
  }
}

// 8. DELETE SERVICE
export async function deleteAdminService(req, res, next) {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    const existingBooking = await Booking.exists({
      service: service._id,
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: "This service has bookings. Deactivate it instead of deleting.",
      });
    }

    await service.deleteOne();

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

// 9. GET ALL BOOKINGS
export async function getAllBookings(req, res, next) {
  try {
    const filter = {};

    const allowedStatuses = [
      "pending",
      "accepted",
      "in_progress",
      "completed",
      "cancelled",
    ];

    if (req.query.status) {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status",
        });
      }

      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate("customer", "name email phone")
      .populate("provider", "name email phone")
      .populate("service", "name category price image")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
}

// 10. UPDATE BOOKING STATUS
export async function updateBookingStatusByAdmin(req, res, next) {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "accepted",
      "in_progress",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

// 11. REPORTS AND ANALYTICS
export async function getAdminReports(req, res, next) {
  try {
    const [
      bookingsByStatus,
      monthlyBookings,
      monthlyRevenue,
      topServices,
    ] = await Promise.all([
      Booking.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Booking.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),

      Booking.aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$totalAmount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),

      Booking.aggregate([
        {
          $group: {
            _id: "$service",
            bookingCount: { $sum: 1 },
          },
        },
        { $sort: { bookingCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "services",
            localField: "_id",
            foreignField: "_id",
            as: "service",
          },
        },
        { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            serviceName: "$service.name",
            bookingCount: 1,
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookingsByStatus,
        monthlyBookings,
        monthlyRevenue,
        topServices,
      },
    });
  } catch (error) {
    next(error);
  }
}
