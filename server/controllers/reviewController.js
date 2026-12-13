
import Review from "../models/Review.js";
import Booking from "../models/Booking.js";

// CUSTOMER: Submit a review after completing a booking
export async function createReview(req, res, next) {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Booking ID and rating are required",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (comment && comment.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      customer: req.user._id,
    }).populate("service", "name provider");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "You can review only completed bookings",
      });
    }

    const providerId = booking.provider || booking.service?.provider;

    if (!providerId) {
      return res.status(400).json({
        success: false,
        message: "This booking has no assigned provider",
      });
    }

    const existingReview = await Review.findOne({
      booking: booking._id,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this booking",
      });
    }

    const review = await Review.create({
      customer: req.user._id,
      provider: providerId,
      service: booking.service._id,
      booking: booking._id,
      rating: numericRating,
      comment: comment?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This booking has already been reviewed",
      });
    }

    next(error);
  }
}

// ADMIN: Get all reviews with optional filters
export async function getAdminReviews(req, res, next) {
  try {
    const { search = "", status = "" } = req.query;

    const filter = {};

    if (["visible", "removed"].includes(status)) {
      filter.status = status;
    }

    const reviews = await Review.find(filter)
      .populate("customer", "name email")
      .populate("provider", "name email")
      .populate("service", "name category")
      .populate("booking", "bookingDate bookingTime status")
      .sort({ createdAt: -1 });

    const searchText = search.trim().toLowerCase();

    const filteredReviews = searchText
      ? reviews.filter((review) => {
          const values = [
            review.customer?.name,
            review.provider?.name,
            review.service?.name,
            review.comment,
          ];

          return values.some((value) =>
            value?.toLowerCase().includes(searchText)
          );
        })
      : reviews;

    return res.json({
      success: true,
      count: filteredReviews.length,
      data: filteredReviews,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Remove a review without permanently deleting it
export async function removeReview(req, res, next) {
  try {
    const { reason = "" } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    if (review.status === "removed") {
      return res.status(400).json({
        success: false,
        message: "Review is already removed",
      });
    }

    review.status = "removed";
    review.removedAt = new Date();
    review.removalReason = reason.trim();

    await review.save();

    return res.json({
      success: true,
      message: "Review removed successfully",
      data: review,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Monitor provider ratings
export async function getProviderRatings(req, res, next) {
  try {
    const ratings = await Review.aggregate([
      {
        $match: { status: "visible" },
      },
      {
        $group: {
          _id: "$provider",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
      {
        $sort: { averageRating: -1 },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "provider",
        },
      },
      {
        $unwind: "$provider",
      },
      {
        $project: {
          _id: 1,
          providerName: "$provider.name",
          providerEmail: "$provider.email",
          averageRating: { $round: ["$averageRating", 1] },
          totalReviews: 1,
        },
      },
    ]);

    return res.json({
      success: true,
      count: ratings.length,
      data: ratings,
    });
  } catch (error) {
    next(error);
  }
}


 import mongoose from "mongoose";
// import Review from "../models/Review.js";

// Public: Get ratings summary for all services
export async function getPublicServiceRatingSummary(req, res, next) {
  try {
    const summaries = await Review.aggregate([
      {
        $match: { status: "visible" }
      },
      {
        $group: {
          _id: "$service",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          serviceId: "$_id",
          averageRating: { $round: ["$averageRating", 1] },
          totalReviews: 1
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: summaries
    });
  } catch (error) {
    next(error);
  }
}

// Public: Get all visible reviews for one service
export async function getPublicServiceReviews(req, res, next) {
  console.log("hii")
  try {
    const { serviceId } = req.params;
   console.log("hii")
    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const reviews = await Review.find({
      service: serviceId,
      status: "visible"
    })
      .populate("customer", "name")
      .sort({ createdAt: -1 })
      .lean();

    const totalReviews = reviews.length;

    const averageRating = totalReviews
      ? Number(
          (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            totalReviews
          ).toFixed(1)
        )
      : 0;

    return res.status(200).json({
      success: true,
      averageRating,
      totalReviews,
      data: reviews
    });
  }  catch (error) {
  console.error("PUBLIC SERVICE REVIEWS ERROR:", error);
  next(error);
}
}
