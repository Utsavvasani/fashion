"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PRODUCTS, DESIGNERS } from "@/services/catalog";
import { useWishlist } from "@/hooks";
import { ProductCard } from "@/components/modules/ProductCard";

function CatalogContent() {
  const searchParams = useSearchParams();
  const { wishlistIds } = useWishlist();

  const initialCategory = searchParams.get("category") || "all";
  const initialDesigner = searchParams.get("designer") || "all";
  const initialOccasion = searchParams.get("occasion") || "all";
  const initialSub = searchParams.get("sub") || "all";
  const initialReady = searchParams.get("ready") === "true";
  const initialFilter = searchParams.get("filter") || "";
  const initialQuery = searchParams.get("q") || "";

  const [category, setCategory] = useState(initialCategory);
  const [designer, setDesigner] = useState(initialDesigner);
  const [occasion, setOccasion] = useState(initialOccasion);
  const [onlyReady, setOnlyReady] = useState(initialReady);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS];

    if (initialQuery) {
      const q = initialQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.designer.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q)
      );
    }

    if (initialFilter === "wishlist") {
      list = list.filter((p) => wishlistIds.includes(p.id));
    } else if (initialFilter === "new") {
      list = list.filter((p) => p.isNew);
    } else if (initialFilter === "bestseller") {
      list = list.filter((p) => p.isBestseller);
    } else if (initialFilter === "sale") {
      list = list.filter((p) => Boolean(p.originalPriceInr));
    }

    if (category !== "all") {
      list = list.filter((p) => p.category === category);
    }
    if (designer !== "all") {
      list = list.filter((p) => p.designerSlug === designer);
    }
    if (occasion !== "all") {
      list = list.filter((p) => p.occasion.toLowerCase() === occasion.toLowerCase());
    }
    if (initialSub !== "all") {
      list = list.filter(
        (p) => p.subCategory.toLowerCase() === initialSub.toLowerCase()
      );
    }
    if (onlyReady) {
      list = list.filter((p) => p.readyToShip);
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.priceInr - a.priceInr);
    }

    return list;
  }, [
    category,
    designer,
    occasion,
    onlyReady,
    sortBy,
    initialSub,
    initialFilter,
    initialQuery,
    wishlistIds,
  ]);

  const resetFilters = () => {
    setCategory("all");
    setDesigner("all");
    setOccasion("all");
    setOnlyReady(false);
    setSortBy("featured");
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      {/* Page Title */}
      <div className="border-b border-[#e6e0d8] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#8b1e3f] font-semibold">
            CURATED COLLECTION
          </span>
          <h1 className="text-2xl sm:text-3xl font-light text-[#1a1a1a] mt-1 capitalize">
            {initialFilter === "wishlist"
              ? "Your Saved Wishlist"
              : initialSub !== "all"
              ? initialSub
              : category !== "all"
              ? `${category} Couture`
              : "All Designer Wear"}
          </h1>
          <p className="text-xs text-[#6e6a66] mt-1">
            Showing {filteredProducts.length} handcrafted pieces
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-[11px] uppercase tracking-wider text-[#6e6a66]">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")
            }
            className="border border-[#e6e0d8] px-3 py-2 text-xs bg-white focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Layout: Sidebar Filters + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="space-y-6 border-b lg:border-b-0 lg:border-r border-[#e6e0d8] pb-6 lg:pb-0 lg:pr-6">
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a] mb-3">
              Category
            </h3>
            <div className="flex flex-wrap lg:flex-col gap-2">
              {[
                { label: "All Categories", value: "all" },
                { label: "Women", value: "women" },
                { label: "Wedding & Bridal", value: "wedding" },
                { label: "Men", value: "men" },
                { label: "Jewellery", value: "jewellery" },
                { label: "Accessories", value: "accessories" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCategory(opt.value)}
                  className={`text-left text-xs py-1 px-2 lg:px-0 cursor-pointer transition-colors ${
                    category === opt.value
                      ? "font-semibold text-[#8b1e3f]"
                      : "text-[#6e6a66] hover:text-[#1a1a1a]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a] mb-3">
              Designer
            </h3>
            <select
              value={designer}
              onChange={(e) => setDesigner(e.target.value)}
              className="w-full border border-[#e6e0d8] px-3 py-2 text-xs bg-white focus:outline-none"
            >
              <option value="all">All Designers</option>
              {DESIGNERS.map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1a1a1a] mb-3">
              Occasion
            </h3>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full border border-[#e6e0d8] px-3 py-2 text-xs bg-white focus:outline-none"
            >
              <option value="all">All Occasions</option>
              <option value="Bridal">Bridal</option>
              <option value="Sangeet">Sangeet</option>
              <option value="Mehendi">Mehendi</option>
              <option value="Reception">Reception</option>
              <option value="Destination">Destination</option>
            </select>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#1a1a1a] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyReady}
              onChange={(e) => setOnlyReady(e.target.checked)}
              className="accent-[#8b1e3f]"
            />
            Ready to Ship Only
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="text-[11px] uppercase tracking-wider underline text-[#6e6a66] hover:text-[#1a1a1a] cursor-pointer"
          >
            Reset All Filters
          </button>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-[#faf8f5] border border-[#e6e0d8] p-12 text-center">
              <p className="text-sm font-medium text-[#1a1a1a]">
                No designer pieces match your current filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 bg-[#1a1a1a] text-white text-[11px] font-semibold tracking-[0.16em] uppercase px-6 py-3 cursor-pointer"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] mx-auto px-6 py-20 text-center text-xs tracking-widest uppercase text-[#6e6a66]">
          Loading Curated Collection...
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
