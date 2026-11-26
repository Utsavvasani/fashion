"use client";

import React, { createContext, useContext } from "react";
import { UserAddress, UserProfile } from "@/types";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (identifier: string, name?: string) => void;
  register: (name: string, email: string, phone: string) => void;
  logout: () => void;
  updateProfile: (
    updates: Partial<Pick<UserProfile, "name" | "email" | "phone" | "preferredSize">>
  ) => void;
  addAddress: (address: Omit<UserAddress, "id">) => void;
  removeAddress: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEFAULT_ORDERS = [
  {
    id: "AZA-98421",
    date: "14 Nov 2026",
    status: "Delivered" as const,
    itemsCount: 1,
    title: "Ivory & Champagne Pre-Draped Concept Saree",
    designer: "Tarun Tahiliani",
    totalInr: 138000,
  },
  {
    id: "AZA-99104",
    date: "22 Nov 2026",
    status: "In Production" as const,
    itemsCount: 1,
    title: "Crimson Velvet & Antique Zardozi Bridal Lehenga Set",
    designer: "Seema Gujral",
    totalInr: 245000,
  },
];

const DEFAULT_ADDRESSES: UserAddress[] = [
  {
    id: "addr-1",
    label: "Home",
    fullName: "Aarohi Mehta",
    phone: "+91 98200 11223",
    line1: "402 Sea Breeze Apartments, Worli Sea Face",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400018",
    isDefault: true,
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useLocalStorage<UserProfile | null>("aza_user", null);

  const login = (identifier: string, name?: string) => {
    const isPhone = /^\+?\d[\d\s-]{7,}$/.test(identifier.trim());
    setUser({
      id: "u-1",
      name: name?.trim() || "Aarohi Mehta",
      email: isPhone ? "aarohi.mehta@example.com" : identifier.trim(),
      phone: isPhone ? identifier.trim() : "+91 98200 11223",
      preferredSize: "M",
      azaCashInr: 2500,
      walletInr: 5000,
      addresses: DEFAULT_ADDRESSES,
      orders: DEFAULT_ORDERS,
    });
  };

  const register = (name: string, email: string, phone: string) => {
    setUser({
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      preferredSize: "M",
      azaCashInr: 1000, // Welcome bonus
      walletInr: 0,
      addresses: [],
      orders: [],
    });
  };

  const logout = () => setUser(null);

  const updateProfile = (
    updates: Partial<Pick<UserProfile, "name" | "email" | "phone" | "preferredSize">>
  ) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const addAddress = (address: Omit<UserAddress, "id">) => {
    setUser((prev) => {
      if (!prev) return prev;
      const newAddr: UserAddress = {
        ...address,
        id: `addr-${Date.now()}`,
      };
      return {
        ...prev,
        addresses: [...prev.addresses, newAddr],
      };
    });
  };

  const removeAddress = (id: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        addresses: prev.addresses.filter((a) => a.id !== id),
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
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
