"use client";

import React, { createContext, useContext } from "react";
import { CurrencyCode } from "@/types";
import { formatPrice } from "@/utils";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  format: (priceInr: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useLocalStorage<CurrencyCode>("aza_currency", "INR");

  const format = (priceInr: number) => formatPrice(priceInr, currency);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
