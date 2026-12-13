
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "customer",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await register(form);

      const email =
        response?.email ||
        response?.data?.email ||
        form.email.trim().toLowerCase();

      navigate("/verify-email", {
        state: { email },
      });
    } catch (err) {
      const responseData = err.response?.data;

      // If account exists but is not verified,
      // allow the user to continue to OTP verification.
      if (responseData?.requiresVerification) {
        navigate("/verify-email", {
          state: {
            email: responseData.email || form.email,
          },
        });
        return;
      }

      setError(
        responseData?.message || "Registration failed"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow"
      >
        <h1 className="text-3xl font-bold">Create account</h1>

        <p className="text-sm text-slate-500">
          Register with Local Connect to book or provide home services.
        </p>

        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-red-700">
            {error}
          </p>
        )}

        <input
          name="name"
          placeholder="Full name"
          autoComplete="name"
          required
          maxLength={100}
          value={form.name}
          onChange={updateField}
          className="w-full rounded-lg border p-3"
        />

        <input
          name="email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          required
          value={form.email}
          onChange={updateField}
          className="w-full rounded-lg border p-3"
        />

        <input
          name="phone"
          type="tel"
          placeholder="Phone number (optional)"
          autoComplete="tel"
          value={form.phone}
          onChange={updateField}
          className="w-full rounded-lg border p-3"
        />

        <div>
          <label
            htmlFor="role"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Register As
          </label>

          <select
            id="role"
            name="role"
            value={form.role}
            onChange={updateField}
            className="w-full rounded-lg border border-gray-300 p-3"
          >
            <option value="customer">Customer</option>
            <option value="provider">Service Provider</option>
          </select>
        </div>

        <input
          name="password"
          type="password"
          placeholder="Password (minimum 8 characters)"
          autoComplete="new-password"
          minLength={8}
          required
          value={form.password}
          onChange={updateField}
          className="w-full rounded-lg border p-3"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white disabled:opacity-50"
        >
          {submitting ? "Creating account..." : "Register"}
        </button>

        <p className="text-sm">
          Already registered?{" "}
          <Link to="/login" className="text-blue-700">
            Login
          </Link>
        </p>
      </form>
    </main>
  );
}
