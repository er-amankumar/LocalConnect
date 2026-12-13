
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Star, MessageSquare } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function RatingStars({ rating, size = 20 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          className={
            value <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-slate-300"
          }
        />
      ))}
    </div>
  );
}

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  const [form, setForm] = useState({
    bookingDate: "",
    bookingTime: "",
    address: "",
    notes: ""
  });

  // Load service details
  useEffect(() => {
    let active = true;

    async function loadService() {
      try {
        const { data } = await api.get(`/services/${id}`);

        if (active) {
          setService(data.service || data.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Service load nahi ho payi."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadService();

    return () => {
      active = false;
    };
  }, [id]);

  // Load public reviews for this service
  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const { data } = await api.get(
          `/reviews/public/services/${id}`
        );

        if (!active) return;

        setReviews(data.data || []);
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
      } catch (err) {
        if (active) {
          setReviewsError(
            err.response?.data?.message || "Reviews load nahi ho paye."
          );
        }
      } finally {
        if (active) setReviewsLoading(false);
      }
    }

    loadReviews();

    return () => {
      active = false;
    };
  }, [id]);

  function updateField(event) {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value
    }));
  }

  async function handleBooking(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "customer") {
      setError("Booking sirf customer account se ki ja sakti hai.");
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await api.post("/bookings", {
        serviceId: service._id,
        bookingDate: form.bookingDate,
        bookingTime: form.bookingTime,
        address: form.address,
        notes: form.notes
      });

      setMessage("Booking successfully create ho gayi!");

      navigate("/customer/bookings", {
        state: { newBooking: data.booking }
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking create nahi ho payi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="p-8">Service load ho rahi hai...</p>;
  }

  if (error && !service) {
    return (
      <main className="p-8">
        <p className="text-red-600">{error}</p>
        <Link to="/services" className="mt-4 inline-block text-blue-700">
          Back to services
        </Link>
      </main>
    );
  }

  if (!service) return null;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 md:px-10">
      <Link to="/services" className="text-blue-700 hover:underline">
        ← All Services
      </Link>

      <div className="mx-auto mt-6 grid max-w-6xl gap-8 lg:grid-cols-2">
        {/* Service details */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
          {service.image && (
            <img
              src={service.image}
              alt={service.name}
              className="mb-6 h-64 w-full rounded-xl object-cover"
            />
          )}

          <p className="font-semibold text-blue-700">
            {service.category}
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            {service.name}
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {service.description}
          </p>

          {/* Rating summary */}
          <div className="mt-5 rounded-xl bg-amber-50 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-slate-900">
                {totalReviews > 0 ? averageRating.toFixed(1) : "0.0"}
              </span>

              <div>
                <RatingStars rating={averageRating} />
                <p className="mt-1 text-sm text-slate-600">
                  {totalReviews} customer reviews
                </p>
              </div>
            </div>

            <a
              href="#reviews"
              className="mt-3 inline-block font-medium text-blue-700 hover:underline"
            >
              Read customer reviews ↓
            </a>
          </div>

          <p className="mt-6 text-3xl font-bold">
            ₹{service.price}
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Final availability will need to be confirmed.
          </p>
        </section>

        {/* Booking form */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-2xl font-bold">Book this service</h2>

          <p className="mt-2 text-sm text-slate-600">
            Apni preferred date, time aur address enter karo.
          </p>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-green-700">
              {message}
            </p>
          )}

          <form onSubmit={handleBooking} className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 block font-medium">Booking date</span>
              <input
                type="date"
                name="bookingDate"
                min={getLocalDate()}
                required
                value={form.bookingDate}
                onChange={updateField}
                className="w-full rounded-lg border p-3"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-medium">Preferred time</span>
              <select
                name="bookingTime"
                required
                value={form.bookingTime}
                onChange={updateField}
                className="w-full rounded-lg border bg-white p-3"
              >
                <option value="">Select time</option>
                <option value="09:00">9:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="13:00">1:00 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="17:00">5:00 PM</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block font-medium">Full address</span>
              <textarea
                name="address"
                required
                minLength={5}
                maxLength={500}
                rows={3}
                value={form.address}
                onChange={updateField}
                placeholder="House number, street, city, PIN code"
                className="w-full rounded-lg border p-3"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-medium">
                Additional notes (optional)
              </span>
              <textarea
                name="notes"
                maxLength={1000}
                rows={2}
                value={form.notes}
                onChange={updateField}
                placeholder="Any special instructions?"
                className="w-full rounded-lg border p-3"
              />
            </label>

            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex justify-between gap-3">
                <span>Service charge</span>
                <strong>₹{service.price}</strong>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Payment integration abhi add nahi hui hai.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {submitting ? "Booking..." : "Confirm Booking"}
            </button>
          </form>
        </section>
      </div>

      {/* All customer reviews */}
      <section
        id="reviews"
        className="mx-auto mt-12 max-w-6xl scroll-mt-6"
      >
        <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-bold">
                <MessageSquare className="text-blue-700" />
                Customer Reviews
              </h2>

              <p className="mt-2 text-slate-600">
                Real customer feedback for {service.name}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 px-5 py-3">
              <p className="text-2xl font-bold">
                {averageRating.toFixed(1)} / 5
              </p>
              <RatingStars rating={averageRating} />
              <p className="mt-1 text-sm text-slate-600">
                {totalReviews} reviews
              </p>
            </div>
          </div>

          {reviewsLoading && (
            <p className="mt-8 text-slate-600">
              Loading customer reviews...
            </p>
          )}

          {reviewsError && (
            <p role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-red-700">
              {reviewsError}
            </p>
          )}

          {!reviewsLoading && !reviewsError && reviews.length === 0 && (
            <div className="mt-8 rounded-xl border border-dashed p-8 text-center">
              <MessageSquare className="mx-auto text-slate-400" size={36} />

              <h3 className="mt-3 text-lg font-semibold">
                No reviews yet
              </h3>

              <p className="mt-2 text-slate-500">
                Is service ke liye abhi koi customer review available nahi hai.
              </p>
            </div>
          )}

          {!reviewsLoading && reviews.length > 0 && (
            <div className="mt-8 space-y-4">
              {reviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-xl border p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {review.customer?.name || "Customer"}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <RatingStars rating={review.rating} size={17} />
                      <span className="font-semibold">
                        {review.rating}/5
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 leading-7 text-slate-700">
                    {review.comment || "Customer did not add a comment."}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
