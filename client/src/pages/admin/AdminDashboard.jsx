
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserRoundCheck,
  Wrench,
  CalendarDays,
  ChartNoAxesCombined,
  LogOut,
  Menu,
  X,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Power,
  IndianRupee,
  CheckCircle,
  Clock,
  XCircle,
  Star,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "customers", label: "Customers", icon: Users },
  { id: "providers", label: "Providers", icon: UserRoundCheck },
  { id: "services", label: "Services", icon: Wrench },
  { id: "bookings", label: "Bookings", icon: CalendarDays },
  { id: "reports", label: "Reports", icon: ChartNoAxesCombined },
  { id: "reviews", label: "Reviews & Ratings",icon: Star, },
];

const categories = [
  "Cleaning",
  "Plumbing",
  "Electrical",
  "Painting",
  "Appliance Repair",
  "Carpentry",
];

const bookingStatuses = [
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
];

///


//


function formatDate(date) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status) {
  return status?.replaceAll("_", " ") || "N/A";
}

function StatusBadge({ status }) {
  const styles = {
    pending: "bg-amber-100 text-amber-700",
    accepted: "bg-blue-100 text-blue-700",
    in_progress: "bg-purple-100 text-purple-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
    paid: "bg-green-100 text-green-700",
    unpaid: "bg-amber-100 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {value ?? 0}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [stats, setStats] = useState({});
  const [customers, setCustomers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reports, setReports] = useState(null);

  const [serviceFormOpen, setServiceFormOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [savingService, setSavingService] = useState(false);

  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    category: "Cleaning",
    price: "",
    image: "",
  });

  const [bookingFilter, setBookingFilter] = useState("");

  const [reviews, setReviews] = useState([]);
  const [providerRatings, setProviderRatings] = useState([]);
  const [reviewFilter, setReviewFilter] = useState("all");
  const [reviewSearch, setReviewSearch] = useState("");

  // Load dashboard statistics
  async function loadStats() {
    const response = await api.get("/admin/stats");
    setStats(response.data?.data || {});
  }

  // Load customers
  async function loadCustomers() {
    const response = await api.get("/admin/customers", {
      params: search ? { search } : {},
    });

    setCustomers(response.data?.data || []);
  }

  // Load providers
  async function loadProviders() {
    const response = await api.get("/admin/providers", {
      params: search ? { search } : {},
    });

    setProviders(response.data?.data || []);
  }

  // Load services
  async function loadServices() {
    const response = await api.get("/admin/services", {
      params: search ? { search } : {},
    });

    setServices(response.data?.data || []);
  }

  // Load bookings
  async function loadBookings() {
    const response = await api.get("/admin/bookings", {
      params: bookingFilter ? { status: bookingFilter } : {},
    });

    setBookings(response.data?.data || []);
  }

  // Load reports
  async function loadReports() {
    const response = await api.get("/admin/reports");
    setReports(response.data?.data || {});
  }

  // Load reviews and provider ratings
  async function loadReviews() {
    const params = new URLSearchParams();

    if (reviewFilter !== "all") {
      params.append("status", reviewFilter);
    }

    if (reviewSearch.trim()) {
      params.append("search", reviewSearch.trim());
    }

    const [reviewResponse, ratingResponse] = await Promise.all([
      api.get(`/admin/reviews?${params.toString()}`),
      api.get("/admin/reviews/provider-ratings"),
    ]);

    setReviews(reviewResponse.data?.data || []);
    setProviderRatings(ratingResponse.data?.data || []);
  }

  // Remove a review by changing its status to removed
  async function handleRemoveReview(reviewId) {
    const reason = window.prompt("Enter reason for removing this review:");

    if (reason === null) return;

    try {
      await api.patch(`/admin/reviews/${reviewId}/remove`, { reason });
      alert("Review removed successfully");
      await loadReviews();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove review");
    }
  }

  async function loadCurrentTab() {
    setLoading(true);
    setError("");

    try {
      if (activeTab === "dashboard") {
        await loadStats();
      } else if (activeTab === "customers") {
        await loadCustomers();
      } else if (activeTab === "providers") {
        await loadProviders();
      } else if (activeTab === "services") {
        await loadServices();
      } else if (activeTab === "bookings") {
        await loadBookings();
      } else if (activeTab === "reports") {
        await loadReports();
      } else if (activeTab === "reviews") {
        await loadReviews();
      }
       
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load admin data"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCurrentTab();
  }, [activeTab, search, bookingFilter, reviewFilter, reviewSearch]);

  // Activate / deactivate customer or provider
  async function toggleUserStatus(userId, currentStatus) {
    const action = currentStatus ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    try {
      await api.patch(`/admin/users/${userId}/status`, {
        isActive: !currentStatus,
      });

      if (activeTab === "customers") {
        await loadCustomers();
      } else {
        await loadProviders();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update user");
    }
  }

  // Open add service form
  function openAddService() {
    setEditingServiceId(null);
    setServiceForm({
      name: "",
      description: "",
      category: "Cleaning",
      price: "",
      image: "",
    });
    setServiceFormOpen(true);
  }

  // Open edit service form
  function openEditService(service) {
    setEditingServiceId(service._id);

    setServiceForm({
      name: service.name || "",
      description: service.description || "",
      category: service.category || "Cleaning",
      price: service.price ?? "",
      image: service.image || "",
    });

    setServiceFormOpen(true);
  }

  // Save service
  async function handleServiceSubmit(e) {
    e.preventDefault();
    setSavingService(true);

    try {
      const payload = {
        ...serviceForm,
        price: Number(serviceForm.price),
      };

      if (editingServiceId) {
        await api.patch(
          `/admin/services/${editingServiceId}`,
          payload
        );
      } else {
        await api.post("/admin/services", payload);
      }

      setServiceFormOpen(false);
      setEditingServiceId(null);
      await loadServices();

      alert("Service saved successfully");
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to save service"
      );
    } finally {
      setSavingService(false);
    }
  }

  // Activate / deactivate service
  async function toggleService(service) {
    try {
      await api.patch(`/admin/services/${service._id}`, {
        isActive: !service.isActive,
      });

      await loadServices();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update service");
    }
  }

  // Delete service
  async function deleteService(serviceId) {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    try {
      await api.delete(`/admin/services/${serviceId}`);
      await loadServices();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete service");
    }
  }

  // Update booking status
  async function handleBookingStatus(bookingId, status) {
    if (!window.confirm(`Change booking status to ${formatStatus(status)}?`)) {
      return;
    }

    try {
      await api.patch(`/admin/bookings/${bookingId}/status`, {
        status,
      });

      await loadBookings();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update booking");
    }
  }

  async function handleLogout() {
    await logout();
  }

  const pageTitle =
    menuItems.find((item) => item.id === activeTab)?.label || "Dashboard";

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Mobile menu overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold">
              Local <span className="text-blue-400">Connect</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">Admin Panel</p>
          </div>

          <button
            className="lg:hidden"
            onClick={() => setMobileMenu(false)}
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSearch("");
                  setMobileMenu(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeTab === item.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="mb-3 px-3">
            <p className="text-sm font-semibold">
              {user?.name || "Admin"}
            </p>
            <p className="text-xs text-slate-400">
              {user?.email || "Administrator"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-300 hover:bg-slate-800"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {pageTitle}
              </h1>
              <p className="text-xs text-slate-500">
                Manage your Local Connect platform
              </p>
            </div>
          </div>

          <button
            onClick={loadCurrentTab}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="text-center">
                <RefreshCw className="mx-auto animate-spin text-blue-600" />
                <p className="mt-3 text-sm text-slate-500">
                  Loading admin data...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* DASHBOARD */}
              {activeTab === "dashboard" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Platform Overview
                    </h2>
                    <p className="text-sm text-slate-500">
                      Here is what's happening on your platform.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      title="Total Customers"
                      value={stats.totalCustomers}
                      icon={Users}
                      color="bg-blue-100 text-blue-600"
                    />
                    <StatCard
                      title="Total Providers"
                      value={stats.totalProviders}
                      icon={UserRoundCheck}
                      color="bg-purple-100 text-purple-600"
                    />
                    <StatCard
                      title="Total Services"
                      value={stats.totalServices}
                      icon={Wrench}
                      color="bg-amber-100 text-amber-600"
                    />
                    <StatCard
                      title="Total Bookings"
                      value={stats.totalBookings}
                      icon={CalendarDays}
                      color="bg-green-100 text-green-600"
                    />
                    <StatCard
                      title="Pending Bookings"
                      value={stats.pendingBookings}
                      icon={Clock}
                      color="bg-orange-100 text-orange-600"
                    />
                    <StatCard
                      title="Completed Bookings"
                      value={stats.completedBookings}
                      icon={CheckCircle}
                      color="bg-emerald-100 text-emerald-600"
                    />
                    <StatCard
                      title="Cancelled Bookings"
                      value={stats.cancelledBookings}
                      icon={XCircle}
                      color="bg-red-100 text-red-600"
                    />
                    <StatCard
                      title="Recorded Revenue"
                      value={`₹${stats.totalRevenue || 0}`}
                      icon={IndianRupee}
                      color="bg-teal-100 text-teal-600"
                    />
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h3 className="font-bold text-slate-900">
                      Quick Overview
                    </h3>

                    <div className="mt-5 grid gap-4 sm:grid-cols-3">
                      <button
                        onClick={() => setActiveTab("customers")}
                        className="rounded-xl bg-blue-50 p-5 text-left hover:bg-blue-100"
                      >
                        <Users className="mb-3 text-blue-600" />
                        <p className="font-semibold text-slate-800">
                          Manage Customers
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          View and manage customer accounts
                        </p>
                      </button>

                      <button
                        onClick={() => setActiveTab("providers")}
                        className="rounded-xl bg-purple-50 p-5 text-left hover:bg-purple-100"
                      >
                        <UserRoundCheck className="mb-3 text-purple-600" />
                        <p className="font-semibold text-slate-800">
                          Manage Providers
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          View and manage service providers
                        </p>
                      </button>

                      <button
                        onClick={() => setActiveTab("bookings")}
                        className="rounded-xl bg-green-50 p-5 text-left hover:bg-green-100"
                      >
                        <CalendarDays className="mb-3 text-green-600" />
                        <p className="font-semibold text-slate-800">
                          Manage Bookings
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Track all customer bookings
                        </p>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* CUSTOMERS */}
              {activeTab === "customers" && (
                <div className="space-y-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-lg font-bold">All Customers</h2>
                      <p className="text-sm text-slate-500">
                        {customers.length} customers found
                      </p>
                    </div>

                    <div className="relative">
                      <Search
                        size={18}
                        className="absolute left-3 top-3 text-slate-400"
                      />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search customers..."
                        className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 outline-none focus:border-blue-500 sm:w-72"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Phone</th>
                          <th className="p-4">Joined</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {customers.map((customer) => (
                          <tr key={customer._id} className="border-t">
                            <td className="p-4">
                              <p className="font-semibold">
                                {customer.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {customer.email}
                              </p>
                            </td>
                            <td className="p-4">{customer.phone || "N/A"}</td>
                            <td className="p-4">
                              {formatDate(customer.createdAt)}
                            </td>
                            <td className="p-4">
                              <StatusBadge
                                status={customer.isActive ? "active" : "inactive"}
                              />
                            </td>
                            <td className="p-4">
                              <button
                                onClick={() =>
                                  toggleUserStatus(
                                    customer._id,
                                    customer.isActive
                                  )
                                }
                                className="rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-slate-50"
                              >
                                {customer.isActive ? "Deactivate" : "Activate"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {customers.length === 0 && (
                      <p className="p-8 text-center text-slate-500">
                        No customers found.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* PROVIDERS */}
              {activeTab === "providers" && (
                <div className="space-y-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-lg font-bold">All Providers</h2>
                      <p className="text-sm text-slate-500">
                        {providers.length} providers found
                      </p>
                    </div>

                    <div className="relative">
                      <Search
                        size={18}
                        className="absolute left-3 top-3 text-slate-400"
                      />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search providers..."
                        className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 outline-none focus:border-blue-500 sm:w-72"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="p-4">Provider</th>
                          <th className="p-4">Phone</th>
                          <th className="p-4">Joined</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {providers.map((provider) => (
                          <tr key={provider._id} className="border-t">
                            <td className="p-4">
                              <p className="font-semibold">
                                {provider.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {provider.email}
                              </p>
                            </td>
                            <td className="p-4">{provider.phone || "N/A"}</td>
                            <td className="p-4">
                              {formatDate(provider.createdAt)}
                            </td>
                            <td className="p-4">
                              <StatusBadge
                                status={provider.isActive ? "active" : "inactive"}
                              />
                            </td>
                            <td className="p-4">
                              <button
                                onClick={() =>
                                  toggleUserStatus(
                                    provider._id,
                                    provider.isActive
                                  )
                                }
                                className="rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-slate-50"
                              >
                                {provider.isActive ? "Deactivate" : "Activate"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {providers.length === 0 && (
                      <p className="p-8 text-center text-slate-500">
                        No providers found.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* SERVICES */}
              {activeTab === "services" && (
                <div className="space-y-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-lg font-bold">Manage Services</h2>
                      <p className="text-sm text-slate-500">
                        {services.length} services found
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search services..."
                        className="rounded-xl border px-4 py-2.5 outline-none focus:border-blue-500"
                      />

                      <button
                        onClick={openAddService}
                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        <Plus size={18} />
                        Add Service
                      </button>
                    </div>
                  </div>

                  {serviceFormOpen && (
                    <form
                      onSubmit={handleServiceSubmit}
                      className="grid gap-4 rounded-2xl border bg-white p-5 sm:grid-cols-2"
                    >
                      <h3 className="font-bold sm:col-span-2">
                        {editingServiceId ? "Edit Service" : "Add New Service"}
                      </h3>

                      <input
                        required
                        placeholder="Service name"
                        value={serviceForm.name}
                        onChange={(e) =>
                          setServiceForm({
                            ...serviceForm,
                            name: e.target.value,
                          })
                        }
                        className="rounded-xl border px-4 py-3"
                      />

                      <select
                        value={serviceForm.category}
                        onChange={(e) =>
                          setServiceForm({
                            ...serviceForm,
                            category: e.target.value,
                          })
                        }
                        className="rounded-xl border px-4 py-3"
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>

                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Price"
                        value={serviceForm.price}
                        onChange={(e) =>
                          setServiceForm({
                            ...serviceForm,
                            price: e.target.value,
                          })
                        }
                        className="rounded-xl border px-4 py-3"
                      />

                      <input
                        placeholder="Image URL (optional)"
                        value={serviceForm.image}
                        onChange={(e) =>
                          setServiceForm({
                            ...serviceForm,
                            image: e.target.value,
                          })
                        }
                        className="rounded-xl border px-4 py-3"
                      />

                      <textarea
                        required
                        placeholder="Service description"
                        value={serviceForm.description}
                        onChange={(e) =>
                          setServiceForm({
                            ...serviceForm,
                            description: e.target.value,
                          })
                        }
                        className="min-h-24 rounded-xl border px-4 py-3 sm:col-span-2"
                      />

                      <div className="flex gap-3 sm:col-span-2">
                        <button
                          type="submit"
                          disabled={savingService}
                          className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60"
                        >
                          {savingService ? "Saving..." : "Save Service"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setServiceFormOpen(false)}
                          className="rounded-xl border px-5 py-2.5 font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {services.map((service) => (
                      <div
                        key={service._id}
                        className="overflow-hidden rounded-2xl border bg-white shadow-sm"
                      >
                        {service.image && (
                          <img
                            src={service.image}
                            alt={service.name}
                            className="h-40 w-full object-cover"
                          />
                        )}

                        <div className="space-y-3 p-5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-bold">{service.name}</h3>
                              <p className="text-xs text-slate-500">
                                {service.category}
                              </p>
                            </div>

                            <StatusBadge
                              status={service.isActive ? "active" : "inactive"}
                            />
                          </div>

                          <p className="line-clamp-2 text-sm text-slate-600">
                            {service.description}
                          </p>

                          <p className="text-lg font-bold text-blue-700">
                            ₹{service.price}
                          </p>

                          <p className="text-xs text-slate-500">
                            Provider: {service.provider?.name || "Admin"}
                          </p>

                          <div className="flex flex-wrap gap-2 border-t pt-3">
                            <button
                              onClick={() => openEditService(service)}
                              className="flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold"
                            >
                              <Pencil size={14} /> Edit
                            </button>

                            <button
                              onClick={() => toggleService(service)}
                              className="flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold"
                            >
                              <Power size={14} />
                              {service.isActive ? "Deactivate" : "Activate"}
                            </button>

                            <button
                              onClick={() => deleteService(service._id)}
                              className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600"
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {services.length === 0 && (
                    <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
                      No services found.
                    </div>
                  )}
                </div>
              )}

              {/* BOOKINGS */}
              {activeTab === "bookings" && (
                <div className="space-y-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-lg font-bold">All Bookings</h2>
                      <p className="text-sm text-slate-500">
                        {bookings.length} bookings found
                      </p>
                    </div>

                    <select
                      value={bookingFilter}
                      onChange={(e) => setBookingFilter(e.target.value)}
                      className="rounded-xl border bg-white px-4 py-2.5"
                    >
                      <option value="">All Statuses</option>
                      {bookingStatuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border bg-white">
                    <table className="w-full min-w-[1000px] text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="p-4">Service</th>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Provider</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Amount</th>
                          <th className="p-4">Payment</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Update</th>
                        </tr>
                      </thead>

                      <tbody>
                        {bookings.map((booking) => (
                          <tr key={booking._id} className="border-t">
                            <td className="p-4 font-semibold">
                              {booking.service?.name || "Deleted service"}
                            </td>
                            <td className="p-4">
                              {booking.customer?.name || "N/A"}
                              <p className="text-xs text-slate-500">
                                {booking.customer?.phone}
                              </p>
                            </td>
                            <td className="p-4">
                              {booking.provider?.name || "Not assigned"}
                            </td>
                            <td className="p-4">
                              {formatDate(booking.bookingDate)}
                            </td>
                            <td className="p-4 font-semibold">
                              ₹{booking.totalAmount}
                            </td>
                            <td className="p-4">
                              <StatusBadge status={booking.paymentStatus} />
                            </td>
                            <td className="p-4">
                              <StatusBadge status={booking.status} />
                            </td>
                            <td className="p-4">
                              <select
                                value={booking.status}
                                onChange={(e) =>
                                  handleBookingStatus(
                                    booking._id,
                                    e.target.value
                                  )
                                }
                                className="rounded-lg border px-2 py-2 text-xs"
                              >
                                {bookingStatuses.map((status) => (
                                  <option key={status} value={status}>
                                    {formatStatus(status)}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {bookings.length === 0 && (
                      <p className="p-8 text-center text-slate-500">
                        No bookings found.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* REPORTS */}
              {activeTab === "reports" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold">Reports & Analytics</h2>
                    <p className="text-sm text-slate-500">
                      Booking trends, revenue and popular services.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border bg-white p-5">
                      <h3 className="mb-5 font-bold">
                        Bookings by Status
                      </h3>

                      {reports?.bookingsByStatus?.length ? (
                        <div className="space-y-4">
                          {reports.bookingsByStatus.map((item) => (
                            <div key={item._id}>
                              <div className="mb-1 flex justify-between text-sm">
                                <span className="capitalize">
                                  {formatStatus(item._id)}
                                </span>
                                <strong>{item.count}</strong>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-blue-600"
                                  style={{
                                    width: `${
                                      (item.count /
                                        Math.max(
                                          ...reports.bookingsByStatus.map(
                                            (x) => x.count
                                          ),
                                          1
                                        )) *
                                      100
                                    }%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          No booking report data available.
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl border bg-white p-5">
                      <h3 className="mb-5 font-bold">Top Services</h3>

                      {reports?.topServices?.length ? (
                        <div className="space-y-4">
                          {reports.topServices.map((item, index) => (
                            <div
                              key={item._id}
                              className="flex items-center justify-between border-b pb-3 last:border-0"
                            >
                              <div className="flex items-center gap-3">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-600">
                                  {index + 1}
                                </span>
                                <span className="font-medium">
                                  {item.serviceName || "Unknown service"}
                                </span>
                              </div>

                              <span className="text-sm text-slate-500">
                                {item.bookingCount} bookings
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          No popular services data available.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border bg-white p-5">
                    <h3 className="mb-4 font-bold">
                      Monthly Revenue
                    </h3>

                    {reports?.monthlyRevenue?.length ? (
                      <div className="space-y-3">
                        {reports.monthlyRevenue.map((item) => (
                          <div
                            key={`${item._id.year}-${item._id.month}`}
                            className="flex items-center justify-between border-b pb-3"
                          >
                            <span className="text-sm text-slate-600">
                              {new Date(
                                item._id.year,
                                item._id.month - 1
                              ).toLocaleDateString("en-IN", {
                                month: "long",
                                year: "numeric",
                              })}
                            </span>

                            <strong>
                              ₹{item.revenue}
                            </strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No paid revenue data available yet.
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border bg-white p-5">
                    <h3 className="mb-2 font-bold">Monthly Bookings</h3>

                    {reports?.monthlyBookings?.length ? (
                      <div className="space-y-3">
                        {reports.monthlyBookings.map((item) => (
                          <div
                            key={`${item._id.year}-${item._id.month}`}
                            className="flex items-center justify-between border-b pb-3"
                          >
                            <span className="text-sm text-slate-600">
                              {new Date(
                                item._id.year,
                                item._id.month - 1
                              ).toLocaleDateString("en-IN", {
                                month: "long",
                                year: "numeric",
                              })}
                            </span>

                            <strong>{item.count} bookings</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No monthly booking data available.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* REVIEWS & RATINGS */}
              {activeTab === "reviews" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Reviews & Ratings
                    </h2>
                    <p className="text-sm text-slate-500">
                      View customer feedback, monitor provider ratings and moderate inappropriate reviews.
                    </p>
                  </div>

                  {/* Provider rating summary */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h3 className="mb-4 font-bold text-slate-900">
                      Provider Ratings
                    </h3>

                    {providerRatings.length > 0 ? (
                      <div className="space-y-3">
                        {providerRatings.map((provider) => (
                          <div
                            key={provider._id}
                            className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"
                          >
                            <div>
                              <p className="font-semibold text-slate-800">
                                {provider.providerName || "Unknown provider"}
                              </p>
                              <p className="text-xs text-slate-500">
                                {provider.providerEmail || ""}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-amber-500">
                                ★ {Number(provider.averageRating || 0).toFixed(1)} / 5
                              </p>
                              <p className="text-xs text-slate-500">
                                {provider.totalReviews || 0} reviews
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No provider ratings available yet.
                      </p>
                    )}
                  </div>

                  {/* Search and status filter */}
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      value={reviewSearch}
                      onChange={(e) => setReviewSearch(e.target.value)}
                      placeholder="Search customer, provider, service or comment..."
                      className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
                    />

                    <select
                      value={reviewFilter}
                      onChange={(e) => setReviewFilter(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5"
                    >
                      <option value="all">All Reviews</option>
                      <option value="visible">Visible</option>
                      <option value="removed">Removed</option>
                    </select>

                    <button
                      type="button"
                      onClick={loadCurrentTab}
                      className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
                    >
                      Refresh
                    </button>
                  </div>

                  {/* Reviews table */}
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[950px] text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Provider</th>
                          <th className="p-4">Service</th>
                          <th className="p-4">Rating</th>
                          <th className="p-4">Comment</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reviews.map((review) => (
                          <tr key={review._id} className="border-t border-slate-100">
                            <td className="p-4">
                              <p className="font-semibold">
                                {review.customer?.name || "Unknown"}
                              </p>
                              <p className="text-xs text-slate-500">
                                {review.customer?.email || ""}
                              </p>
                            </td>
                            <td className="p-4">
                              {review.provider?.name || "Unknown"}
                            </td>
                            <td className="p-4">
                              {review.service?.name || "Unknown"}
                            </td>
                            <td className="whitespace-nowrap p-4 text-amber-500">
                              {"★".repeat(Number(review.rating) || 0)}
                              <span className="text-slate-300">
                                {"☆".repeat(5 - (Number(review.rating) || 0))}
                              </span>
                              <span className="ml-1 text-slate-600">
                                ({review.rating}/5)
                              </span>
                            </td>
                            <td className="max-w-xs p-4 text-slate-600">
                              <p className="whitespace-normal break-words">
                                {review.comment || "No comment"}
                              </p>
                            </td>
                            <td className="whitespace-nowrap p-4">
                              {formatDate(review.createdAt)}
                            </td>
                            <td className="p-4">
                              <StatusBadge status={review.status} />
                            </td>
                            <td className="p-4">
                              {review.status === "visible" ? (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveReview(review._id)}
                                  className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 size={14} />
                                  Remove
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">
                                  Removed
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {reviews.length === 0 && (
                      <p className="p-8 text-center text-slate-500">
                        No reviews found.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
