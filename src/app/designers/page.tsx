"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DESIGNERS } from "@/services/catalog";
import { Designer } from "@/types";

export default function DesignersPage() {
  const [designersList, setDesignersList] = useState<Designer[]>(DESIGNERS);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/designers")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.designers?.length > 0) setDesignersList(data.designers);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designersList
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.city.toLowerCase().includes(q)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [designersList, search]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-[10px] tracking-[0.26em] uppercase text-[#b5451b] font-normal">
          THE AZA DIRECTORY
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-2">
          India&apos;s Premier Design Houses
        </h1>
        <p className="text-xs sm:text-sm text-[#666666] font-light mt-3 leading-relaxed">
          Explore bespoke bridal couture, contemporary silhouettes, and heritage handloom ateliers curated from New Delhi, Mumbai, and Hyderabad.
        </p>

        <div className="mt-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search designers by name, craft, or city..."
            className="w-full max-w-md border-b border-[#dcdcdc] focus:border-[#b5451b] px-2 py-2.5 text-sm font-light text-[#333333] placeholder:text-[#666666] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map((designer) => (
          <Link
            key={designer.id}
            href={`/products?designer=${designer.slug}`}
            className="group border border-[#ececec] p-6 bg-white hover:border-[#b5451b] transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span
                  className="w-6 h-[2px]"
                  style={{ backgroundColor: designer.accentColor }}
                />
                <span className="text-[10px] tracking-[0.16em] uppercase text-[#666666] font-light">
                  {designer.city}
                </span>
              </div>
              <h2 className="text-lg font-normal text-[#333333] group-hover:text-[#b5451b] transition-colors">
                {designer.name}
              </h2>
              <p className="text-xs font-light text-[#666666] mt-2 leading-relaxed">
                {designer.specialty}
              </p>
            </div>
            <span className="text-[11px] font-light tracking-[0.16em] uppercase mt-6 inline-block text-[#333333]">
              View Collection →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
