"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PRODUCTS } from "@/services/catalog";
import { Product } from "@/types";
import { HeroSlider } from "@/components/modules/HeroSlider";
import { CategoryStrip } from "@/components/modules/CategoryStrip";
import { OccasionGrid } from "@/components/modules/OccasionGrid";
import { DesignerSpotlight } from "@/components/modules/DesignerSpotlight";
import { ProductCard } from "@/components/modules/ProductCard";

export default function HomePage() {
  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products?.length > 0) setCatalog(data.products);
      })
      .catch(() => {});
  }, []);

  const bestsellers = catalog.filter((p) => p.isBestseller).slice(0, 4);
  const readyToShip = catalog.filter((p) => p.readyToShip).slice(0, 4);

  return (
    <div>
      {/* 1. Hero Editorial Carousel */}
      <HeroSlider />

      {/* 2. Shop By Category */}
      <div className="pt-12 pb-2 text-center">
        <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] tracking-wide">
          Shop By Category
        </h2>
      </div>
      <CategoryStrip />

      {/* 3. Bestsellers / Trending Now (Dynamic from Supabase) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#b5451b] font-semibold">
              MOST COVETED
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-1">
              Trending Now
            </h2>
          </div>
          <Link
            href="/products"
            className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a] hover:text-[#b5451b] underline underline-offset-4"
          >
            View All Pieces →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. The Wedding & Festive Edit */}
      <OccasionGrid />

      {/* 5. Personal Styling & Trousseau Split Banner */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 border border-[#e5e5e5]">
          <div
            className="min-h-[320px] p-10 flex flex-col justify-center text-white relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #2b130c 0%, #7d2c11 100%)",
            }}
          >
            <div className="absolute inset-4 border border-white/15 pointer-events-none" />
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#e6c79c] font-semibold">
              AZA CONCIERGE
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl font-normal mt-2 leading-snug">
              Bespoke Trousseau &amp; Virtual Video Styling
            </h3>
            <p className="text-xs sm:text-sm text-white/80 font-light mt-3 max-w-md leading-relaxed">
              Connect one-on-one with our senior couture stylists in Mumbai or New Delhi for custom sizing, bridal consultations, and worldwide express dispatch.
            </p>
            <div className="mt-6">
              <Link
                href="/designers"
                className="inline-block bg-white text-[#1a1a1a] hover:bg-[#e6c79c] text-[11px] font-semibold tracking-[0.18em] uppercase px-6 py-3 transition-colors"
              >
                Meet Our Ateliers
              </Link>
            </div>
          </div>

          <div className="bg-[#faf8f5] p-10 flex flex-col justify-center">
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#b5451b] font-semibold">
              EXPRESS DISPATCH
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-2 leading-snug">
              Ready-to-Ship Designer Edits
            </h3>
            <p className="text-xs sm:text-sm text-[#666666] font-light mt-3 max-w-md leading-relaxed">
              Last-minute wedding or festive invite? Discover curated silhouettes ready for immediate dispatch within 48 hours.
            </p>
            <div className="mt-6">
              <Link
                href="/products?ready=true"
                className="inline-block border border-[#1a1a1a] text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white text-[11px] font-semibold tracking-[0.18em] uppercase px-6 py-3 transition-colors"
              >
                Shop Ready To Ship
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Featured Designers (Dynamic from Supabase) */}
      <DesignerSpotlight />

      {/* 7. Ready To Ship Grid (Dynamic from Supabase) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#b5451b] font-semibold">
              CURATED FOR IMMEDIATE DISPATCH
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-1">
              Ready To Ship
            </h2>
          </div>
          <Link
            href="/products?ready=true"
            className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a] hover:text-[#b5451b] underline underline-offset-4"
          >
            Shop All Ready To Ship →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {readyToShip.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 8. Trust & Heritage Strip */}
      <section className="border-t border-[#e5e5e5] bg-[#faf8f5]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { title: "100% Authentic", desc: "Sourced directly from designer ateliers" },
            { title: "Worldwide Express", desc: "Insured DHL & FedEx delivery globally" },
            { title: "Custom Tailoring", desc: "Made-to-measure fit & blouse customization" },
            { title: "Dedicated Stylists", desc: "Complimentary WhatsApp & video assistance" },
          ].map((item) => (
            <div key={item.title} className="px-2">
              <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#1a1a1a]">
                {item.title}
              </h4>
              <p className="text-[11px] text-[#666666] mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
