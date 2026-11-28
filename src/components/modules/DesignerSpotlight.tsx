"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DESIGNERS } from "@/services/catalog";
import { Designer } from "@/types";

export function DesignerSpotlight() {
  const [designersList, setDesignersList] = useState<Designer[]>(DESIGNERS);

  useEffect(() => {
    fetch("/api/designers")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.designers?.length > 0) setDesignersList(data.designers);
      })
      .catch(() => {});
  }, []);

  const featured = designersList.filter((d) => d.featured);

  return (
    <section className="bg-[#fbf4f0] border-y border-[#eee3dc] py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#b5451b] font-normal">
              CURATED ATELIERS
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-wide text-[#1a1a1a] mt-1.5">
              Designers in the Spotlight
            </h2>
          </div>
          <Link
            href="/designers"
            className="text-[12px] font-light tracking-[0.12em] uppercase text-[#333333] hover:text-[#b5451b] underline underline-offset-4"
          >
            View All Designers →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured.map((designer) => (
            <Link
              key={designer.id}
              href={`/products?designer=${designer.slug}`}
              className="group bg-white border border-[#ececec] p-6 hover:border-[#b5451b] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className="w-8 h-[2px]"
                    style={{ backgroundColor: designer.accentColor }}
                  />
                  <span className="text-[10px] tracking-[0.18em] uppercase text-[#666666] font-light">
                    {designer.city}
                  </span>
                </div>
                <h3 className="text-lg font-normal tracking-wide text-[#333333] group-hover:text-[#b5451b] transition-colors">
                  {designer.name}
                </h3>
                <p className="text-xs font-light text-[#666666] mt-1.5 leading-relaxed">
                  {designer.specialty}
                </p>
              </div>
              <span className="text-[11px] font-light tracking-[0.14em] uppercase text-[#333333] mt-5 inline-block">
                Shop Collection →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
