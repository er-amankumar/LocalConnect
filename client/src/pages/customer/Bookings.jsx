
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Star, Send, MessageSquare } from "lucide-react";
import api from "../../services/api";

export default function Bookings() {
  const location = useLocation();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const [activeReviewId, setActiveReviewId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Submitted reviews during this page session
  const [reviewedIds, setReviewedIds] = useState([]);

  async function loadBookings() {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/bookings/my");

      const bookingList = data?.data || data?.bookings || [];

      setBookings(Array.isArray(bookingList) ? bookingList : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Bookings load nahi ho payi."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function cancelBooking(id) {
    const confirmed = window.confirm(
      "Kya tum ye booking cancel karna chahte ho?"
    );

    if (!confirmed) return;

    try {
      await api.patch(`/bookings/${id}/cancel`);
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking cancel nahi hui."
      );
    }
  }

  function openReviewForm(bookingId) {
    setActiveReviewId(bookingId);
    setRating(5);
    setComment("");
    setReviewError("");
    setReviewSuccess("");
  }

  async function submitReview(bookingId) {
    setReviewError("");
    setReviewSuccess("");

    if (!rating || rating < 1 || rating > 5) {
      setReviewError("Please select a rating.");
      return;
    }

    if (comment.trim().length > 1000) {
      setReviewError("Review maximum 1000 characters ka ho sakta hai.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/reviews", {
        bookingId,
        rating,
        comment: comment.trim(),
      });

      setReviewedIds((prev) => [...prev, bookingId]);
      setReviewSuccess("Your review has been submitted successfully!");
      setActiveReviewId(null);
      setComment("");
      setRating(5);
    } catch (err) {
      setReviewError(
        err.response?.data?.message || "Review submit nahi ho paya."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 md:px-10">
      <div className="mx-auto max-w-5xl">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">My Bookings</h1>

          <Link
            to="/customer/dashboard"
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Dashboard
          </Link>
        </div>

        {location.state?.newBooking && (
          <p className="mt-4 rounded-lg bg-green-50 p-4 text-green-800">
            Booking request submit ho gayi. Status: pending.
          </p>
        )}

        {error && (
          <p role="alert" className="mt-4 text-red-600">
            {error}
          </p>
        )}

        {reviewSuccess && (
          <p className="mt-4 rounded-lg bg-green-50 p-4 text-green-800">
            {reviewSuccess}
          </p>
        )}

        {reviewError && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-4 text-red-700">
            {reviewError}
          </p>
        )}

        {loading && (
          <p className="mt-6">Loading bookings...</p>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="mt-6 rounded-xl border bg-white p-8 text-center">
            <p>Abhi tumhari koi booking nahi hai.</p>

            <Link
              to="/services"
              className="mt-4 inline-block text-blue-700 hover:underline"
            >
              Browse services
            </Link>
          </div>
        )}

        {!loading && bookings.length > 0 && (
          <div className="mt-6 space-y-4">
            {bookings.map((booking) => {
              const isCompleted = booking.status === "completed";
              const alreadyReviewed = reviewedIds.includes(booking._id);
              const isReviewOpen = activeReviewId === booking._id;

              return (
                <article
                  key={booking._id}
                  className="rounded-xl border bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">
                        {booking.service?.name || "Service"}
                      </h2>

                      <p className="mt-1 text-slate-600">
                        {booking.service?.category || ""}
                      </p>
                    </div>

                    <span className="h-fit rounded-full bg-blue-50 px-3 py-1 text-sm capitalize text-blue-700">
                      {(booking.status || "pending").replaceAll("_", " ")}
                    </span>
                  </div>

                  <p className="mt-4">
                    Date:{" "}
                    {booking.bookingDate
                      ? new Date(booking.bookingDate).toLocaleDateString()
                      : "Not specified"}
                  </p>

                  <p>
                    Time: {booking.bookingTime || "Not specified"}
                  </p>

                  <p className="mt-1">
                    Address: {booking.address || "Not specified"}
                  </p>

                  <p className="mt-2 font-bold">
                    ₹{booking.totalAmount ?? 0}
                  </p>

                  {["pending", "accepted"].includes(booking.status) &&
                    booking.paymentStatus !== "paid" && (
                      <button
                        onClick={() => cancelBooking(booking._id)}
                        className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-red-700 hover:bg-red-50"
                      >
                        Cancel booking
                      </button>
                    )}

                  {/* Review section */}
                  {isCompleted && (
                    <div className="mt-5 border-t pt-4">
                      {alreadyReviewed ? (
                        <p className="flex items-center gap-2 font-medium text-green-700">
                          <Star size={18} className="fill-current" />
                          Review submitted
                        </p>
                      ) : (
                        <>
                          {!isReviewOpen ? (
                            <button
                              onClick={() => openReviewForm(booking._id)}
                              className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
                            >
                              <MessageSquare size={18} />
                              Give Review & Rating
                            </button>
                          ) : (
                            <div className="rounded-xl bg-slate-50 p-4">
                              <h3 className="text-lg font-bold">
                                Rate your experience
                              </h3>

                              <p className="mt-1 text-sm text-slate-600">
                                Select your rating:
                              </p>

                              <div className="mt-3 flex gap-2">
                                {[1, 2, 3, 4, 5].map((value) => (
                                  <button
                                    key={value}
                                    type="button"
                                    onClick={() => setRating(value)}
                                    aria-label={`Rate ${value} out of 5`}
                                    aria-pressed={rating === value}
                                    className="rounded p-1"
                                  >
                                    <Star
                                      size={30}
                                      className={
                                        value <= rating
                                          ? "fill-amber-400 text-amber-400"
                                          : "text-slate-300"
                                      }
                                    />
                                  </button>
                                ))}
                              </div>

                              <p className="mt-1 text-sm font-medium text-slate-700">
                                {rating} out of 5 stars
                              </p>

                              <label className="mt-4 block font-medium">
                                Write your review
                              </label>

                              <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                rows={4}
                                maxLength={1000}
                                placeholder="Share your experience with this service..."
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500"
                              />

                              <p className="mt-1 text-right text-xs text-slate-500">
                                {comment.length}/1000 characters
                              </p>

                              {reviewError && (
                                <p className="mt-2 text-sm text-red-600">
                                  {reviewError}
                                </p>
                              )}

                              <div className="mt-4 flex flex-wrap gap-3">
                                <button
                                  onClick={() => submitReview(booking._id)}
                                  disabled={submitting}
                                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                  <Send size={16} />
                                  {submitting ? "Submitting..." : "Submit Review"}
                                </button>

                                <button
                                  onClick={() => {
                                    setActiveReviewId(null);
                                    setReviewError("");
                                  }}
                                  disabled={submitting}
                                  className="rounded-lg border px-4 py-2 hover:bg-white"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
