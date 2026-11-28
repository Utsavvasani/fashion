"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, login, register } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Login fields (Email + Password)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || "Invalid email or password");
      return;
    }
    router.push("/account");
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await register(regName, regEmail, regPhone, regPassword);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || "Registration failed");
      return;
    }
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
              Sign in with your email to manage your bridal trousseau, track bespoke orders, and verify your account via OTP before checkout.
            </p>
          </div>

          <div className="relative z-10 mt-10 pt-6 border-t border-white/20 space-y-2 text-[11px] font-light text-white/90">
            <p>• ₹1,000 Welcome Aza Cash on Sign Up</p>
            <p>• Email &amp; Mobile OTP Order Protection</p>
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
                setError("");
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
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`pb-3 text-sm border-b-2 transition-colors cursor-pointer ${
                mode === "register"
                  ? "border-[#b5451b] text-[#b5451b] font-normal"
                  : "border-transparent text-[#666666] font-light hover:text-[#1a1a1a]"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-5 bg-[#fdf2f0] border border-[#f5c2b8] text-[#b5451b] px-3.5 py-2.5 text-xs">
              {error}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#dcdcdc] px-3.5 py-3 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                />
              </div>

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

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.2em] uppercase py-3.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? "Signing In..." : "Sign In with Email"}
              </button>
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
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.2em] uppercase py-3.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? "Creating Account..." : "Create Account"}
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
