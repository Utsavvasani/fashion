"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { DESIGNERS } from "@/services/catalog";

export default function DesignersPage() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DESIGNERS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q)
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [search]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-[10px] tracking-[0.26em] uppercase text-[#8b1e3f] font-semibold">
          THE AZA DIRECTORY
        </span>
        <h1 className="text-3xl sm:text-4xl font-light text-[#1a1a1a] mt-2">
          India&apos;s Premier Design Houses
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6a66] mt-3 leading-relaxed">
          Explore bespoke bridal couture, contemporary silhouettes, and heritage handloom ateliers curated from New Delhi, Mumbai, and Hyderabad.
        </p>

        <div className="mt-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search designers by name, craft, or city..."
            className="w-full max-w-md border border-[#e6e0d8] px-4 py-3 text-xs focus:outline-none focus:border-[#1a1a1a]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map((designer) => (
          <Link
            key={designer.id}
            href={`/products?designer=${designer.slug}`}
            className="group border border-[#e6e0d8] p-6 bg-white hover:border-[#8b1e3f] transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span
                  className="w-6 h-1"
                  style={{ backgroundColor: designer.accentColor }}
                />
                <span className="text-[10px] tracking-[0.16em] uppercase text-[#6e6a66]">
                  {designer.city}
                </span>
              </div>
              <h2 className="text-lg font-medium text-[#1a1a1a] group-hover:text-[#8b1e3f] transition-colors">
                {designer.name}
              </h2>
              <p className="text-xs text-[#6e6a66] mt-2 leading-relaxed">
                {designer.specialty}
              </p>
            </div>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase mt-6 inline-block text-[#1a1a1a]">
              View Collection →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
