"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CloseIcon } from "@/components/ui/Icons";

export function PromoWidgets() {
  const [showBlackFriday, setShowBlackFriday] = useState(true);
  const [showAppModal, setShowAppModal] = useState(false);

  return (
    <>
      {/* Right-Edge Vertical Floating App Offer Tab */}
      <button
        type="button"
        onClick={() => setShowAppModal((prev) => !prev)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-[#b5451b] hover:bg-[#963612] text-white text-[11px] font-medium tracking-wide px-2 py-3.5 rounded-l-md shadow-lg cursor-pointer hidden sm:flex items-center gap-1.5 transition-colors"
        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        <span>15% OFF + ₹1000 on Aza App</span>
      </button>

      {/* App Offer Popover */}
      {showAppModal && (
        <div className="fixed right-12 top-1/2 -translate-y-1/2 z-40 w-72 bg-white border border-[#e5e5e5] shadow-2xl p-5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#b5451b]">
              AZA MOBILE EXCLUSIVE
            </span>
            <button
              type="button"
              onClick={() => setShowAppModal(false)}
              className="text-[#666666] hover:text-[#1a1a1a] cursor-pointer"
              aria-label="Close app offer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
          <h4 className="text-sm font-semibold text-[#1a1a1a]">
            Get 15% OFF + ₹1,000 Bonus
          </h4>
          <p className="text-xs text-[#666666] mt-1 leading-relaxed">
            Use code <span className="font-semibold text-[#1a1a1a]">AZAAPP15</span> on your first order via the Aza Fashions iOS &amp; Android app.
          </p>
          <Link
            href="/products?filter=sale"
            onClick={() => setShowAppModal(false)}
            className="mt-4 block text-center bg-[#b5451b] text-white text-[11px] font-semibold tracking-wider uppercase py-2.5 hover:bg-[#963612] transition-colors"
          >
            Shop App Exclusives
          </Link>
        </div>
      )}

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
