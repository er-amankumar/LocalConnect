
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import api from "../services/api";

export default function Services() {
  const [services, setServices] = useState([]);
  const [ratings, setRatings] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        setLoading(true);
        setError("");

        const [servicesResponse, ratingsResponse] = await Promise.all([
          api.get("/services", {
            params: search ? { search } : {}
          }),
          api.get("/reviews/public/services/summary")
        ]);

        if (!active) return;

        const serviceList =
          servicesResponse.data?.services ||
          servicesResponse.data?.data ||
          [];

        const ratingList = ratingsResponse.data?.data || [];

        const ratingMap = {};

        ratingList.forEach((item) => {
          ratingMap[item.serviceId] = {
            averageRating: item.averageRating,
            totalReviews: item.totalReviews
          };
        });

        setServices(Array.isArray(serviceList) ? serviceList : []);
        setRatings(ratingMap);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Services load nahi hui. Backend check karo."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadServices();

    return () => {
      active = false;
    };
  }, [search]);

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 md:px-12">
      <h1 className="text-3xl font-bold text-slate-900">
        Our Services
      </h1>

      <p className="mt-2 text-slate-600">
        Choose a service for your home.
      </p>

      <input
        type="search"
        placeholder="Search services..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mt-6 w-full max-w-lg rounded-lg border bg-white p-3"
      />

      {loading && <p className="mt-6">Loading services...</p>}

      {error && (
        <p role="alert" className="mt-6 text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && services.length === 0 && (
        <p className="mt-6">
          Abhi koi service available nahi hai.
        </p>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => {
          const rating = ratings[service._id];
          const averageRating = rating?.averageRating || 0;
          const totalReviews = rating?.totalReviews || 0;

          return (
            <article
              key={service._id}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-blue-700">
                {service.category}
              </p>

              <h2 className="mt-2 text-xl font-bold">
                {service.name}
              </h2>

              <p className="mt-3 text-slate-600">
                {service.description}
              </p>

              {/* Rating */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star
                    size={19}
                    className={
                      totalReviews > 0
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }
                  />
                  <span className="font-semibold">
                    {totalReviews > 0
                      ? averageRating.toFixed(1)
                      : "No ratings"}
                  </span>
                </div>

                <span className="text-sm text-slate-500">
                  ({totalReviews} reviews)
                </span>
              </div>

              <p className="mt-4 text-xl font-bold">
                ₹{service.price}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to={`/services/${service._id}`}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800"
                >
                  Book Service
                </Link>

                <Link
                  to={`/services/${service._id}#reviews`}
                  className="rounded-lg border border-blue-700 px-4 py-2 text-blue-700 hover:bg-blue-50"
                >
                  View All Reviews
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
