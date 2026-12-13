
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../../components/NotificationBell";
import {
  CalendarDays,
  Clock,
  MapPin,
  RefreshCw,
  LayoutDashboard,
  BriefcaseBusiness,
  Plus,
  UserRound,
  LogOut,
  CheckCircle,
  XCircle,
  IndianRupee,
  Wrench,
  LoaderCircle,
} from "lucide-react";

const categories = [
  "Cleaning",
  "Plumbing",
  "Electrical",
  "Painting",
  "Appliance Repair",
  "Carpentry",
];

const initialService = {
  name: "",
  description: "",
  category: "Cleaning",
  price: "",
  image: "",
};

const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "bookings", label: "My Bookings", icon: CalendarDays },
  { id: "services", label: "My Services", icon: BriefcaseBusiness },
  { id: "add-service", label: "Add Service", icon: Plus },
  { id: "profile", label: "My Profile", icon: UserRound },
];

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function ProviderDashboard() {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("overview");
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [addingService, setAddingService] = useState(false);
  const [serviceForm, setServiceForm] = useState(initialService);

  async function loadBookings() {
    try {
      const response = await api.get("/provider/bookings");
      const data = response.data.data ?? response.data;
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load bookings."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadServices() {
    try {
      const response = await api.get("/provider/services");
      const data = response.data.data ?? response.data;
      setServices(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load your services."
      );
    } finally {
      setServicesLoading(false);
    }
  }

  async function refreshDashboard() {
    setError("");
    await Promise.all([loadBookings(), loadServices()]);
  }

  useEffect(() => {
    refreshDashboard();
  }, []);

  async function updateStatus(id, status) {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      await api.patch(`/provider/bookings/${id}/status`, { status });

      setSuccess("Booking status updated successfully.");
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update booking."
      );
    } finally {
      setUpdatingId("");
    }
  }

  function updateServiceField(event) {
    const { name, value } = event.target;
    setServiceForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleAddService(event) {
    event.preventDefault();

    try {
      setAddingService(true);
      setError("");
      setSuccess("");

      const payload = {
        ...serviceForm,
        price: Number(serviceForm.price),
      };

      const response = await api.post("/provider/services", payload);

      if (response.data.data) {
        setServices((previous) => [
          response.data.data,
          ...previous,
        ]);
      } else {
        await loadServices();
      }

      setServiceForm(initialService);
      setSuccess("Your service has been added successfully.");
      setActiveTab("services");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not add service."
      );
    } finally {
      setAddingService(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch {
      setError("Logout failed. Please try again.");
    }
  }

  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const activeCount = bookings.filter(
    (booking) =>
      booking.status === "accepted" ||
      booking.status === "in_progress"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  const totalEarnings = bookings
    .filter((booking) => booking.status === "completed")
    .reduce(
      (total, booking) => total + Number(booking.totalAmount || 0),
      0
    );

  // function renderBooking(booking) {
  //   return (
  //     <article
  //       key={booking._id}
  //       className="rounded-xl border border-slate-200 p-4 sm:p-5"
  //     >
  //       <div className="flex flex-wrap items-start justify-between gap-3">
  //         <div>
  //           <h3 className="text-lg font-bold text-slate-900">
  //             {booking.service?.name || "Service"}
  //           </h3>
  //           <p className="mt-1 text-sm text-slate-500">
  //             {booking.service?.category || "Home service"}
  //           </p>
  //         </div>

  //         <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold capitalize text-blue-700">
  //           {booking.status?.replace("_", " ")}
  //         </span>
  //       </div>

  //       <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
  //         <p>
  //           Customer:{" "}
  //           <strong className="text-slate-800">
  //             {booking.customer?.name || "Customer"}
  //           </strong>
  //         </p>

  //         {booking.customer?.phone && (
  //           <p>
  //             Phone:{" "}
  //             <strong className="text-slate-800">
  //               {booking.customer.phone}
  //             </strong>
  //           </p>
  //         )}

  //         <p className="flex items-center gap-2">
  //           <CalendarDays size={16} />
  //           {booking.bookingDate
  //             ? new Date(booking.bookingDate).toLocaleDateString()
  //             : "Date not available"}
  //         </p>

  //         <p className="flex items-center gap-2">
  //           <Clock size={16} />
  //           {booking.bookingTime || "Time not specified"}
  //         </p>

  //         <p className="flex items-start gap-2 sm:col-span-2">
  //           <MapPin size={16} className="mt-0.5 shrink-0" />
  //           {booking.address || "Address not available"}
  //         </p>
  //       </div>

  //       {booking.notes && (
  //         <p className="mt-3 text-sm text-slate-500">
  //           Notes: {booking.notes}
  //         </p>
  //       )}

  //       <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
  //         <p className="text-lg font-bold text-slate-900">
  //           ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
  //         </p>

  //         <div className="flex flex-wrap gap-2">
  //           {booking.status === "pending" && (
  //             <button
  //               disabled={updatingId === booking._id}
  //               onClick={() => updateStatus(booking._id, "accepted")}
  //               className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  //             >
  //               {updatingId === booking._id ? "Updating..." : "Accept Booking"}
  //             </button>
  //           )}

  //           {booking.status === "accepted" && (
  //             <button
  //               disabled={updatingId === booking._id}
  //               onClick={() => updateStatus(booking._id, "in_progress")}
  //               className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  //             >
  //               {updatingId === booking._id ? "Updating..." : "Start Service"}
  //             </button>
  //           )}

  //           {booking.status === "in_progress" && (
  //             <button
  //               disabled={updatingId === booking._id}
  //               onClick={() => updateStatus(booking._id, "completed")}
  //               className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  //             >
  //               {updatingId === booking._id ? "Updating..." : "Complete Service"}
  //             </button>
  //           )}
  //         </div>
  //       </div>
  //     </article>
  //   );
  // }


function renderBooking(booking) {
  return (
    <article
      key={booking._id}
      className="rounded-xl border border-slate-200 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {booking.service?.name || "Service"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {booking.service?.category || "Home service"}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${
            booking.status === "completed"
              ? "bg-emerald-50 text-emerald-700"
              : booking.status === "cancelled"
              ? "bg-red-50 text-red-700"
              : booking.status === "accepted"
              ? "bg-blue-50 text-blue-700"
              : "bg-yellow-50 text-yellow-700"
          }`}
        >
          {booking.status?.replace("_", " ")}
        </span>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <p>
          Customer:{" "}
          <strong className="text-slate-800">
            {booking.customer?.name || "Customer"}
          </strong>
        </p>

        {booking.customer?.phone && (
          <p>
            Phone:{" "}
            <strong className="text-slate-800">
              {booking.customer.phone}
            </strong>
          </p>
        )}

        <p className="flex items-center gap-2">
          <CalendarDays size={16} />
          {booking.bookingDate
            ? new Date(booking.bookingDate).toLocaleDateString()
            : "Date not available"}
        </p>

        <p className="flex items-center gap-2">
          <Clock size={16} />
          {booking.bookingTime || "Time not specified"}
        </p>

        <p className="flex items-start gap-2 sm:col-span-2">
          <MapPin size={16} className="mt-0.5 shrink-0" />
          {booking.address || "Address not available"}
        </p>
      </div>

      {booking.notes && (
        <p className="mt-3 text-sm text-slate-500">
          Notes: {booking.notes}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-lg font-bold text-slate-900">
          ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
        </p>

        <div className="flex flex-wrap gap-2">
          {booking.status === "pending" && (
            <button
              disabled={updatingId === booking._id}
              onClick={() => updateStatus(booking._id, "accepted")}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {updatingId === booking._id ? "Updating..." : "Accept Booking"}
            </button>
          )}

          {booking.status === "accepted" && (
            <button
              disabled={updatingId === booking._id}
              onClick={() => updateStatus(booking._id, "in_progress")}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {updatingId === booking._id ? "Updating..." : "Start Service"}
            </button>
          )}

          {booking.status === "in_progress" && (
            <button
              disabled={updatingId === booking._id}
              onClick={() => updateStatus(booking._id, "completed")}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {updatingId === booking._id ? "Updating..." : "Complete Service"}
            </button>
          )}

          {["pending", "accepted", "in_progress"].includes(booking.status) && (
            <button
              disabled={updatingId === booking._id}
              onClick={() => {
                if (
                  window.confirm(
                    "Are you sure you want to cancel this booking?"
                  )
                ) {
                  updateStatus(booking._id, "cancelled");
                }
              }}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {updatingId === booking._id ? "Updating..." : "Cancel Booking"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}




  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <Link to="/" className="text-xl font-extrabold text-blue-600">
            LOCAL CONNECT
          </Link>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="hidden text-right sm:block">
              <p className="font-semibold text-slate-900">
                {user?.name || "Provider"}
              </p>
              <p className="text-xs text-slate-500">Service Provider</p>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="h-fit rounded-2xl border bg-white p-3">
          <p className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Provider Menu
          </p>

          <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setActiveTab(id);
                  setError("");
                  setSuccess("");
                }}
                className={`flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold ${
                  activeTab === id
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>

          <Link
            to="/services"
            className="mt-3 flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-blue-600 hover:bg-blue-50"
          >
            <Wrench size={18} />
            Browse Services
          </Link>
        </aside>

        <section className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                PROVIDER WORKSPACE
              </p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {navItems.find((item) => item.id === activeTab)?.label}
              </h1>
            </div>

            <button
              onClick={refreshDashboard}
              className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-100"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              {success}
            </div>
          )}

          {activeTab === "overview" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Bookings"
                  value={bookings.length}
                  icon={CalendarDays}
                  color="bg-blue-50 text-blue-600"
                />
                <StatCard
                  title="Pending Requests"
                  value={pendingCount}
                  icon={Clock}
                  color="bg-amber-50 text-amber-600"
                />
                <StatCard
                  title="Active Jobs"
                  value={activeCount}
                  icon={BriefcaseBusiness}
                  color="bg-violet-50 text-violet-600"
                />
                <StatCard
                  title="Completed Jobs"
                  value={completedCount}
                  icon={CheckCircle}
                  color="bg-emerald-50 text-emerald-600"
                />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border bg-white p-5">
                  <p className="text-sm text-slate-500">My Services</p>
                  <p className="mt-2 text-3xl font-bold">{services.length}</p>
                  <button
                    onClick={() => setActiveTab("services")}
                    className="mt-4 text-sm font-semibold text-blue-600"
                  >
                    View services →
                  </button>
                </div>

                <div className="rounded-2xl border bg-white p-5">
                  <p className="text-sm text-slate-500">
                    Completed Booking Value
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-3xl font-bold">
                    <IndianRupee size={25} />
                    {totalEarnings.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Based on completed jobs, not verified payouts.
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border bg-white p-5 sm:p-7">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Recent Bookings</h2>
                  <button
                    onClick={() => setActiveTab("bookings")}
                    className="text-sm font-semibold text-blue-600"
                  >
                    View all
                  </button>
                </div>

                {loading ? (
                  <p className="py-6 text-center text-slate-500">
                    Loading bookings...
                  </p>
                ) : bookings.length === 0 ? (
                  <p className="py-8 text-center text-slate-500">
                    No bookings assigned yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {bookings.slice(0, 3).map(renderBooking)}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === "bookings" && (
            <div className="rounded-2xl border bg-white p-5 sm:p-7">
              {loading ? (
                <p className="py-8 text-center text-slate-500">
                  Loading bookings...
                </p>
              ) : bookings.length === 0 ? (
                <div className="py-12 text-center">
                  <CalendarDays size={42} className="mx-auto text-slate-300" />
                  <h2 className="mt-4 font-bold">No bookings yet</h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Customer bookings for your services will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">{bookings.map(renderBooking)}</div>
              )}
            </div>
          )}

          {activeTab === "services" && (
            <div className="rounded-2xl border bg-white p-5 sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">My Services</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Services you have added to Local Connect.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab("add-service");
                    setError("");
                    setSuccess("");
                  }}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  <Plus size={18} />
                  Add Service
                </button>
              </div>

              {servicesLoading ? (
                <p className="py-8 text-center text-slate-500">
                  Loading services...
                </p>
              ) : services.length === 0 ? (
                <div className="py-12 text-center">
                  <BriefcaseBusiness
                    size={42}
                    className="mx-auto text-slate-300"
                  />
                  <h3 className="mt-4 font-bold">No services added</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Add your first service to get started.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {services.map((service) => (
                    <article
                      key={service._id}
                      className="overflow-hidden rounded-xl border"
                    >
                      {service.image ? (
                        <img
                          src={service.image}
                          alt={service.name}
                          className="h-44 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-44 items-center justify-center bg-slate-100">
                          <Wrench size={40} className="text-slate-400" />
                        </div>
                      )}

                      <div className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-bold text-slate-900">
                            {service.name}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-semibold ${
                              service.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {service.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          {service.category}
                        </p>
                        <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                          {service.description}
                        </p>
                        <p className="mt-4 text-xl font-bold text-blue-600">
                          ₹{Number(service.price || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "add-service" && (
            <div className="rounded-2xl border bg-white p-5 sm:p-7">
              <div className="mb-6">
                <h2 className="text-xl font-bold">Add a New Service</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter your service details so customers can find it.
                </p>
              </div>

              <form onSubmit={handleAddService} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Service Name *
                  </label>
                  <input
                    name="name"
                    value={serviceForm.name}
                    onChange={updateServiceField}
                    required
                    maxLength={100}
                    placeholder="e.g. Home Deep Cleaning"
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={serviceForm.category}
                    onChange={updateServiceField}
                    required
                    className="w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-blue-500"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={serviceForm.description}
                    onChange={updateServiceField}
                    required
                    rows={4}
                    maxLength={2000}
                    placeholder="Describe what your service includes..."
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={serviceForm.price}
                    onChange={updateServiceField}
                    required
                    min="0"
                    step="1"
                    placeholder="Enter service price"
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Image URL (optional)
                  </label>
                  <input
                    type="url"
                    name="image"
                    value={serviceForm.image}
                    onChange={updateServiceField}
                    placeholder="https://example.com/service.jpg"
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Image URL use karo; direct file upload abhi enabled nahi hai.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={addingService}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {addingService ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Adding Service...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Add Service
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="rounded-2xl border bg-white p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <UserRound size={30} />
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    {user?.name || "Provider"}
                  </h2>
                  <p className="text-sm text-slate-500">Service Provider</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Full Name</p>
                  <p className="mt-1 font-semibold">{user?.name || "Not available"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="mt-1 font-semibold">{user?.email || "Not available"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Phone</p>
                  <p className="mt-1 font-semibold">{user?.phone || "Not available"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Account Role</p>
                  <p className="mt-1 font-semibold capitalize">{user?.role || "provider"}</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
