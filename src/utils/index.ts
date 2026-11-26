import { CurrencyCode, CurrencyConfig } from "@/types";

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: "INR", symbol: "₹", rate: 1, label: "INR (₹)" },
  USD: { code: "USD", symbol: "$", rate: 0.012, label: "USD ($)" },
  GBP: { code: "GBP", symbol: "£", rate: 0.0095, label: "GBP (£)" },
  AED: { code: "AED", symbol: "AED ", rate: 0.044, label: "AED" },
};

export const formatPrice = (
  priceInr: number,
  currency: CurrencyCode = "INR"
): string => {
  const config = CURRENCIES[currency] || CURRENCIES.INR;
  const converted = Math.round(priceInr * config.rate);

  if (currency === "INR") {
    return `${config.symbol}${converted.toLocaleString("en-IN")}`;
  }
  return `${config.symbol}${converted.toLocaleString("en-US")}`;
};

export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(" ");
};
