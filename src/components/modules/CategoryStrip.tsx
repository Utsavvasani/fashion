import React from "react";
import Link from "next/link";
import { CATEGORY_CIRCLES } from "@/services/catalog";

export function CategoryStrip() {
  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
      <div className="flex items-center justify-start sm:justify-center gap-5 sm:gap-8 overflow-x-auto pb-2">
        {CATEGORY_CIRCLES.map((cat) => (
          <Link
            key={cat.label}
            href={cat.href}
            className="flex flex-col items-center gap-2.5 shrink-0 group"
          >
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[3px] border border-[#e6e0d8] group-hover:border-[#8b1e3f] transition-colors"
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center text-white text-[10px] tracking-[0.16em] uppercase font-medium shadow-inner group-hover:scale-105 transition-transform duration-300"
                style={{
                  background: `linear-gradient(135deg, ${cat.palette[0]} 0%, ${cat.palette[1]} 100%)`,
                }}
              >
                {cat.label.slice(0, 2)}
              </div>
            </div>
            <span className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#1a1a1a] group-hover:text-[#8b1e3f] transition-colors whitespace-nowrap">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
