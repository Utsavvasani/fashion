"use client";

import React from "react";
import Link from "next/link";

function StarRow({ rating, platform }: { rating: string; platform: string }) {
  return (
    <div className="flex items-center gap-2.5 text-xs">
      <div className="flex items-center gap-0.5 text-[#f5b800]" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className="w-4 h-4 fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M12 2l2.92 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.08-1.01L12 2z" />
          </svg>
        ))}
      </div>
      <span className="font-semibold text-[#1a1a1a]">{rating}</span>
      <span className="text-[#444444]">{platform}</span>
    </div>
  );
}

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-white text-[#1a1a1a] border-t border-[#ebebeb] mt-16">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
        {/* Column 1: Brand & Company */}
        <div className="lg:col-span-2">
          <Link
            href="/"
            className="inline-block text-[34px] font-normal tracking-tight text-[#b5451b] leading-none lowercase mb-4"
          >
            aza
          </Link>
          <ul className="space-y-2.5 text-[12.5px] text-[#444444]">
            <li><Link href="/designers" className="hover:text-[#b5451b]">About Aza</Link></li>
            <li><Link href="/designers" className="hover:text-[#b5451b]">Careers</Link></li>
            <li><Link href="/designers" className="hover:text-[#b5451b]">In Store Events</Link></li>
            <li><Link href="/designers" className="hover:text-[#b5451b]">Contact Us</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Important Information</Link></li>
          </ul>
        </div>

        {/* Column 2: BUYING GUIDE */}
        <div className="lg:col-span-2">
          <h4 className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#1a1a1a] mb-4">
            BUYING GUIDE
          </h4>
          <ul className="space-y-2.5 text-[12.5px] text-[#444444]">
            <li><Link href="/products" className="hover:text-[#b5451b]">Gift Card</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Gift Card T&amp;C</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Aza Cash T&amp;C</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Aza Advantage</Link></li>
            <li><Link href="/products?filter=sale" className="hover:text-[#b5451b]">Coupon Code &amp; Offers T&amp;C</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">FAQs</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Cancellations, Returns &amp; Exchanges</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Shipping &amp; Delivery</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Payment Options</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Give Us Feedback</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Order Customization</Link></li>
            <li><Link href="/products?filter=bestseller" className="hover:text-[#b5451b]">Celebrity Style</Link></li>
          </ul>
        </div>

        {/* Column 3: ACCOUNT & POLICIES */}
        <div className="lg:col-span-2">
          <h4 className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#1a1a1a] mb-4">
            ACCOUNT
          </h4>
          <ul className="space-y-2.5 text-[12.5px] text-[#444444]">
            <li><Link href="/account?tab=orders" className="hover:text-[#b5451b]">Orders &amp; Returns</Link></li>
            <li><Link href="/account?tab=profile" className="hover:text-[#b5451b]">Account Details</Link></li>
            <li><Link href="/account?tab=wallet" className="hover:text-[#b5451b]">Aza Wallet</Link></li>
            <li><Link href="/account?tab=addresses" className="hover:text-[#b5451b]">Addresses</Link></li>
            <li><Link href="/account?tab=wallet" className="hover:text-[#b5451b]">Aza Cash</Link></li>
          </ul>

          <h4 className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#1a1a1a] mt-7 mb-3.5">
            POLICIES
          </h4>
          <ul className="space-y-2.5 text-[12.5px] text-[#444444]">
            <li><Link href="/products" className="hover:text-[#b5451b]">Terms &amp; Conditions</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Security &amp; Privacy</Link></li>
            <li><Link href="/products" className="hover:text-[#b5451b]">Purchase Order Policy</Link></li>
          </ul>
        </div>

        {/* Column 4: CONTACT US & FOLLOW US */}
        <div className="lg:col-span-3">
          <h4 className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#1a1a1a] mb-4">
            CONTACT US
          </h4>
          <ul className="space-y-2.5 text-[12.5px] text-[#444444]">
            <li><Link href="/designers" className="hover:text-[#b5451b]">Store Locator</Link></li>
            <li>Toll Free: <span className="text-[#1a1a1a]">02242792123</span></li>
            <li className="text-[#666666]">(Mon-Fri 10am-10pm IST)</li>
            <li>
              Whatsapp:{" "}
              <a
                href="https://wa.me/918291990059"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1a1a1a] hover:text-[#b5451b]"
              >
                +91 8291990059
              </a>
            </li>
            <li>
              <a
                href="mailto:contactus@azafashions.com"
                className="hover:text-[#b5451b]"
              >
                contactus@azafashions.com
              </a>
            </li>
          </ul>

          <h4 className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#1a1a1a] mt-7 mb-3.5">
            FOLLOW US
          </h4>
          <div className="flex items-center gap-3.5 text-[#1a1a1a]">
            {/* Instagram */}
            <a href="#instagram" aria-label="Instagram" className="hover:text-[#b5451b]">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            {/* Threads */}
            <a href="#threads" aria-label="Threads" className="hover:text-[#b5451b]">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 10-9-9c0 4.97 4.03 9 9 9zm0-5a4 4 0 110-8 4 4 0 010 8zm4-4v2.5a1.5 1.5 0 003 0V12a7 7 0 10-7 7" />
              </svg>
            </a>
            {/* Facebook */}
            <a href="#facebook" aria-label="Facebook" className="hover:text-[#b5451b]">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2a10 10 0 00-1.56 19.88v-7.03H7.9v-2.85h2.54V9.83c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.85h-2.34v7.03A10 10 0 0012 2z" />
              </svg>
            </a>
            {/* X */}
            <a href="#x" aria-label="X" className="hover:text-[#b5451b]">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            {/* LinkedIn */}
            <a href="#linkedin" aria-label="LinkedIn" className="hover:text-[#b5451b]">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
            {/* Pinterest */}
            <a href="#pinterest" aria-label="Pinterest" className="hover:text-[#b5451b]">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2a10 10 0 00-3.65 19.31c-.05-.83-.1-2.1.02-3 .11-.82.72-3.04.72-3.04s-.18-.37-.18-.92c0-.86.5-1.5 1.12-1.5.53 0 .78.4.78.87 0 .53-.34 1.33-.51 2.06-.15.61.31 1.11.92 1.11 1.11 0 1.96-1.17 1.96-2.86 0-1.49-1.07-2.54-2.61-2.54-1.78 0-2.82 1.33-2.82 2.71 0 .54.21 1.11.46 1.42.05.06.06.12.04.18-.05.19-.15.61-.17.7-.03.11-.09.14-.21.08-.77-.36-1.26-1.49-1.26-2.4 0-1.95 1.42-3.74 4.09-3.74 2.15 0 3.81 1.53 3.81 3.57 0 2.13-1.34 3.85-3.21 3.85-.63 0-1.22-.33-1.42-.71l-.39 1.47c-.14.54-.52 1.21-.77 1.63A10 10 0 1012 2z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 5: DOWNLOAD APP & RATINGS */}
        <div className="lg:col-span-3 flex flex-col items-start lg:items-center">
          <h4 className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#1a1a1a] mb-4">
            DOWNLOAD THE AZA FASHIONS APP
          </h4>

          {/* Crisp QR Code SVG */}
          <div className="p-2 bg-white border border-[#ececec] mb-4">
            <svg className="w-28 h-28 text-[#1a1a1a]" viewBox="0 0 29 29" fill="currentColor">
              {/* Top-left finder */}
              <path d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3z" />
              {/* Top-right finder */}
              <path d="M21 1h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3z" />
              {/* Bottom-left finder */}
              <path d="M1 21h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3z" />
              {/* Data modules */}
              <rect x="10" y="2" width="2" height="2" />
              <rect x="14" y="2" width="3" height="2" />
              <rect x="10" y="6" width="3" height="2" />
              <rect x="15" y="6" width="2" height="2" />
              <rect x="2" y="10" width="2" height="3" />
              <rect x="6" y="11" width="2" height="2" />
              <rect x="10" y="10" width="4" height="2" />
              <rect x="16" y="10" width="3" height="3" />
              <rect x="21" y="10" width="2" height="2" />
              <rect x="25" y="11" width="3" height="2" />
              <rect x="3" y="15" width="3" height="2" />
              <rect x="8" y="14" width="2" height="4" />
              <rect x="12" y="14" width="3" height="3" />
              <rect x="17" y="15" width="2" height="2" />
              <rect x="21" y="15" width="4" height="2" />
              <rect x="10" y="20" width="2" height="3" />
              <rect x="14" y="19" width="3" height="2" />
              <rect x="19" y="20" width="3" height="3" />
              <rect x="24" y="20" width="3" height="2" />
              <rect x="10" y="25" width="4" height="2" />
              <rect x="16" y="24" width="2" height="4" />
              <rect x="21" y="25" width="3" height="2" />
              <rect x="26" y="25" width="2" height="3" />
            </svg>
          </div>

          {/* App Store & Google Play Badges */}
          <div className="flex items-center gap-2.5 mb-6">
            <a
              href="#app-store"
              className="flex items-center gap-2 border border-[#d4d4d4] rounded px-3 py-1.5 hover:border-[#1a1a1a] transition-colors bg-white"
            >
              <svg className="w-5 h-5 fill-current text-[#1a1a1a]" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.68-.83 1.14-1.98 1.01-3.13-.98.04-2.17.65-2.87 1.48-.62.72-1.17 1.89-1.02 3.01 1.1.08 2.2-.53 2.88-1.36" />
              </svg>
              <div className="text-left leading-tight">
                <span className="block text-[8px] text-[#555555]">Download on the</span>
                <span className="block text-[11px] font-semibold text-[#1a1a1a]">App Store</span>
              </div>
            </a>

            <a
              href="#google-play"
              className="flex items-center gap-2 border border-[#d4d4d4] rounded px-3 py-1.5 hover:border-[#1a1a1a] transition-colors bg-white"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 01-.61-1.334V3.148c0-.517.224-.998.61-1.334z" />
                <path fill="#34A853" d="M17.163 8.63L13.793 12 3.61 1.814c.385-.336.932-.436 1.467-.132l12.086 6.948z" />
                <path fill="#FBBC05" d="M20.386 10.483c1.044.6 1.044 2.434 0 3.034l-3.223 1.853L13.793 12l3.37-3.37 3.223 1.853z" />
                <path fill="#EA4335" d="M17.163 15.37L5.077 22.318c-.535.304-1.082.204-1.467-.132L13.793 12l3.37 3.37z" />
              </svg>
              <div className="text-left leading-tight">
                <span className="block text-[8px] uppercase text-[#555555]">GET IT ON</span>
                <span className="block text-[11px] font-semibold text-[#1a1a1a]">Google Play</span>
              </div>
            </a>
          </div>

          <h4 className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#1a1a1a] mb-3">
            HOW OUR CUSTOMERS RATE US
          </h4>

          <div className="space-y-2">
            <StarRow rating="4.7" platform="Apple Store" />
            <StarRow rating="4.6" platform="Google Play" />
            <StarRow rating="4.5" platform="Trustpilot" />
          </div>
        </div>
      </div>

      {/* Scroll-to-Top Floating Button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className="fixed bottom-5 right-5 z-20 w-9 h-9 rounded-full bg-white border border-[#dcdcdc] shadow-md flex items-center justify-center text-[#333333] hover:border-[#b5451b] hover:text-[#b5451b] transition-colors cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </footer>
  );
}
