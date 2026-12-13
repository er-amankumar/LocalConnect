
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  async function register(formData) {
    const { data } = await api.post("/auth/register", formData);
    setUser(null);
    return data;
  }

  async function verifyEmail(email, otp) {
    const { data } = await api.post("/auth/verify-email", {
      email,
      otp,
    });
    return data;
  }

  async function resendOTP(email) {
    const { data } = await api.post("/auth/resend-otp", {
      email,
    });
    return data;
  }

  async function forgotPassword(email) {
    console.log("Forgot password function called:", email);

    const { data } = await api.post("/auth/forgot-password", {
      email,
    });

    return data;
  }

  async function verifyResetOTP(email, otp) {
    const { data } = await api.post("/auth/verify-reset-otp", {
      email,
      otp,
    });

    return data;
  }

  async function resetPassword(email, newPassword) {
    const { data } = await api.post("/auth/reset-password", {
      email,
      newPassword,
    });

    return data;
  }

  async function login(credentials) {
    const { data } = await api.post("/auth/login", credentials);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        verifyEmail,
        resendOTP,
        forgotPassword,
        verifyResetOTP,
        resetPassword,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
