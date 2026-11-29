"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, useCurrency } from "@/hooks";
import { UserOrder } from "@/types";
import { OrderDetailModal } from "@/components/modules/OrderDetailModal";

type AccountTab = "profile" | "orders" | "wallet" | "addresses";

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as AccountTab) || "profile";

  const {
    user,
    isAuthenticated,
    logout,
    updateProfile,
    sendVerificationOtp,
    verifyOtp,
    addAddress,
    removeAddress,
  } = useAuth();
  const { format } = useCurrency();

  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
  const [selectedOrder, setSelectedOrder] = useState<UserOrder | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  // OTP Verification state on Account page
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [demoOtpHint, setDemoOtpHint] = useState("");
  const [otpError, setOtpError] = useState("");

  // Editable Profile State
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [preferredSize, setPreferredSize] = useState(user?.preferredSize || "M");

  // New Address Form
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrType, setAddrType] = useState<"shipping" | "billing" | "both">("both");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPin, setAddrPin] = useState("");

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-20 text-center">
        <span className="text-[10px] tracking-[0.25em] uppercase text-[#b5451b]">
          MY ACCOUNT
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-2">
          Sign In to View Your Profile
        </h1>
        <p className="text-xs font-light text-[#666666] mt-2 max-w-md mx-auto">
          Access your orders, Aza Cash balance, saved addresses, and custom couture measurements.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.18em] uppercase px-8 py-3.5 transition-colors"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name: name || user.name,
      phone: phone || user.phone,
      preferredSize,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleSendOtp = async () => {
    setOtpError("");
    const res = await sendVerificationOtp(phone || user.phone);
    if (!res.ok) {
      setOtpError(res.error || "Failed to send OTP");
      return;
    }
    setOtpSent(true);
    if (res.demoOtp) setDemoOtpHint(res.demoOtp);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");
    const res = await verifyOtp(otpInput, phone || user.phone);
    if (!res.ok) {
      setOtpError(res.error || "Invalid OTP");
      return;
    }
    setOtpSent(false);
    setOtpInput("");
    setDemoOtpHint("");
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrName.trim() || !addrLine.trim() || !addrCity.trim()) return;
    await addAddress({
      label: addrLabel,
      addressType: addrType,
      fullName: addrName,
      phone: addrPhone || user.phone,
      line1: addrLine,
      city: addrCity,
      state: addrState,
      pincode: addrPin,
    });
    setShowAddAddress(false);
    setAddrName("");
    setAddrPhone("");
    setAddrLine("");
    setAddrCity("");
    setAddrState("");
    setAddrPin("");
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      {/* Header */}
      <div className="border-b border-[#ececec] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#b5451b]">
            MY ACCOUNT
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-1">
            Welcome, {user.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-light text-[#666666] mt-1.5">
            <span>{user.email} • {user.phone}</span>
            <span
              className={`text-[10px] uppercase tracking-wider px-2.5 py-0.5 border ${
                user.isVerified && user.isPhoneVerified
                  ? "border-[#2e5a44] bg-[#eef5f0] text-[#2e5a44]"
                  : "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
              }`}
            >
              {user.isVerified && user.isPhoneVerified ? "✓ Verified" : "Unverified"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="text-xs font-light underline text-[#555555] hover:text-[#b5451b] cursor-pointer self-start sm:self-auto"
        >
          Sign Out
        </button>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 space-y-1">
          {[
            { id: "profile", label: "Account Details" },
            { id: "orders", label: `Orders & Returns (${user.orders.length})` },
            { id: "wallet", label: "Aza Wallet & Aza Cash" },
            { id: "addresses", label: `Saved Addresses (${user.addresses.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id as AccountTab)}
              className={`w-full text-left px-4 py-3 text-xs border-l-2 transition-colors cursor-pointer ${
                activeTab === item.id
                  ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b] font-normal"
                  : "border-transparent text-[#444444] font-light hover:bg-[#faf8f5]"
              }`}
            >
              {item.label}
            </button>
          ))}
          <Link
            href="/products?filter=wishlist"
            className="block w-full text-left px-4 py-3 text-xs border-l-2 border-transparent text-[#444444] font-light hover:bg-[#faf8f5]"
          >
            My Wishlist →
          </Link>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-9">
          {/* 1. Account Details */}
          {activeTab === "profile" && (
            <div className="border border-[#ececec] p-6 sm:p-8 bg-white">
              <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a] mb-6">
                Account Details
              </h2>

              {savedBanner && (
                <div className="mb-5 bg-[#fbf4f0] border border-[#f0dfd5] px-4 py-2.5 text-xs text-[#b5451b]">
                  Profile details updated successfully.
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-5 max-w-xl">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name || user.name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full border border-[#dcdcdc] bg-[#faf8f5] px-3.5 py-2.5 text-xs font-light text-[#666666]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={phone || user.phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                    />
                  </div>
                </div>

                {(!user.isVerified || !user.isPhoneVerified) && (
                  <div className="border border-[#f0dfd5] bg-[#fbf4f0] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#1a1a1a]">
                          Email &amp; Mobile Verification Required for Orders
                        </p>
                        <p className="text-[11px] font-light text-[#666666]">
                          Verify your email and mobile number by sending an OTP to {user.email}.
                        </p>
                      </div>
                      {!otpSent && (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          className="bg-[#b5451b] text-white text-[11px] uppercase tracking-wider px-4 py-2 cursor-pointer"
                        >
                          Send Email OTP
                        </button>
                      )}
                    </div>

                    {otpError && (
                      <p className="text-xs text-[#b5451b]">{otpError}</p>
                    )}

                    {otpSent && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value)}
                          placeholder="Enter 6-digit OTP"
                          className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light w-44"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          className="bg-[#1a1a1a] text-white text-[11px] uppercase tracking-wider px-4 py-2 cursor-pointer"
                        >
                          Verify OTP
                        </button>
                        {demoOtpHint && (
                          <span className="text-[11px] text-[#555555]">
                            (Test OTP: <strong>{demoOtpHint}</strong>)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                    Preferred Couture Size
                  </label>
                  <select
                    value={preferredSize}
                    onChange={(e) => setPreferredSize(e.target.value)}
                    className="w-full sm:w-48 border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light bg-white focus:outline-none focus:border-[#b5451b]"
                  >
                    {["XS", "S", "M", "L", "XL", "XXL", "Custom"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.18em] uppercase px-7 py-3 transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {/* 2. Orders & Returns */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a] mb-4">
                Orders &amp; Returns
              </h2>

              {user.orders.length === 0 ? (
                <div className="border border-[#ececec] p-10 text-center bg-[#faf8f5]">
                  <p className="text-xs font-light text-[#666666]">
                    You haven&apos;t placed any orders yet.
                  </p>
                  <Link
                    href="/products"
                    className="mt-4 inline-block bg-[#b5451b] text-white text-[11px] uppercase tracking-wider px-6 py-2.5"
                  >
                    Explore Couture
                  </Link>
                </div>
              ) : (
                user.orders.map((order) => (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedOrder(order);
                      }
                    }}
                    className="border border-[#ececec] hover:border-[#b5451b] p-5 sm:p-6 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-medium text-[#1a1a1a]">
                          Order #{order.id}
                        </span>
                        {order.status !== "In Production" && (
                          <span
                            className={`text-[10px] tracking-wider uppercase px-2.5 py-0.5 ${
                              order.status === "Delivered"
                                ? "bg-[#eef5f0] text-[#2e5a44]"
                                : "bg-[#fbf4f0] text-[#b5451b]"
                            }`}
                          >
                            {order.status}
                          </span>
                        )}
                        {order.paymentStatus && (
                          <span className="text-[10px] tracking-wider uppercase px-2 py-0.5 border border-[#2e5a44]/30 text-[#2e5a44]">
                            {order.paymentStatus}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-normal text-[#333333] mt-2">
                        {order.designer} — {order.title}
                      </p>
                      <p className="text-[11px] font-light text-[#666666] mt-1">
                        Placed on {order.date} • {order.itemsCount} Item
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                      <span className="text-sm font-medium text-[#1a1a1a]">
                        {format(order.totalInr)}
                      </span>
                      <span className="text-[11px] font-light underline text-[#b5451b]">
                        View Order Details →
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. Aza Wallet & Aza Cash */}
          {activeTab === "wallet" && (
            <div className="space-y-6">
              <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a]">
                Aza Wallet &amp; Aza Cash
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="border border-[#f0dfd5] bg-[#fbf4f0] p-6">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#b5451b]">
                    AZA CASH REWARDS
                  </span>
                  <p className="text-3xl font-light text-[#1a1a1a] mt-2">
                    {format(user.azaCashInr)}
                  </p>
                  <p className="text-xs font-light text-[#666666] mt-2">
                    Redeemable up to 15% on your next designer purchase.
                  </p>
                </div>

                <div className="border border-[#ececec] bg-[#faf8f5] p-6">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#555555]">
                    AZA WALLET CREDIT
                  </span>
                  <p className="text-3xl font-light text-[#1a1a1a] mt-2">
                    {format(user.walletInr)}
                  </p>
                  <p className="text-xs font-light text-[#666666] mt-2">
                    Store credit from refunds and gift cards. Never expires.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 4. Saved Addresses */}
          {activeTab === "addresses" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a]">
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddAddress((prev) => !prev)}
                  className="border border-[#1a1a1a] px-4 py-2 text-[11px] uppercase tracking-wider hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer"
                >
                  {showAddAddress ? "Cancel" : "+ Add Address"}
                </button>
              </div>

              {showAddAddress && (
                <form
                  onSubmit={handleAddAddress}
                  className="border border-[#ececec] p-6 bg-[#faf8f5] space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <input
                      type="text"
                      required
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home / Studio)"
                      className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                    />
                    <select
                      value={addrType}
                      onChange={(e) =>
                        setAddrType(e.target.value as "shipping" | "billing" | "both")
                      }
                      className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                    >
                      <option value="both">Shipping &amp; Billing</option>
                      <option value="shipping">Shipping Only</option>
                      <option value="billing">Billing Only</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={addrName}
                      onChange={(e) => setAddrName(e.target.value)}
                      placeholder="Recipient Name"
                      className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                    />
                    <input
                      type="tel"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={addrLine}
                    onChange={(e) => setAddrLine(e.target.value)}
                    placeholder="Street Address, Apartment, Landmark"
                    className="w-full bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      required
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                    />
                    <input
                      type="text"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      placeholder="State"
                      className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                    />
                    <input
                      type="text"
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value)}
                      placeholder="Pincode / Zip"
                      className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#b5451b] text-white text-[11px] uppercase tracking-wider px-6 py-2.5 cursor-pointer"
                  >
                    Save Address
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="border border-[#ececec] p-5 bg-white flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] tracking-[0.16em] uppercase px-2 py-0.5 bg-[#fbf4f0] text-[#b5451b]">
                            {addr.label}
                          </span>
                          <span className="text-[10px] tracking-wider uppercase px-2 py-0.5 border border-[#e5e5e5] text-[#555555]">
                            {addr.addressType === "both"
                              ? "Shipping & Billing"
                              : addr.addressType}
                          </span>
                        </div>
                        {addr.isDefault && (
                          <span className="text-[10px] text-[#666666]">Default</span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#1a1a1a]">
                        {addr.fullName}
                      </p>
                      <p className="text-xs font-light text-[#555555] mt-1 leading-relaxed">
                        {addr.line1}, {addr.city} {addr.state} {addr.pincode}
                      </p>
                      <p className="text-[11px] font-light text-[#666666] mt-1">
                        {addr.phone}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeAddress(addr.id)}
                      className="mt-4 text-left text-[11px] font-light underline text-[#666666] hover:text-[#b5451b] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        format={format}
      />
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-6 py-20 text-center text-xs tracking-widest uppercase text-[#666666]">
          Loading Account...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
