"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, login, register } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginMethod, setLoginMethod] = useState<"otp" | "password">("otp");

  // Login fields
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  // Register fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/account");
    }
  }, [isAuthenticated, router]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginMethod === "otp" && !otpSent) {
      if (!identifier.trim()) return;
      setOtpSent(true);
      return;
    }
    if (!identifier.trim()) return;
    login(identifier);
    router.push("/account");
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim()) return;
    register(regName, regEmail, regPhone);
    router.push("/account");
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 border border-[#e5e5e5] bg-white">
        {/* Left Editorial Panel */}
        <div
          className="md:col-span-5 p-8 sm:p-10 flex flex-col justify-between text-white relative overflow-hidden"
          style={{
            background: "linear-gradient(155deg, #2b130c 0%, #6d2610 55%, #b5451b 100%)",
          }}
        >
          <div className="relative z-10">
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#f5dfbf]">
              WELCOME TO AZA
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-normal mt-2 leading-snug">
              Your Personal Couture Atelier
            </h1>
            <p className="text-xs font-light text-white/85 mt-3 leading-relaxed">
              Sign in to manage your bridal trousseau, track bespoke orders, access Aza Cash rewards, and save your favourite designer pieces.
            </p>
          </div>

          <div className="relative z-10 mt-10 pt-6 border-t border-white/20 space-y-2 text-[11px] font-light text-white/90">
            <p>• ₹1,000 Welcome Aza Cash on Sign Up</p>
            <p>• Complimentary Custom Tailoring</p>
            <p>• Priority Access to Trunk Shows</p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10">
          {/* Mode Tabs */}
          <div className="flex items-center gap-8 border-b border-[#ececec] mb-7">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setOtpSent(false);
              }}
              className={`pb-3 text-sm border-b-2 transition-colors cursor-pointer ${
                mode === "login"
                  ? "border-[#b5451b] text-[#b5451b] font-normal"
                  : "border-transparent text-[#666666] font-light hover:text-[#1a1a1a]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`pb-3 text-sm border-b-2 transition-colors cursor-pointer ${
                mode === "register"
                  ? "border-[#b5451b] text-[#b5451b] font-normal"
                  : "border-transparent text-[#666666] font-light hover:text-[#1a1a1a]"
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              {/* OTP vs Password Toggle */}
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod("otp");
                    setOtpSent(false);
                  }}
                  className={`px-3 py-1.5 border cursor-pointer transition-colors ${
                    loginMethod === "otp"
                      ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                      : "border-[#dcdcdc] text-[#555555]"
                  }`}
                >
                  Login with OTP
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMethod("password")}
                  className={`px-3 py-1.5 border cursor-pointer transition-colors ${
                    loginMethod === "password"
                      ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                      : "border-[#dcdcdc] text-[#555555]"
                  }`}
                >
                  Email &amp; Password
                </button>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                  {loginMethod === "otp" ? "Mobile Number or Email" : "Email Address"}
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    loginMethod === "otp"
                      ? "e.g., +91 98200 11223 or you@example.com"
                      : "you@example.com"
                  }
                  className="w-full border border-[#dcdcdc] px-3.5 py-3 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                />
              </div>

              {loginMethod === "otp" && otpSent && (
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                    Enter 4-Digit OTP (Demo: any code works)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="1234"
                    className="w-full border border-[#dcdcdc] px-3.5 py-3 text-xs font-light text-[#333333] tracking-[0.3em] focus:outline-none focus:border-[#b5451b]"
                  />
                </div>
              )}

              {loginMethod === "password" && (
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full border border-[#dcdcdc] px-3.5 py-3 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.2em] uppercase py-3.5 transition-colors cursor-pointer"
              >
                {loginMethod === "otp" && !otpSent
                  ? "Send OTP"
                  : "Sign In"}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    login("aarohi.mehta@example.com", "Aarohi Mehta");
                    router.push("/account");
                  }}
                  className="text-xs font-light underline text-[#555555] hover:text-[#b5451b] cursor-pointer"
                >
                  Quick Demo Sign In (Aarohi Mehta)
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Enter your full name"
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
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98200 11223"
                    className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.2em] uppercase py-3.5 transition-colors cursor-pointer"
              >
                Create Account
              </button>

              <p className="text-[11px] font-light text-[#666666] text-center">
                By creating an account, you agree to Aza Fashions&apos;{" "}
                <Link href="/products" className="underline">
                  Terms &amp; Privacy Policy
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
