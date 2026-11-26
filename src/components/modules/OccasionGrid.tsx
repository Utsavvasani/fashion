import React from "react";
import Link from "next/link";
import { OCCASION_EDITS } from "@/services/catalog";

export function OccasionGrid() {
  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
      <div className="text-center mb-10">
        <span className="text-[10px] tracking-[0.26em] uppercase text-[#b5451b] font-normal">
          CELEBRATIONS &amp; CEREMONIES
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-wide text-[#1a1a1a] mt-2">
          The Wedding &amp; Festive Edit
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {OCCASION_EDITS.map((edit) => (
          <Link
            key={edit.title}
            href={edit.href}
            className="group relative aspect-[3/4] overflow-hidden flex flex-col justify-end p-6 text-white"
            style={{
              background: `linear-gradient(160deg, ${edit.palette[0]} 0%, ${edit.palette[1]} 100%)`,
            }}
          >
            <div className="absolute inset-3 border border-white/20 pointer-events-none group-hover:inset-4 transition-all duration-300" />
            <div className="relative z-10">
              <span className="text-[9px] tracking-[0.24em] uppercase text-white/80 font-semibold">
                {edit.badge}
              </span>
              <h3 className="text-xl font-medium tracking-tight mt-1.5">
                {edit.title}
              </h3>
              <p className="text-xs text-white/80 font-light mt-1.5 leading-relaxed">
                {edit.subtitle}
              </p>
              <span className="inline-block mt-4 text-[10px] tracking-[0.2em] uppercase font-semibold border-b border-white/60 pb-0.5 group-hover:border-white">
                Explore Edit →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
