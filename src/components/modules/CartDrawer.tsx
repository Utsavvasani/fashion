"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth, useCart, useCurrency } from "@/hooks";
import { CloseIcon } from "@/components/ui/Icons";
import { FashionArtwork } from "@/components/ui/FashionArtwork";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    subtotalInr,
  } = useCart();
  const { format } = useCurrency();
  const {
    user,
    isAuthenticated,
    sendVerificationOtp,
    verifyOtp,
    refreshProfile,
  } = useAuth();

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState("");
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "verify" | "auth">(
    "cart"
  );
  const [phoneInput, setPhoneInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [demoOtpHint, setDemoOtpHint] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const submitOrderToDb = async () => {
    setBusy(true);
    setCheckoutError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          title: i.product.title,
          designer: i.product.designer,
          quantity: i.quantity,
          priceInr: i.product.priceInr,
        })),
        totalInr: subtotalInr,
      }),
    });

    const data = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      if (data.requiresVerification) {
        setPhoneInput(user?.phone || "");
        setCheckoutStep("verify");
        return;
      }
      setCheckoutError(data.error || "Unable to place order");
      return;
    }

    setPlacedOrderNumber(data.order?.orderNumber || "");
    await refreshProfile();
    setOrderPlaced(true);
    setCheckoutStep("cart");
    setTimeout(() => {
      clearCart();
      setOrderPlaced(false);
      setPlacedOrderNumber("");
      closeCart();
    }, 2800);
  };

  const handleProceedCheckout = async () => {
    setCheckoutError("");
    if (!isAuthenticated || !user) {
      setCheckoutStep("auth");
      return;
    }

    // Enforce Email & Mobile OTP verification before ordering
    if (!user.isVerified || !user.isPhoneVerified) {
      setPhoneInput(user.phone || "");
      setCheckoutStep("verify");
      return;
    }

    await submitOrderToDb();
  };

  const handleSendOtp = async () => {
    setCheckoutError("");
    setBusy(true);
    const res = await sendVerificationOtp(phoneInput || user?.phone);
    setBusy(false);
    if (!res.ok) {
      setCheckoutError(res.error || "Failed to send OTP");
      return;
    }
    setOtpSent(true);
    if (res.demoOtp) setDemoOtpHint(res.demoOtp);
  };

  const handleVerifyAndOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError("");
    setBusy(true);
    const vRes = await verifyOtp(otpCode, phoneInput || user?.phone);
    if (!vRes.ok) {
      setBusy(false);
      setCheckoutError(vRes.error || "Invalid OTP");
      return;
    }
    setOtpSent(false);
    setOtpCode("");
    setDemoOtpHint("");
    await submitOrderToDb();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/45" onClick={closeCart} />

      <div className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#e6e0d8] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-[0.2em] uppercase text-[#1a1a1a]">
              {checkoutStep === "verify"
                ? "Verify Email & Mobile"
                : "Shopping Bag"}
            </h2>
            <p className="text-[11px] text-[#6e6a66] mt-0.5">
              {checkoutStep === "verify"
                ? "Required one-time verification before placing your order"
                : "Complimentary global shipping on orders over $300"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckoutStep("cart");
              closeCart();
            }}
            className="p-1 text-[#333333] hover:text-[#b5451b] cursor-pointer"
            aria-label="Close bag"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orderPlaced ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-[#2e5a44] text-white flex items-center justify-center text-lg mb-4">
                ✓
              </div>
              <h3 className="text-base font-medium text-[#1a1a1a]">
                Order Confirmed {placedOrderNumber ? `#${placedOrderNumber}` : ""}
              </h3>
              <p className="text-xs text-[#6e6a66] mt-2 max-w-xs">
                Thank you for shopping with Aza Fashions. Your order is now live in your account and our atelier concierge.
              </p>
            </div>
          ) : checkoutStep === "auth" ? (
            <div className="py-10 text-center space-y-4">
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#b5451b]">
                SIGN IN REQUIRED
              </span>
              <h3 className="font-editorial text-2xl text-[#1a1a1a]">
                Sign In to Place Your Order
              </h3>
              <p className="text-xs font-light text-[#666666] max-w-xs mx-auto leading-relaxed">
                Please sign in or register with your email first. We will verify your email &amp; mobile via OTP before confirming your order.
              </p>
              <div className="pt-2 flex flex-col gap-2.5">
                <Link
                  href="/login"
                  onClick={() => {
                    setCheckoutStep("cart");
                    closeCart();
                  }}
                  className="bg-[#b5451b] hover:bg-[#963612] text-white text-xs uppercase tracking-[0.18em] py-3.5 transition-colors"
                >
                  Sign In / Register
                </Link>
                <button
                  type="button"
                  onClick={() => setCheckoutStep("cart")}
                  className="text-xs underline text-[#666666] cursor-pointer"
                >
                  Back to Bag
                </button>
              </div>
            </div>
          ) : checkoutStep === "verify" ? (
            <form onSubmit={handleVerifyAndOrder} className="space-y-4 py-4">
              <div className="bg-[#fbf4f0] border border-[#f0dfd5] p-4 text-xs font-light text-[#333333] leading-relaxed">
                Before your first order, we verify both your{" "}
                <strong>email ({user?.email})</strong> and{" "}
                <strong>mobile number</strong> via a 6-digit OTP.
              </div>

              {checkoutError && (
                <div className="bg-[#fdf2f0] border border-[#f5c2b8] text-[#b5451b] px-3 py-2 text-xs">
                  {checkoutError}
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+91 98200 11223"
                  className="w-full border border-[#dcdcdc] px-3 py-2.5 text-xs font-light focus:outline-none focus:border-[#b5451b]"
                />
              </div>

              {!otpSent ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSendOtp}
                  className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs uppercase tracking-[0.18em] py-3.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {busy ? "Sending OTP..." : "Send OTP to Email"}
                </button>
              ) : (
                <>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                      Enter 6-Digit Email OTP
                    </label>
                    <input
                      type="text"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full border border-[#dcdcdc] px-3 py-2.5 text-xs font-light tracking-[0.25em] focus:outline-none focus:border-[#b5451b]"
                    />
                    {demoOtpHint && (
                      <p className="text-[11px] text-[#2e5a44] mt-1.5">
                        Test OTP (no SMTP key set): <strong>{demoOtpHint}</strong>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs uppercase tracking-[0.18em] py-3.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {busy ? "Verifying & Ordering..." : "Verify & Place Order"}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setCheckoutStep("cart")}
                className="w-full text-center text-xs underline text-[#666666] cursor-pointer pt-2"
              >
                Back to Bag
              </button>
            </form>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-sm font-medium text-[#1a1a1a]">
                Your shopping bag is empty
              </p>
              <p className="text-xs text-[#6e6a66] mt-1.5 max-w-xs">
                Discover curated couture lehengas, sarees, and designer menswear.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-6 bg-[#1a1a1a] text-white text-[11px] font-normal tracking-[0.18em] uppercase px-6 py-3 hover:bg-[#b5451b] transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.size}`}
                className="flex gap-4 pb-5 border-b border-[#f0ebe4]"
              >
                <Link
                  href={`/products/${item.product.slug}`}
                  onClick={closeCart}
                  className="w-20 h-28 shrink-0 overflow-hidden border border-[#e6e0d8]"
                >
                  <FashionArtwork
                    palette={item.product.palette}
                    patternType={item.product.patternType}
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1a1a1a]">
                        {item.product.designer}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id, item.size)}
                        className="text-[10px] text-[#666666] hover:text-[#b5451b] underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="text-xs text-[#4a4642] mt-0.5 line-clamp-1">
                      {item.product.title}
                    </p>
                    <p className="text-[11px] text-[#6e6a66] mt-1">
                      Size: <span className="font-medium text-[#1a1a1a]">{item.size}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-[#e6e0d8]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.size,
                            item.quantity - 1
                          )
                        }
                        className="px-2.5 py-1 text-xs hover:bg-[#faf8f5] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-2.5 py-1 text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.size,
                            item.quantity + 1
                          )
                        }
                        className="px-2.5 py-1 text-xs hover:bg-[#faf8f5] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-xs font-semibold text-[#1a1a1a]">
                      {format(item.product.priceInr * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && !orderPlaced && checkoutStep === "cart" && (
          <div className="p-6 border-t border-[#e6e0d8] bg-[#faf8f5]">
            {checkoutError && (
              <p className="text-xs text-[#b5451b] mb-3">{checkoutError}</p>
            )}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#6e6a66] uppercase tracking-wider">
                Estimated Subtotal
              </span>
              <span className="text-base font-semibold text-[#1a1a1a]">
                {format(subtotalInr)}
              </span>
            </div>
            <p className="text-[11px] text-[#6e6a66] mb-4">
              Taxes and duties calculated at checkout.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={handleProceedCheckout}
              className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.2em] uppercase py-4 transition-colors cursor-pointer disabled:opacity-50"
            >
              {busy ? "Processing..." : "Proceed to Checkout"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
