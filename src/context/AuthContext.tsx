"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { UserAddress, UserProfile } from "@/types";

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface OtpSendResult {
  ok: boolean;
  demoOtp?: string;
  error?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshProfile: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (
    name: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (
    updates: Partial<Pick<UserProfile, "name" | "phone" | "preferredSize">>
  ) => Promise<void>;
  sendVerificationOtp: (phone?: string) => Promise<OtpSendResult>;
  verifyOtp: (otp: string, phone?: string) => Promise<AuthResult>;
  addAddress: (address: Omit<UserAddress, "id">) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      }
    } catch {
      // Ignore network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setUser(data.user || null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || "Invalid email or password" };
    }
    await refreshProfile();
    return { ok: true };
  };

  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string
  ): Promise<AuthResult> => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || "Registration failed" };
    }
    setUser(data.user);
    return { ok: true };
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  const updateProfile = async (
    updates: Partial<Pick<UserProfile, "name" | "phone" | "preferredSize">>
  ) => {
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    }
  };

  const sendVerificationOtp = async (phone?: string): Promise<OtpSendResult> => {
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || "Failed to send OTP" };
    }
    return { ok: true, demoOtp: data.demoOtp };
  };

  const verifyOtp = async (otp: string, phone?: string): Promise<AuthResult> => {
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otp, phone }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || "Invalid OTP" };
    }
    setUser(data.user);
    return { ok: true };
  };

  const addAddress = async (address: Omit<UserAddress, "id">) => {
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(address),
    });
    if (res.ok) {
      await refreshProfile();
    }
  };

  const removeAddress = async (id: string) => {
    const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshProfile();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        refreshProfile,
        login,
        register,
        logout,
        updateProfile,
        sendVerificationOtp,
        verifyOtp,
        addAddress,
        removeAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
