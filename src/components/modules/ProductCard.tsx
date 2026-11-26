"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useCart, useCurrency, useWishlist } from "@/hooks";
import { FashionArtwork } from "@/components/ui/FashionArtwork";
import { HeartIcon } from "@/components/ui/Icons";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { format } = useCurrency();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "M");
  const [showSizes, setShowSizes] = useState(false);

  const wishlisted = isWishlisted(product.id);

  return (
    <div className="group flex flex-col bg-white">
      {/* Visual Card */}
      <div
        className="relative aspect-[3/4] overflow-hidden bg-[#faf8f5] border border-[#f0ebe4]"
        onMouseLeave={() => setShowSizes(false)}
      >
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <FashionArtwork
            palette={product.palette}
            patternType={product.patternType}
            subLabel={product.designer}
            label={product.subCategory}
            className="group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.readyToShip && (
            <span className="bg-white/95 text-[#1a1a1a] text-[9px] font-semibold tracking-[0.16em] uppercase px-2.5 py-1">
              Ready to Ship
            </span>
          )}
          {product.isNew && (
            <span className="bg-[#b5451b] text-white text-[9px] font-normal tracking-[0.16em] uppercase px-2.5 py-1">
              New In
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            wishlisted
              ? "bg-[#b5451b] text-white"
              : "bg-white/90 text-[#333333] hover:bg-white"
          }`}
        >
          <HeartIcon className="w-4 h-4" filled={wishlisted} />
        </button>

        {/* Quick Add Hover Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 via-black/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {!showSizes ? (
            <button
              type="button"
              onClick={() => setShowSizes(true)}
              className="w-full bg-white text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white text-[10px] font-semibold tracking-[0.18em] uppercase py-2.5 transition-colors cursor-pointer"
            >
              Quick Add to Bag
            </button>
          ) : (
            <div className="bg-white p-2.5 shadow-md">
              <p className="text-[9px] tracking-[0.16em] uppercase text-[#6e6a66] mb-1.5 text-center">
                Select Size
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1 mb-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-2 py-1 text-[10px] font-medium border cursor-pointer ${
                      selectedSize === size
                        ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                        : "border-[#e6e0d8] text-[#1a1a1a] hover:border-[#1a1a1a]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  addItem(product, selectedSize);
                  setShowSizes(false);
                }}
                className="w-full bg-[#b5451b] text-white text-[10px] font-normal tracking-[0.16em] uppercase py-2 hover:bg-[#963612] transition-colors cursor-pointer"
              >
                Add ({selectedSize})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 flex flex-col flex-1">
        <Link
          href={`/products?designer=${product.designerSlug}`}
          className="text-xs font-normal tracking-[0.12em] uppercase text-[#333333] hover:text-[#b5451b] transition-colors"
        >
          {product.designer}
        </Link>
        <Link
          href={`/products/${product.slug}`}
          className="text-[13px] font-light text-[#555555] hover:text-[#1a1a1a] mt-1 line-clamp-1"
        >
          {product.title}
        </Link>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm font-normal text-[#333333]">
            {format(product.priceInr)}
          </span>
          {product.originalPriceInr && (
            <span className="text-xs text-[#9c968e] line-through">
              {format(product.originalPriceInr)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
