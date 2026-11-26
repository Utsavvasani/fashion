"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CloseIcon } from "@/components/ui/Icons";

export function PromoWidgets() {
  const [showBlackFriday, setShowBlackFriday] = useState(true);

  return (
    <>
      {/* Bottom-Left Floating Black Friday Sale Card */}
      {showBlackFriday && (
        <div className="fixed bottom-4 left-4 z-30 w-64 sm:w-72 overflow-hidden shadow-2xl border border-white/20 text-white hidden sm:block"
          style={{
            background: "linear-gradient(135deg, #1b1716 0%, #4d1f16 55%, #8f3518 100%)",
          }}
        >
          <button
            type="button"
            onClick={() => setShowBlackFriday(false)}
            aria-label="Dismiss Black Friday promo"
            className="absolute top-2 right-2 text-white/80 hover:text-white cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>

          <div className="p-4">
            <div className="flex items-baseline gap-2">
              <div>
                <p className="font-editorial text-lg leading-none tracking-wide">
                  BLACK
                </p>
                <p className="font-editorial text-lg leading-none tracking-wide">
                  FRIDAY
                </p>
                <span className="text-[9px] tracking-[0.25em] uppercase text-white/75">
                  SALE
                </span>
              </div>
              <div className="pl-2 border-l border-white/25">
                <span className="block text-[9px] uppercase tracking-wider text-white/80">
                  UP TO
                </span>
                <span className="text-2xl font-semibold leading-none">
                  70<span className="text-xs font-normal">% off</span>
                </span>
              </div>
            </div>

            <p className="text-[10px] text-white/90 mt-2.5">
              App Exclusive: Extra ₹1,000 off | code:{" "}
              <span className="font-semibold">EXTRAOFF</span>
            </p>

            <Link
              href="/products?filter=sale"
              className="inline-block mt-2.5 bg-white text-[#1a1a1a] hover:bg-[#f5f5f5] text-[10px] font-semibold tracking-[0.14em] uppercase px-3 py-1.5 transition-colors"
            >
              LIVE NOW
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
