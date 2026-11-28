"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => {
        if (r.ok) router.replace("/admin");
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Invalid admin credentials");
        setLoading(false);
        return;
      }
      router.push("/admin");
    } catch {
      setError("Unable to reach server");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#faf8f5]">
      <div className="w-full max-w-md bg-white border border-[#e5e5e5] p-8 sm:p-10 shadow-xs">
        <div className="text-center mb-8">
          <span className="text-[10px] tracking-[0.26em] uppercase text-[#b5451b]">
            RESTRICTED ACCESS
          </span>
          <h1 className="font-editorial text-3xl font-normal text-[#1a1a1a] mt-1.5">
            Aza Admin Console
          </h1>
          <p className="text-xs font-light text-[#666666] mt-1.5">
            Sign in with the single master administrator credential.
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-[#fdf2f0] border border-[#f5c2b8] text-[#b5451b] px-3.5 py-2.5 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@azafashions.com"
              className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
              Admin Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full border border-[#dcdcdc] px-3.5 py-2.5 text-xs font-light text-[#333333] focus:outline-none focus:border-[#b5451b]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.2em] uppercase py-3.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In to Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
