import React from "react";
import Link from "next/link";
import { DESIGNERS } from "@/services/catalog";

export function DesignerSpotlight() {
  const featured = DESIGNERS.filter((d) => d.featured);

  return (
    <section className="bg-[#faf8f5] border-y border-[#e6e0d8] py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#8b1e3f] font-semibold">
              CURATED ATELIERS
            </span>
            <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-[#1a1a1a] mt-1.5">
              Designers in the Spotlight
            </h2>
          </div>
          <Link
            href="/designers"
            className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a] hover:text-[#8b1e3f] underline underline-offset-4"
          >
            View All Designers →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured.map((designer) => (
            <Link
              key={designer.id}
              href={`/products?designer=${designer.slug}`}
              className="group bg-white border border-[#e6e0d8] p-6 hover:border-[#8b1e3f] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className="w-8 h-1"
                    style={{ backgroundColor: designer.accentColor }}
                  />
                  <span className="text-[10px] tracking-[0.18em] uppercase text-[#6e6a66]">
                    {designer.city}
                  </span>
                </div>
                <h3 className="text-lg font-medium tracking-wide text-[#1a1a1a] group-hover:text-[#8b1e3f] transition-colors">
                  {designer.name}
                </h3>
                <p className="text-xs text-[#6e6a66] mt-1.5 leading-relaxed">
                  {designer.specialty}
                </p>
              </div>
              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a] mt-5 inline-block">
                Shop Collection →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
