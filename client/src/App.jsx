
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Bookings from "./pages/customer/Bookings";
import Home from "./pages/Home";
import ProviderDashboard from "./pages/provider/Dashboard";
import CustomerDashboard from "./pages/customer/Dashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import VerifyEmail from "./pages/VerifyEmail";

import ForgotPassword from "./pages/ForgotPassword";
import VerifyResetOTP from "./pages/VerifyResetOTP";
import ResetPassword from "./pages/ResetPassword";

function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-8">Loading account...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function Dashboard({ title }) {
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      window.location.assign("/login");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <h1 className="text-3xl font-bold">{title}</h1>

      <p className="mt-3">Welcome, {user?.name}</p>
      <p className="mt-2 text-slate-600">
        Role: {user?.role}
      </p>

      <button
        onClick={handleLogout}
        className="mt-6 rounded-lg bg-red-600 px-5 py-3 text-white"
      >
        Logout
      </button>
    </main>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/services" element={<Services />} />
      <Route path="/services/:id" element={<ServiceDetail />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

       
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-reset-otp" element={<VerifyResetOTP />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route
        path="/customer/bookings"
        element={
          <ProtectedRoute roles={["customer"]}>
            <Bookings />
          </ProtectedRoute>
        }
      />
                <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute roles={["customer"]}>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />

            <Route
            path="/provider/dashboard"
            element={
              <ProtectedRoute roles={["provider"]}>
                <ProviderDashboard />
              </ProtectedRoute>
            }
          />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute roles={["admin"]}>
            <Dashboard title="Admin Dashboard" />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
