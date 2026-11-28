"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth, useCart, useCurrency } from "@/hooks";
import { OrderAddressSnapshot } from "@/types";
import { CloseIcon } from "@/components/ui/Icons";
import { FashionArtwork } from "@/components/ui/FashionArtwork";

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: () => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const EMPTY_ADDR: OrderAddressSnapshot = {
  fullName: "",
  phone: "",
  line1: "",
  city: "",
  state: "",
  pincode: "",
};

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
  const [checkoutStep, setCheckoutStep] = useState<
    "cart" | "auth" | "verify" | "address"
  >("cart");
  const [phoneInput, setPhoneInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [demoOtpHint, setDemoOtpHint] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [busy, setBusy] = useState(false);

  // Shipping & Billing Address State
  const [shipping, setShipping] = useState<OrderAddressSnapshot>(EMPTY_ADDR);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billing, setBilling] = useState<OrderAddressSnapshot>(EMPTY_ADDR);
  const [paymentMode, setPaymentMode] = useState<"full" | "deposit">("full");

  if (!isOpen) return null;

  const payableInr =
    paymentMode === "deposit" && subtotalInr > 50000 ? 50000 : subtotalInr;

  const initAddressStep = () => {
    const def =
      user?.addresses.find((a) => a.isDefault) || user?.addresses[0];
    if (def) {
      setShipping({
        fullName: def.fullName,
        phone: def.phone,
        line1: def.line1,
        city: def.city,
        state: def.state,
        pincode: def.pincode,
      });
    } else if (user) {
      setShipping({
        ...EMPTY_ADDR,
        fullName: user.name,
        phone: user.phone,
      });
    }
    setCheckoutStep("address");
  };

  const submitOrderToDb = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setCheckoutError("");

    const finalBilling = sameAsShipping ? shipping : billing;
    const itemPayload = items.map((i) => ({
      slug: i.product.slug,
      quantity: i.quantity,
    }));

    // 1. Load Razorpay Checkout script
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      setBusy(false);
      setCheckoutError("Unable to load Razorpay Checkout. Check your connection.");
      return;
    }

    // 2. Create authoritative Razorpay order on server
    const createRes = await fetch("/api/payments/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: itemPayload, paymentMode }),
    });

    const createData = await createRes.json().catch(() => ({}));
    if (!createRes.ok) {
      setBusy(false);
      if (createData.requiresVerification) {
        setPhoneInput(user?.phone || "");
        setCheckoutStep("verify");
        return;
      }
      setCheckoutError(createData.error || "Unable to initiate payment");
      return;
    }

    // 3. Open Razorpay Checkout Modal
    const rzp = new window.Razorpay({
      key: createData.keyId,
      amount: createData.amount,
      currency: createData.currency || "INR",
      name: "Aza Fashions",
      description: `Couture Order (${items.length} item${items.length > 1 ? "s" : ""})`,
      order_id: createData.orderId,
      prefill: {
        name: shipping.fullName || user?.name || "",
        email: user?.email || "",
        contact: shipping.phone || user?.phone || "",
      },
      theme: {
        color: "#b5451b",
      },
      config: {
        display: {
          blocks: {
            upi_block: {
              name: "Pay via UPI / QR Code",
              instruments: [
                {
                  method: "upi",
                  flows: ["qr", "intent", "collect"],
                },
              ],
            },
            other_block: {
              name: "Cards, Netbanking & Wallets",
              instruments: [
                { method: "card" },
                { method: "netbanking" },
                { method: "wallet" },
              ],
            },
          },
          sequence:
            payableInr <= 100000
              ? ["block.upi_block", "block.other_block"]
              : ["block.other_block"],
          preferences: {
            show_default_blocks: payableInr <= 100000,
          },
        },
      },
      modal: {
        ondismiss: () => {
          setBusy(false);
        },
      },
      handler: async (response: RazorpaySuccessResponse) => {
        // 4. Cryptographically verify signature & record order in Supabase
        const verifyRes = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            items: itemPayload,
            paymentMode,
            shippingAddress: shipping,
            billingAddress: finalBilling,
          }),
        });

        const verifyData = await verifyRes.json().catch(() => ({}));
        setBusy(false);

        if (!verifyRes.ok) {
          setCheckoutError(
            verifyData.error || "Payment verification failed. Contact support."
          );
          return;
        }

        setPlacedOrderNumber(verifyData.order?.orderNumber || "");
        await refreshProfile();
        setOrderPlaced(true);
        setCheckoutStep("cart");
        setTimeout(() => {
          clearCart();
          setOrderPlaced(false);
          setPlacedOrderNumber("");
          closeCart();
        }, 2800);
      },
    });

    rzp.on("payment.failed", () => {
      setBusy(false);
      setCheckoutError("Payment failed or was cancelled. Please try again.");
    });

    rzp.open();
  };

  const handleProceedCheckout = () => {
    setCheckoutError("");
    if (!isAuthenticated || !user) {
      setCheckoutStep("auth");
      return;
    }

    if (!user.isVerified || !user.isPhoneVerified) {
      setPhoneInput(user.phone || "");
      setCheckoutStep("verify");
      return;
    }

    initAddressStep();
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

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError("");
    setBusy(true);
    const vRes = await verifyOtp(otpCode, phoneInput || user?.phone);
    setBusy(false);
    if (!vRes.ok) {
      setCheckoutError(vRes.error || "Invalid OTP");
      return;
    }
    setOtpSent(false);
    setOtpCode("");
    setDemoOtpHint("");
    initAddressStep();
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
                : checkoutStep === "address"
                ? "Shipping & Billing"
                : "Shopping Bag"}
            </h2>
            <p className="text-[11px] text-[#6e6a66] mt-0.5">
              {checkoutStep === "verify"
                ? "Required one-time verification before placing your order"
                : checkoutStep === "address"
                ? "Enter delivery & billing details"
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
                Thank you for shopping with Aza Fashions. Your order &amp; addresses have been saved and emailed to you.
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
            <form onSubmit={handleVerifyOtp} className="space-y-4 py-4">
              <div className="bg-[#fbf4f0] border border-[#f0dfd5] p-4 text-xs font-light text-[#333333] leading-relaxed">
                Before ordering, we verify both your{" "}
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
                        Test OTP: <strong>{demoOtpHint}</strong>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs uppercase tracking-[0.18em] py-3.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {busy ? "Verifying..." : "Verify & Continue to Address"}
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
          ) : checkoutStep === "address" ? (
            <form onSubmit={submitOrderToDb} className="space-y-4">
              {checkoutError && (
                <div className="bg-[#fdf2f0] border border-[#f5c2b8] text-[#b5451b] px-3 py-2 text-xs">
                  {checkoutError}
                </div>
              )}

              {/* Saved Addresses Quick Pick */}
              {user && user.addresses.length > 0 && (
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1.5">
                    Use Saved Address
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {user.addresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setShipping({
                            fullName: a.fullName,
                            phone: a.phone,
                            line1: a.line1,
                            city: a.city,
                            state: a.state,
                            pincode: a.pincode,
                          })
                        }
                        className="px-2.5 py-1 text-[11px] border border-[#dcdcdc] bg-[#faf8f5] hover:border-[#b5451b] cursor-pointer"
                      >
                        {a.label} ({a.city})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Shipping Address */}
              <div className="space-y-2.5">
                <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#1a1a1a]">
                  Shipping Address
                </h4>
                <input
                  type="text"
                  required
                  value={shipping.fullName}
                  onChange={(e) =>
                    setShipping({ ...shipping, fullName: e.target.value })
                  }
                  placeholder="Recipient Full Name"
                  className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
                <input
                  type="tel"
                  required
                  value={shipping.phone}
                  onChange={(e) =>
                    setShipping({ ...shipping, phone: e.target.value })
                  }
                  placeholder="Mobile Number"
                  className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
                <input
                  type="text"
                  required
                  value={shipping.line1}
                  onChange={(e) =>
                    setShipping({ ...shipping, line1: e.target.value })
                  }
                  placeholder="Street Address, Flat / Building"
                  className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={shipping.city}
                    onChange={(e) =>
                      setShipping({ ...shipping, city: e.target.value })
                    }
                    placeholder="City"
                    className="border border-[#dcdcdc] px-2.5 py-2 text-xs font-light"
                  />
                  <input
                    type="text"
                    required
                    value={shipping.state}
                    onChange={(e) =>
                      setShipping({ ...shipping, state: e.target.value })
                    }
                    placeholder="State"
                    className="border border-[#dcdcdc] px-2.5 py-2 text-xs font-light"
                  />
                  <input
                    type="text"
                    required
                    value={shipping.pincode}
                    onChange={(e) =>
                      setShipping({ ...shipping, pincode: e.target.value })
                    }
                    placeholder="Pincode"
                    className="border border-[#dcdcdc] px-2.5 py-2 text-xs font-light"
                  />
                </div>
              </div>

              {/* Same as Shipping Toggle */}
              <label className="flex items-center gap-2 text-xs font-light text-[#333333] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsShipping}
                  onChange={(e) => setSameAsShipping(e.target.checked)}
                  className="accent-[#b5451b]"
                />
                Billing address is same as shipping address
              </label>

              {/* Separate Billing Address */}
              {!sameAsShipping && (
                <div className="space-y-2.5 pt-2 border-t border-[#ececec]">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#1a1a1a]">
                    Billing Address
                  </h4>
                  <input
                    type="text"
                    required
                    value={billing.fullName}
                    onChange={(e) =>
                      setBilling({ ...billing, fullName: e.target.value })
                    }
                    placeholder="Billing Name / Company"
                    className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                  />
                  <input
                    type="tel"
                    required
                    value={billing.phone}
                    onChange={(e) =>
                      setBilling({ ...billing, phone: e.target.value })
                    }
                    placeholder="Billing Phone"
                    className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                  />
                  <input
                    type="text"
                    required
                    value={billing.line1}
                    onChange={(e) =>
                      setBilling({ ...billing, line1: e.target.value })
                    }
                    placeholder="Billing Street Address"
                    className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={billing.city}
                      onChange={(e) =>
                        setBilling({ ...billing, city: e.target.value })
                      }
                      placeholder="City"
                      className="border border-[#dcdcdc] px-2.5 py-2 text-xs font-light"
                    />
                    <input
                      type="text"
                      required
                      value={billing.state}
                      onChange={(e) =>
                        setBilling({ ...billing, state: e.target.value })
                      }
                      placeholder="State"
                      className="border border-[#dcdcdc] px-2.5 py-2 text-xs font-light"
                    />
                    <input
                      type="text"
                      required
                      value={billing.pincode}
                      onChange={(e) =>
                        setBilling({ ...billing, pincode: e.target.value })
                      }
                      placeholder="Pincode"
                      className="border border-[#dcdcdc] px-2.5 py-2 text-xs font-light"
                    />
                  </div>
                </div>
              )}

              {subtotalInr > 100000 && (
                <div className="border border-[#f0dfd5] bg-[#fbf4f0] p-3.5 space-y-2 text-xs">
                  <p className="text-[11px] font-medium text-[#b5451b]">
                    Order exceeds ₹1,00,000 UPI / Test Mode limit
                  </p>
                  <label className="flex items-start gap-2 font-light text-[#333333] cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={paymentMode === "deposit"}
                      onChange={() => setPaymentMode("deposit")}
                      className="accent-[#b5451b] mt-0.5"
                    />
                    <span>
                      <strong>Pay ₹50,000 Booking Deposit</strong> (Supports UPI QR, GPay, PhonePe &amp; Test Mode)
                    </span>
                  </label>
                  <label className="flex items-start gap-2 font-light text-[#333333] cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={paymentMode === "full"}
                      onChange={() => setPaymentMode("full")}
                      className="accent-[#b5451b] mt-0.5"
                    />
                    <span>
                      <strong>Pay Full Amount ({format(subtotalInr)})</strong> (Cards / Netbanking only)
                    </span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs uppercase tracking-[0.18em] py-3.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy
                  ? "Opening Razorpay..."
                  : `Pay Securely with Razorpay (${format(payableInr)})`}
              </button>

              <p className="text-[10px] text-center text-[#666666] font-light">
                Supports UPI QR • GPay • PhonePe • Paytm • Cards • Netbanking
              </p>

              <button
                type="button"
                onClick={() => setCheckoutStep("cart")}
                className="w-full text-center text-xs underline text-[#666666] cursor-pointer"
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
