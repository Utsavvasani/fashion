"use client";

import React from "react";
import { CurrencyProvider } from "./CurrencyContext";
import { CartProvider } from "./CartContext";
import { WishlistProvider } from "./WishlistContext";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <CurrencyProvider>
      <WishlistProvider>
        <CartProvider>{children}</CartProvider>
      </WishlistProvider>
    </CurrencyProvider>
  );
}
