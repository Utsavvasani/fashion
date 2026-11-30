import React from "react";
import Link from "next/link";
import { CATEGORY_CIRCLES } from "@/services/catalog";

export function CategoryStrip() {
  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
      <div className="flex items-center justify-start lg:justify-center gap-5 sm:gap-7 lg:gap-8 overflow-x-auto pb-2">
        {CATEGORY_CIRCLES.map((cat) => (
          <Link
            key={cat.label}
            href={cat.href}
            className="flex flex-col items-center gap-3 shrink-0 group"
          >
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full p-[3px] border border-[#e5e5e5] group-hover:border-[#b5451b] transition-colors"
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center text-white text-xs sm:text-sm tracking-[0.18em] uppercase font-light shadow-inner group-hover:scale-105 transition-transform duration-300"
                style={{
                  background: `linear-gradient(135deg, ${cat.palette[0]} 0%, ${cat.palette[1]} 100%)`,
                }}
              >
                {cat.label.slice(0, 2)}
              </div>
            </div>
            <span className="text-[12.5px] font-light tracking-[0.06em] text-[#333333] group-hover:text-[#b5451b] transition-colors whitespace-nowrap">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
