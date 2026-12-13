 
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  UserRound,
  CreditCard,
  Search,
  LogOut,
  Menu,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  RefreshCw,
  Star,
  Send,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import NotificationBell from "../../components/NotificationBell";

const menuItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "bookings", label: "My Bookings", icon: CalendarDays },
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "payments", label: "Payments", icon: CreditCard },
];

function formatDate(date) {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusStyle(status) {
  const styles = {
    pending: "bg-amber-50 text-amber-700",
    accepted: "bg-blue-50 text-blue-700",
    in_progress: "bg-violet-50 text-violet-700",
    completed: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-700",
  };

  return styles[status] || "bg-slate-100 text-slate-700";
}

function paymentStyle(status) {
  if (status === "paid") return "text-emerald-700";
  if (status === "refunded") return "text-violet-700";
  return "text-amber-700";
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function CustomerDashboard() {
  const { user, logout, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
  name: user?.name || "",
  phone: user?.phone || "",
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");


  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelingId, setCancelingId] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  // Review form state for Customer Dashboard bookings
  const [reviewedIds, setReviewedIds] = useState([]);
  const [activeReviewId, setActiveReviewId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  async function loadBookings() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/bookings/my");
      const data = response.data?.data;
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Bookings load nahi ho sakin. Dobara try karein."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;
  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;
  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "cancelled"
  ).length;

  async function handleCancel(bookingId) {
    const confirmed = window.confirm(
      "Kya aap is booking ko cancel karna chahte hain?"
    );

    if (!confirmed) return;

    setCancelingId(bookingId);
    setError("");

    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking cancel nahi ho saki."
      );
    } finally {
      setCancelingId("");
    }
  }

  async function handleReviewSubmit(bookingId) {
    if (!bookingId) return;

    setReviewSubmitting(true);
    setReviewError("");
    setReviewSuccess("");

    try {
      await api.post("/reviews", {
        bookingId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });

      setReviewedIds((previous) => [...previous, bookingId]);
      setActiveReviewId("");
      setReviewRating(5);
      setReviewComment("");
      setReviewSuccess("Thank you! Your review has been submitted.");
    } catch (err) {
      setReviewError(
        err.response?.data?.message || "Review submit nahi ho saka. Dobara try karein."
      );
    } finally {
      setReviewSubmitting(false);
    }
  }

  useEffect(() => {
  setProfileForm({
    name: user?.name || "",
    phone: user?.phone || "",
  });
}, [user]);

function handleProfileChange(e) {
  const { name, value } = e.target;

  setProfileForm((prev) => ({
    ...prev,
    [name]: value,
  }));
}

async function handleProfileSave(e) {
  e.preventDefault();

  setSavingProfile(true);
  setError("");
  setProfileSuccess("");

  try {
    await api.put("/auth/profile", {
      name: profileForm.name.trim(),
      phone: profileForm.phone.trim(),
    });

    if (refreshUser) {
      await refreshUser();
    }

    setProfileSuccess("Profile successfully update ho gayi.");
  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Profile update nahi ho payi."
    );
  } finally {
    setSavingProfile(false);
  }
}



  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch {
      setError("Logout nahi ho saka. Dobara try karein.");
    }
  }

  function selectTab(tab) {
    setActiveTab(tab);
    setMobileMenu(false);
  }

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.bookingDate) -
        new Date(a.createdAt || a.bookingDate)
    )
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {mobileMenu && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <Link to="/" className="text-2xl font-extrabold text-blue-700">
            Local<span className="text-slate-900">Connect</span>
          </Link>

          <button
            type="button"
            className="rounded-lg p-2 lg:hidden"
            onClick={() => setMobileMenu(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <div className="rounded-2xl bg-blue-50 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-700 text-lg font-bold text-white">
              {(user?.name || "C").charAt(0).toUpperCase()}
            </div>
            <p className="mt-3 font-bold">
              {user?.name || "Customer"}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">
              {user?.email || "Customer account"}
            </p>
            <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700">
              Customer Account
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-2">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>

          {menuItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeTab === id
                  ? "bg-blue-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}

          <Link
            to="/services"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <Search size={19} />
            Browse Services
          </Link>
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h1 className="text-lg font-bold sm:text-xl">
                Customer Dashboard
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your services and bookings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link
              to="/services"
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 sm:px-4"
            >
              <Search size={17} />
              <span>Book Service</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-7 p-4 sm:p-8">
          {error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {activeTab === "overview" && (
            <>
              <section className="rounded-3xl bg-gradient-to-r from-blue-800 to-indigo-600 p-6 text-white sm:p-9">
                <p className="text-sm text-blue-100">
                  Welcome back,
                </p>
                <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                  {user?.name || "Customer"}!
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
                  Book trusted home services and manage all your
                  appointments from one place.
                </p>
                <Link
                  to="/services"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 hover:bg-blue-50"
                >
                  Explore Services <ArrowRight size={17} />
                </Link>
              </section>

              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Bookings"
                  value={loading ? "—" : totalBookings}
                  icon={CalendarDays}
                  color="bg-blue-50 text-blue-700"
                />
                <StatCard
                  title="Pending"
                  value={loading ? "—" : pendingBookings}
                  icon={Clock}
                  color="bg-amber-50 text-amber-700"
                />
                <StatCard
                  title="Completed"
                  value={loading ? "—" : completedBookings}
                  icon={CheckCircle2}
                  color="bg-emerald-50 text-emerald-700"
                />
                <StatCard
                  title="Cancelled"
                  value={loading ? "—" : cancelledBookings}
                  icon={XCircle}
                  color="bg-red-50 text-red-700"
                />
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
                  <div>
                    <h2 className="text-lg font-bold">Recent Bookings</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Your latest service appointments
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab("bookings")}
                    className="text-sm font-semibold text-blue-700 hover:underline"
                  >
                    View all
                  </button>
                </div>

                {loading ? (
                  <p className="p-8 text-center text-slate-500">
                    Loading bookings...
                  </p>
                ) : recentBookings.length === 0 ? (
                  <div className="p-10 text-center">
                    <CalendarDays
                      size={40}
                      className="mx-auto text-slate-300"
                    />
                    <h3 className="mt-4 font-bold">
                      No bookings yet
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      Book your first home service today.
                    </p>
                    <Link
                      to="/services"
                      className="mt-5 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white"
                    >
                      Browse Services
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentBookings.map((booking) => (
                      <BookingRow
                        key={booking._id}
                        booking={booking}
                        onCancel={handleCancel}
                        cancelingId={cancelingId}
                        reviewedIds={reviewedIds}
                        activeReviewId={activeReviewId}
                        setActiveReviewId={setActiveReviewId}
                        reviewRating={reviewRating}
                        setReviewRating={setReviewRating}
                        reviewComment={reviewComment}
                        setReviewComment={setReviewComment}
                        reviewSubmitting={reviewSubmitting}
                        reviewError={reviewError}
                        reviewSuccess={reviewSuccess}
                        onReviewSubmit={handleReviewSubmit}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === "bookings" && (
            <section className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">My Bookings</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    View and manage your appointments.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadBookings}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold hover:bg-slate-50"
                >
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>

              {loading ? (
                <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
                  Loading bookings...
                </div>
              ) : bookings.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                  <CalendarDays
                    size={42}
                    className="mx-auto text-slate-300"
                  />
                  <h3 className="mt-4 font-bold">
                    No bookings found
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Your bookings will appear here.
                  </p>
                  <Link
                    to="/services"
                    className="mt-5 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white"
                  >
                    Book a Service
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <BookingRow
                      key={booking._id}
                      booking={booking}
                      onCancel={handleCancel}
                      cancelingId={cancelingId}
                      detailed
                      reviewedIds={reviewedIds}
                      activeReviewId={activeReviewId}
                      setActiveReviewId={setActiveReviewId}
                      reviewRating={reviewRating}
                      setReviewRating={setReviewRating}
                      reviewComment={reviewComment}
                      setReviewComment={setReviewComment}
                      reviewSubmitting={reviewSubmitting}
                      reviewError={reviewError}
                      reviewSuccess={reviewSuccess}
                      onReviewSubmit={handleReviewSubmit}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          
{activeTab === "profile" && (
  <section className="max-w-3xl space-y-5">
    <div>
      <h2 className="text-2xl font-bold">My Profile</h2>
      <p className="mt-1 text-sm text-slate-500">
        View and update your personal information.
      </p>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-800">
          {(user?.name || "C").charAt(0).toUpperCase()}
        </div>

        <div>
          <h3 className="text-xl font-bold">
            {user?.name || "Customer"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Customer Account
          </p>
        </div>
      </div>

      {profileSuccess && (
        <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {profileSuccess}
        </p>
      )}

      <form onSubmit={handleProfileSave} className="mt-6 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold">
            Full Name
          </label>
          <input
            type="text"
            name="name"
            value={profileForm.name}
            onChange={handleProfileChange}
            required
            minLength={2}
            maxLength={50}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Email Address
          </label>
          <input
            type="email"
            value={user?.email || ""}
            disabled
            className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
          />
          <p className="mt-1 text-xs text-slate-500">
            Email address cannot be changed here.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Phone Number
          </label>
          <input
            type="tel"
            name="phone"
            value={profileForm.phone}
            onChange={handleProfileChange}
            maxLength={15}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            placeholder="Enter phone number"
          />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {savingProfile ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  </section>
)}


          {activeTab === "payments" && (
            <section className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold">Payment Details</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Payment status and amounts for your bookings.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {loading ? (
                  <p className="p-8 text-center text-slate-500">
                    Loading payment details...
                  </p>
                ) : bookings.length === 0 ? (
                  <p className="p-8 text-center text-slate-500">
                    No payment records available yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-slate-50 text-slate-500">
                        <tr>
                          <th className="px-5 py-4 font-semibold">
                            Service
                          </th>
                          <th className="px-5 py-4 font-semibold">
                            Date
                          </th>
                          <th className="px-5 py-4 font-semibold">
                            Amount
                          </th>
                          <th className="px-5 py-4 font-semibold">
                            Payment Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bookings.map((booking) => (
                          <tr key={booking._id}>
                            <td className="px-5 py-4 font-semibold">
                              {booking.service?.name || "Service"}
                            </td>
                            <td className="px-5 py-4 text-slate-500">
                              {formatDate(booking.bookingDate)}
                            </td>
                            <td className="px-5 py-4 font-semibold">
                              ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
                            </td>
                            <td className={`px-5 py-4 font-semibold capitalize ${paymentStyle(booking.paymentStatus)}`}>
                              {booking.paymentStatus || "unpaid"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <p className="text-xs leading-5 text-slate-500">
                This section displays the payment status stored for each
                booking. It does not process online payments.
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function BookingRow({
  booking,
  onCancel,
  cancelingId,
  detailed = false,
  reviewedIds = [],
  activeReviewId,
  setActiveReviewId,
  reviewRating,
  setReviewRating,
  reviewComment,
  setReviewComment,
  reviewSubmitting,
  reviewError,
  reviewSuccess,
  onReviewSubmit,
}) {
  const service = booking.service;
  const canCancel =
    ["pending", "accepted"].includes(booking.status) &&
    booking.paymentStatus !== "paid";

  return (
    <article className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          {service?.image ? (
            <img
              src={service.image}
              alt={service.name || "Service"}
              className="h-16 w-16 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <CalendarDays size={26} />
            </div>
          )}

          <div>
            <h3 className="font-bold">
              {service?.name || "Service booking"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {service?.category || "Home service"}
            </p>
            <p className="mt-2 text-sm font-semibold">
              ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyle(booking.status)}`}
        >
          {(booking.status || "pending").replaceAll("_", " ")}
        </span>
      </div>

      <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <p className="flex items-start gap-2">
          <CalendarDays size={17} className="mt-0.5 shrink-0" />
          {formatDate(booking.bookingDate)} · {booking.bookingTime || "Time not set"}
        </p>
        <p className="flex items-start gap-2">
          <MapPin size={17} className="mt-0.5 shrink-0" />
          <span>{booking.address || "Address not provided"}</span>
        </p>
        {detailed && (
          <>
            <p>
              Payment:{" "}
              <span className={`font-semibold capitalize ${paymentStyle(booking.paymentStatus)}`}>
                {booking.paymentStatus || "unpaid"}
              </span>
            </p>
            <p>
              Booking ID:{" "}
              <span className="font-medium">
                {booking._id?.slice(-8) || "—"}
              </span>
            </p>
            {booking.notes && (
              <p className="sm:col-span-2">
                Notes: {booking.notes}
              </p>
            )}
          </>
        )}
      </div>

      {detailed && booking.status === "completed" && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          {reviewedIds.includes(booking._id) ? (
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <CheckCircle2 size={17} /> Review submitted
            </p>
          ) : activeReviewId === booking._id ? (
            <div className="space-y-4 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Rate your experience
                </p>
                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      className="rounded p-1"
                    >
                      <Star
                        size={25}
                        className={star <= reviewRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-slate-600">
                    {reviewRating}/5
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Your comment (optional)
                </label>
                <textarea
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  rows={3}
                  maxLength={1000}
                  placeholder="Share your experience..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {reviewError && (
                <p role="alert" className="text-sm text-red-600">{reviewError}</p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={() => onReviewSubmit(booking._id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  <Send size={15} />
                  {reviewSubmitting ? "Submitting..." : "Submit Review"}
                </button>
                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={() => {
                    setActiveReviewId("");
                    setReviewError("");
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setActiveReviewId(booking._id);
                setReviewError("");
                setReviewSuccess("");
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100"
            >
              <Star size={16} /> Submit Review
            </button>
          )}

          {reviewSuccess && (
            <p className="mt-3 text-sm font-medium text-emerald-700">
              {reviewSuccess}
            </p>
          )}
        </div>
      )}

      {canCancel && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={cancelingId === booking._id}
            onClick={() => onCancel(booking._id)}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {cancelingId === booking._id ? "Cancelling..." : "Cancel Booking"}
          </button>
        </div>
      )}
    </article>
  );
}


/// profile field


function ProfileField({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
        <Icon size={19} />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 font-semibold">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}
