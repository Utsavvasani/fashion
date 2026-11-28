"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PRODUCTS, DESIGNERS } from "@/services/catalog";
import { Product } from "@/types";
import { useWishlist } from "@/hooks";
import { ProductCard } from "@/components/modules/ProductCard";
import { CloseIcon } from "@/components/ui/Icons";

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Women", value: "women" },
  { label: "Wedding & Bridal", value: "wedding" },
  { label: "Men", value: "men" },
  { label: "Jewellery", value: "jewellery" },
  { label: "Accessories", value: "accessories" },
];

const SUB_CATEGORIES = [
  "Lehengas",
  "Sarees",
  "Kurta Sets",
  "Anarkalis",
  "Sharara Sets",
  "Gowns",
  "Sherwanis",
  "Bandhgalas",
  "Chokers",
  "Clutches",
];

const OCCASION_OPTIONS = ["Bridal", "Sangeet", "Mehendi", "Reception", "Destination"];

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "Custom", "One Size"];

const PRICE_RANGES = [
  { label: "All Prices", value: "all" },
  { label: "Under ₹50,000", value: "0-50000" },
  { label: "₹50,000 – ₹1,25,000", value: "50000-125000" },
  { label: "Above ₹1,25,000", value: "125000-9999999" },
];

type MobileFilterTab =
  | "category"
  | "sub"
  | "designer"
  | "occasion"
  | "size"
  | "price"
  | "availability";

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { wishlistIds } = useWishlist();
  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);
  const [mobileFilterTab, setMobileFilterTab] =
    useState<MobileFilterTab>("category");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products?.length > 0) setCatalog(data.products);
      })
      .catch(() => {});
  }, []);

  // Single source of truth: URL searchParams
  const category = searchParams.get("category") || "all";
  const sub = searchParams.get("sub") || "all";
  const designer = searchParams.get("designer") || "all";
  const occasion = searchParams.get("occasion") || "all";
  const size = searchParams.get("size") || "all";
  const price = searchParams.get("price") || "all";
  const onlyReady = searchParams.get("ready") === "true";
  const filter = searchParams.get("filter") || "";
  const query = searchParams.get("q") || "";
  const sortBy = (searchParams.get("sort") || "featured") as
    | "featured"
    | "price-asc"
    | "price-desc";

  const updateParam = (key: string, value: string | boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (
      value === "" ||
      value === "all" ||
      value === false ||
      (key === "sort" && value === "featured")
    ) {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  const resetFilters = () => {
    router.replace("/products", { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let list = [...catalog];

    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.designer.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (filter === "wishlist") {
      list = list.filter((p) => wishlistIds.includes(p.id));
    } else if (filter === "new") {
      list = list.filter((p) => p.isNew);
    } else if (filter === "bestseller") {
      list = list.filter((p) => p.isBestseller);
    } else if (filter === "sale") {
      list = list.filter((p) => Boolean(p.originalPriceInr));
    }

    if (category !== "all") {
      if (category === "women") {
        list = list.filter(
          (p) => p.category === "women" || p.category === "wedding"
        );
      } else {
        list = list.filter((p) => p.category === category);
      }
    }

    if (sub !== "all") {
      list = list.filter(
        (p) => p.subCategory.toLowerCase() === sub.toLowerCase()
      );
    }

    if (designer !== "all") {
      list = list.filter((p) => p.designerSlug === designer);
    }

    if (occasion !== "all") {
      list = list.filter(
        (p) => p.occasion.toLowerCase() === occasion.toLowerCase()
      );
    }

    if (size !== "all") {
      list = list.filter((p) => p.sizes.includes(size));
    }

    if (price !== "all") {
      const [minStr, maxStr] = price.split("-");
      const min = Number(minStr) || 0;
      const max = Number(maxStr) || Infinity;
      list = list.filter((p) => p.priceInr >= min && p.priceInr <= max);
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
    catalog,
    category,
    sub,
    designer,
    occasion,
    size,
    price,
    onlyReady,
    filter,
    query,
    sortBy,
    wishlistIds,
  ]);

  // Active Filter Chips
  const activeChips: { key: string; label: string }[] = [];
  if (query) activeChips.push({ key: "q", label: `Search: "${query}"` });
  if (filter) activeChips.push({ key: "filter", label: `Edit: ${filter}` });
  if (category !== "all")
    activeChips.push({ key: "category", label: `Category: ${category}` });
  if (sub !== "all") activeChips.push({ key: "sub", label: `Style: ${sub}` });
  if (designer !== "all") {
    const dName = DESIGNERS.find((d) => d.slug === designer)?.name || designer;
    activeChips.push({ key: "designer", label: `Designer: ${dName}` });
  }
  if (occasion !== "all")
    activeChips.push({ key: "occasion", label: `Occasion: ${occasion}` });
  if (size !== "all") activeChips.push({ key: "size", label: `Size: ${size}` });
  if (price !== "all") {
    const pLabel = PRICE_RANGES.find((r) => r.value === price)?.label || price;
    activeChips.push({ key: "price", label: pLabel });
  }
  if (onlyReady) activeChips.push({ key: "ready", label: "Ready to Ship" });

  const mobileTabs: {
    id: MobileFilterTab;
    label: string;
    hasActive: boolean;
  }[] = [
    { id: "category", label: "Category", hasActive: category !== "all" },
    { id: "sub", label: "Style", hasActive: sub !== "all" },
    { id: "designer", label: "Designer", hasActive: designer !== "all" },
    { id: "occasion", label: "Occasion", hasActive: occasion !== "all" },
    { id: "size", label: "Size", hasActive: size !== "all" },
    { id: "price", label: "Price", hasActive: price !== "all" },
    {
      id: "availability",
      label: "Dispatch & Sale",
      hasActive: onlyReady || filter === "sale",
    },
  ];

  const renderDesktopSidebar = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#1a1a1a] mb-3">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          {CATEGORY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateParam("category", opt.value)}
              className={`text-left text-xs py-1 cursor-pointer transition-colors ${
                category === opt.value
                  ? "font-normal text-[#b5451b]"
                  : "font-light text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#f0f0f0]">
        <h3 className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#1a1a1a] mb-3">
          Style / Sub-Category
        </h3>
        <select
          value={sub}
          onChange={(e) => updateParam("sub", e.target.value)}
          className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light bg-white focus:outline-none focus:border-[#b5451b]"
        >
          <option value="all">All Styles</option>
          {SUB_CATEGORIES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-[#f0f0f0]">
        <h3 className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#1a1a1a] mb-3">
          Designer
        </h3>
        <select
          value={designer}
          onChange={(e) => updateParam("designer", e.target.value)}
          className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light bg-white focus:outline-none focus:border-[#b5451b]"
        >
          <option value="all">All Designers</option>
          {DESIGNERS.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-[#f0f0f0]">
        <h3 className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#1a1a1a] mb-3">
          Occasion
        </h3>
        <select
          value={occasion}
          onChange={(e) => updateParam("occasion", e.target.value)}
          className="w-full border border-[#dcdcdc] px-3 py-2 text-xs font-light bg-white focus:outline-none focus:border-[#b5451b]"
        >
          <option value="all">All Occasions</option>
          {OCCASION_OPTIONS.map((occ) => (
            <option key={occ} value={occ}>
              {occ}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-[#f0f0f0]">
        <h3 className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#1a1a1a] mb-3">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => updateParam("size", size === s ? "all" : s)}
              className={`px-2.5 py-1 text-[11px] font-light border transition-colors cursor-pointer ${
                size === s
                  ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                  : "border-[#dcdcdc] text-[#444444] hover:border-[#1a1a1a]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#f0f0f0]">
        <h3 className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#1a1a1a] mb-3">
          Price Range
        </h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => updateParam("price", r.value)}
              className={`block text-left text-xs py-0.5 cursor-pointer transition-colors ${
                price === r.value
                  ? "font-normal text-[#b5451b]"
                  : "font-light text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#f0f0f0] space-y-3">
        <label className="flex items-center gap-2.5 text-xs font-light text-[#333333] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyReady}
            onChange={(e) => updateParam("ready", e.target.checked)}
            className="accent-[#b5451b]"
          />
          Ready to Ship Only
        </label>

        <label className="flex items-center gap-2.5 text-xs font-light text-[#333333] cursor-pointer">
          <input
            type="checkbox"
            checked={filter === "sale"}
            onChange={(e) => updateParam("filter", e.target.checked ? "sale" : "")}
            className="accent-[#b5451b]"
          />
          On Sale Only
        </label>
      </div>

      {activeChips.length > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="text-[11px] uppercase tracking-wider underline text-[#666666] hover:text-[#b5451b] cursor-pointer"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 pb-24 lg:pb-12">
      {/* Page Title & Desktop Sort Bar */}
      <div className="border-b border-[#ececec] pb-5 mb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#b5451b] font-normal">
            CURATED COLLECTION
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-1 capitalize">
            {filter === "wishlist"
              ? "Your Saved Wishlist"
              : filter === "sale"
              ? "Black Friday Sale"
              : sub !== "all"
              ? sub
              : category !== "all"
              ? `${category} Couture`
              : "All Designer Wear"}
          </h1>
          <p className="text-xs font-light text-[#666666] mt-1">
            Showing {filteredProducts.length} handcrafted pieces
          </p>
        </div>

        <div className="hidden lg:flex items-center gap-2.5">
          <label
            htmlFor="sort-select"
            className="text-[11px] uppercase tracking-wider text-[#666666]"
          >
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="border border-[#dcdcdc] px-3 py-2 text-xs font-light bg-white focus:outline-none focus:border-[#b5451b]"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Mobile Quick One-Tap Filter Strip */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-3 mb-4">
        <button
          type="button"
          onClick={() => updateParam("ready", !onlyReady)}
          className={`shrink-0 px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
            onlyReady
              ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
              : "border-[#dcdcdc] text-[#444444] bg-white"
          }`}
        >
          Ready to Ship
        </button>
        <button
          type="button"
          onClick={() =>
            updateParam("filter", filter === "sale" ? "" : "sale")
          }
          className={`shrink-0 px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
            filter === "sale"
              ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
              : "border-[#dcdcdc] text-[#444444] bg-white"
          }`}
        >
          On Sale
        </button>
        {["Lehengas", "Sarees", "Kurta Sets", "Sherwanis"].map((style) => (
          <button
            key={style}
            type="button"
            onClick={() => updateParam("sub", sub === style ? "all" : style)}
            className={`shrink-0 px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
              sub === style
                ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                : "border-[#dcdcdc] text-[#444444] bg-white"
            }`}
          >
            {style}
          </button>
        ))}
        <button
          type="button"
          onClick={() =>
            updateParam("price", price === "0-50000" ? "all" : "0-50000")
          }
          className={`shrink-0 px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
            price === "0-50000"
              ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
              : "border-[#dcdcdc] text-[#444444] bg-white"
          }`}
        >
          Under ₹50K
        </button>
      </div>

      {/* Active Filter Chips Bar */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => updateParam(chip.key, "")}
              className="inline-flex items-center gap-1.5 bg-[#fbf4f0] border border-[#f0dfd5] px-3 py-1 text-[11px] font-light text-[#333333] hover:border-[#b5451b] cursor-pointer"
            >
              <span>{chip.label}</span>
              <CloseIcon className="w-3 h-3 text-[#b5451b]" />
            </button>
          ))}
          <button
            type="button"
            onClick={resetFilters}
            className="text-[11px] underline text-[#666666] hover:text-[#b5451b] ml-2 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Layout: Desktop Sidebar Filters + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="hidden lg:block border-r border-[#ececec] pr-6">
          {renderDesktopSidebar()}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-[#faf8f5] border border-[#ececec] p-12 text-center">
              <p className="text-sm font-normal text-[#1a1a1a]">
                No designer pieces match your current filters.
              </p>
              <p className="text-xs font-light text-[#666666] mt-1">
                Try removing a filter or exploring all couture pieces.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 bg-[#b5451b] hover:bg-[#963612] text-white text-[11px] font-normal tracking-[0.16em] uppercase px-6 py-3 cursor-pointer transition-colors"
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

      {/* Sticky Mobile Bottom Bar: SORT | FILTER */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#e5e5e5] grid grid-cols-2 divide-x divide-[#e5e5e5] shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <button
          type="button"
          onClick={() => setMobileSortOpen(true)}
          className="py-3.5 flex items-center justify-center gap-2 text-xs font-normal tracking-[0.14em] uppercase text-[#1a1a1a] active:bg-[#faf8f5] cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h12M3 12h9M3 17h6M17 4v16m0 0l-3-3m3 3l3-3" />
          </svg>
          <span>Sort</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="py-3.5 flex items-center justify-center gap-2 text-xs font-normal tracking-[0.14em] uppercase text-[#1a1a1a] active:bg-[#faf8f5] cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h18l-7 8v6l-4-2v-4L3 5z" />
          </svg>
          <span>
            Filter {activeChips.length > 0 ? `(${activeChips.length})` : ""}
          </span>
        </button>
      </div>

      {/* Mobile 2-Pane Filter Sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col bg-white">
          {/* Sheet Header */}
          <div className="px-5 py-4 border-b border-[#ececec] flex items-center justify-between">
            <span className="text-xs font-medium tracking-[0.16em] uppercase text-[#1a1a1a]">
              Filters {activeChips.length > 0 ? `(${activeChips.length})` : ""}
            </span>
            <div className="flex items-center gap-4">
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-light text-[#b5451b] underline cursor-pointer"
                >
                  Clear All
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1 cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 2-Pane Split Body */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Category Rail */}
            <div className="w-[36%] bg-[#faf8f5] border-r border-[#ececec] overflow-y-auto">
              {mobileTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMobileFilterTab(t.id)}
                  className={`w-full text-left px-4 py-4 text-xs border-b border-[#f0ece6] flex items-center justify-between cursor-pointer ${
                    mobileFilterTab === t.id
                      ? "bg-white font-medium text-[#b5451b] border-l-2 border-l-[#b5451b]"
                      : "font-light text-[#444444]"
                  }`}
                >
                  <span>{t.label}</span>
                  {t.hasActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#b5451b]" />
                  )}
                </button>
              ))}
            </div>

            {/* Right Options Pane */}
            <div className="flex-1 bg-white overflow-y-auto p-5 space-y-2">
              {mobileFilterTab === "category" &&
                CATEGORY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateParam("category", opt.value)}
                    className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                      category === opt.value
                        ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                        : "border-transparent text-[#333333] font-light"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {category === opt.value && <span>✓</span>}
                  </button>
                ))}

              {mobileFilterTab === "sub" && (
                <>
                  <button
                    type="button"
                    onClick={() => updateParam("sub", "all")}
                    className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                      sub === "all"
                        ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                        : "border-transparent text-[#333333] font-light"
                    }`}
                  >
                    <span>All Styles</span>
                    {sub === "all" && <span>✓</span>}
                  </button>
                  {SUB_CATEGORIES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateParam("sub", sub === s ? "all" : s)}
                      className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                        sub === s
                          ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                          : "border-transparent text-[#333333] font-light"
                      }`}
                    >
                      <span>{s}</span>
                      {sub === s && <span>✓</span>}
                    </button>
                  ))}
                </>
              )}

              {mobileFilterTab === "designer" && (
                <>
                  <button
                    type="button"
                    onClick={() => updateParam("designer", "all")}
                    className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                      designer === "all"
                        ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                        : "border-transparent text-[#333333] font-light"
                    }`}
                  >
                    <span>All Designers</span>
                    {designer === "all" && <span>✓</span>}
                  </button>
                  {DESIGNERS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() =>
                        updateParam("designer", designer === d.slug ? "all" : d.slug)
                      }
                      className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                        designer === d.slug
                          ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                          : "border-transparent text-[#333333] font-light"
                      }`}
                    >
                      <span>{d.name}</span>
                      {designer === d.slug && <span>✓</span>}
                    </button>
                  ))}
                </>
              )}

              {mobileFilterTab === "occasion" && (
                <>
                  <button
                    type="button"
                    onClick={() => updateParam("occasion", "all")}
                    className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                      occasion === "all"
                        ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                        : "border-transparent text-[#333333] font-light"
                    }`}
                  >
                    <span>All Occasions</span>
                    {occasion === "all" && <span>✓</span>}
                  </button>
                  {OCCASION_OPTIONS.map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() =>
                        updateParam("occasion", occasion === occ ? "all" : occ)
                      }
                      className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                        occasion === occ
                          ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                          : "border-transparent text-[#333333] font-light"
                      }`}
                    >
                      <span>{occ}</span>
                      {occasion === occ && <span>✓</span>}
                    </button>
                  ))}
                </>
              )}

              {mobileFilterTab === "size" && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SIZE_OPTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateParam("size", size === s ? "all" : s)}
                      className={`px-4 py-2.5 text-xs border cursor-pointer ${
                        size === s
                          ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                          : "border-[#dcdcdc] text-[#333333] font-light"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {mobileFilterTab === "price" &&
                PRICE_RANGES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => updateParam("price", r.value)}
                    className={`w-full text-left py-2.5 px-3 text-xs border flex items-center justify-between cursor-pointer ${
                      price === r.value
                        ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                        : "border-transparent text-[#333333] font-light"
                    }`}
                  >
                    <span>{r.label}</span>
                    {price === r.value && <span>✓</span>}
                  </button>
                ))}

              {mobileFilterTab === "availability" && (
                <div className="space-y-3 pt-1">
                  <label className="flex items-center gap-3 py-2 text-xs font-light text-[#333333] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyReady}
                      onChange={(e) => updateParam("ready", e.target.checked)}
                      className="accent-[#b5451b] w-4 h-4"
                    />
                    Ready to Ship Only
                  </label>
                  <label className="flex items-center gap-3 py-2 text-xs font-light text-[#333333] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filter === "sale"}
                      onChange={(e) =>
                        updateParam("filter", e.target.checked ? "sale" : "")
                      }
                      className="accent-[#b5451b] w-4 h-4"
                    />
                    On Sale Only
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Sheet Sticky Footer */}
          <div className="px-5 py-3.5 border-t border-[#ececec] grid grid-cols-2 gap-3 bg-white">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="border border-[#dcdcdc] py-3 text-xs uppercase tracking-wider text-[#333333] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="bg-[#b5451b] text-white py-3 text-xs uppercase tracking-wider cursor-pointer"
            >
              View {filteredProducts.length} Pieces
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sort Bottom Sheet */}
      {mobileSortOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileSortOpen(false)}
          />
          <div className="relative bg-white rounded-t-lg p-5 space-y-2">
            <div className="flex items-center justify-between pb-3 border-b border-[#ececec]">
              <span className="text-xs font-medium tracking-[0.16em] uppercase text-[#1a1a1a]">
                Sort By
              </span>
              <button
                type="button"
                onClick={() => setMobileSortOpen(false)}
                aria-label="Close sort"
                className="p-1 cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            {[
              { label: "Featured", value: "featured" },
              { label: "Price: Low to High", value: "price-asc" },
              { label: "Price: High to Low", value: "price-desc" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  updateParam("sort", opt.value);
                  setMobileSortOpen(false);
                }}
                className={`w-full text-left py-3 px-3 text-xs flex items-center justify-between cursor-pointer ${
                  sortBy === opt.value
                    ? "bg-[#fbf4f0] text-[#b5451b] font-medium"
                    : "text-[#333333] font-light"
                }`}
              >
                <span>{opt.label}</span>
                {sortBy === opt.value && <span>✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-6 py-20 text-center text-xs tracking-widest uppercase text-[#666666]">
          Loading Curated Collection...
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
