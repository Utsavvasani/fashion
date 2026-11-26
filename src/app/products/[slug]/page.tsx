"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PRODUCTS } from "@/services/catalog";
import { useCart, useCurrency, useWishlist } from "@/hooks";
import { FashionArtwork } from "@/components/ui/FashionArtwork";
import { ProductCard } from "@/components/modules/ProductCard";
import { HeartIcon } from "@/components/ui/Icons";

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const product = PRODUCTS.find((p) => p.slug === params.slug) || PRODUCTS[0];

  const { format } = useCurrency();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "M");
  const [customNote, setCustomNote] = useState("");
  const wishlisted = isWishlisted(product.id);

  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 4);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      {/* Breadcrumb */}
      <nav className="text-[11px] tracking-[0.14em] uppercase text-[#6e6a66] mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-[#1a1a1a]">Home</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category}`} className="hover:text-[#1a1a1a]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#1a1a1a] truncate">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Editorial Gallery */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="aspect-[3/4] border border-[#e6e0d8]">
            <FashionArtwork
              palette={product.palette}
              patternType={product.patternType}
              subLabel={product.designer}
              label={product.subCategory}
            />
          </div>
          <div className="aspect-[3/4] border border-[#e6e0d8] hidden sm:block">
            <FashionArtwork
              palette={[product.palette[1], product.palette[0], product.palette[2]]}
              patternType={product.patternType}
              subLabel="ATELIER DETAIL"
              label={product.fabric}
            />
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="lg:col-span-5 flex flex-col">
          <Link
            href={`/products?designer=${product.designerSlug}`}
            className="text-xs font-semibold tracking-[0.22em] uppercase text-[#8b1e3f] hover:underline"
          >
            {product.designer}
          </Link>

          <h1 className="text-2xl sm:text-3xl font-light text-[#1a1a1a] mt-2 leading-snug">
            {product.title}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-xl font-medium text-[#1a1a1a]">
              {format(product.priceInr)}
            </span>
            {product.originalPriceInr && (
              <span className="text-sm text-[#9c968e] line-through">
                {format(product.originalPriceInr)}
              </span>
            )}
            <span className="text-[11px] text-[#6e6a66]">Inclusive of all taxes</span>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#2e5a44] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#2e5a44]" />
            Estimated Delivery: {product.deliveryDays}
          </div>

          {/* Size Selector */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a]">
                Select Size
              </span>
              <span className="text-[11px] underline text-[#6e6a66]">
                Size Guide
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[48px] px-4 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                    selectedSize === size
                      ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                      : "border-[#e6e0d8] text-[#1a1a1a] hover:border-[#1a1a1a]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {selectedSize === "Custom" && (
            <div className="mt-4">
              <label className="block text-[11px] uppercase tracking-wider text-[#6e6a66] mb-1.5">
                Custom Measurements / Blouse Note
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g., Bust 34, Waist 28, Height 5'6"
                className="w-full border border-[#e6e0d8] px-3 py-2.5 text-xs focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={() => addItem(product, selectedSize, customNote)}
              className="flex-1 bg-[#8b1e3f] hover:bg-[#6e1530] text-white text-xs font-semibold tracking-[0.2em] uppercase py-4 transition-colors cursor-pointer"
            >
              Add to Bag
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle Wishlist"
              className={`px-5 border flex items-center justify-center transition-colors cursor-pointer ${
                wishlisted
                  ? "border-[#8b1e3f] bg-[#8b1e3f] text-white"
                  : "border-[#1a1a1a] text-[#1a1a1a] hover:bg-[#faf8f5]"
              }`}
            >
              <HeartIcon className="w-5 h-5" filled={wishlisted} />
            </button>
          </div>

          {/* Product Details */}
          <div className="mt-10 border-t border-[#e6e0d8] pt-6 space-y-4 text-xs text-[#4a4642] leading-relaxed">
            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1a1a1a] mb-1.5">
                Atelier Notes
              </h3>
              <p>{product.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#f0ebe4]">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[#6e6a66]">
                  Composition
                </span>
                <span className="font-medium text-[#1a1a1a]">{product.fabric}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[#6e6a66]">
                  Care
                </span>
                <span className="font-medium text-[#1a1a1a]">{product.care}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#e6e0d8]">
          <h2 className="text-xl sm:text-2xl font-light text-[#1a1a1a] mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] mx-auto px-6 py-20 text-center text-xs tracking-widest uppercase text-[#666666]">
          Loading Piece Details...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
