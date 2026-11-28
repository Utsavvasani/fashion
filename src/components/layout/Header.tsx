"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  NAV_BY_SEGMENT,
  TOP_SEGMENT_LINKS,
} from "@/constants";
import { CURRENCIES } from "@/utils";
import { CurrencyCode, Designer, Product, TopSegmentKey } from "@/types";
import { PRODUCTS, DESIGNERS } from "@/services/catalog";
import { useAuth, useCart, useCurrency, useWishlist } from "@/hooks";
import {
  BagIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "@/components/ui/Icons";
import { FashionArtwork } from "@/components/ui/FashionArtwork";

interface HeaderProps {
  onOpenSearch: () => void;
}

export function Header({ onOpenSearch }: HeaderProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { currency, setCurrency, format } = useCurrency();
  const { totalItems, openCart } = useCart();
  const { wishlistIds } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSegment, setActiveSegment] = useState<TopSegmentKey>("women");
  const [activeNav, setActiveNav] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [liveProducts, setLiveProducts] = useState<Product[]>(PRODUCTS);
  const [liveDesigners, setLiveDesigners] = useState<Designer[]>(DESIGNERS);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products?.length > 0) setLiveProducts(data.products);
      })
      .catch(() => {});
    fetch("/api/designers")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.designers?.length > 0) setLiveDesigners(data.designers);
      })
      .catch(() => {});
  }, []);

  const currentNav = NAV_BY_SEGMENT[activeSegment] || NAV_BY_SEGMENT.women;
  const activeNavItem = currentNav.find((n) => n.label === activeNav);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return liveProducts.slice(0, 4);
    return liveProducts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.designer.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [liveProducts, searchQuery]);

  const matchedDesigners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return liveDesigners.slice(0, 4);
    return liveDesigners
      .filter((d) => d.name.toLowerCase().includes(q))
      .slice(0, 4);
  }, [liveDesigners, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    const q = searchQuery.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#eeeeee]">
      {/* Tier 1: Top Utility Segment Bar with warm blush tint */}
      <div className="hidden lg:block bg-[#fbf4f0]">
        <div className="max-w-[1360px] mx-auto px-6 lg:px-12 h-10 flex items-center justify-between text-[12px] tracking-[0.06em]">
          <div className="flex items-center gap-7">
            {TOP_SEGMENT_LINKS.map((item) => {
              const isActive = activeSegment === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveSegment(item.key);
                    setActiveNav(null);
                  }}
                  className={`h-10 flex items-center uppercase transition-colors border-b-2 cursor-pointer ${
                    isActive
                      ? "border-black font-semibold text-black"
                      : "border-transparent text-[#222222] hover:text-[#b5451b]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="text-[12px] text-[#222222] tracking-normal">
            For styling assistance &amp; customizations, WhatsApp us at{" "}
            <a
              href="https://wa.me/918291990059"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium text-black hover:text-[#b5451b]"
            >
              +91-8291990059
            </a>
          </div>
        </div>
      </div>

      {/* Tier 2: Brand Logo, Sleek Bottom-Border Search Bar & Action Icons */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 h-16 flex items-center justify-between gap-6 lg:gap-10">
        {/* Left: Mobile Menu + Lowercase 'aza' Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-1 text-black cursor-pointer"
            aria-label="Open navigation menu"
          >
            <MenuIcon className="w-6 h-6" />
          </button>

          <Link
            href="/"
            className="text-[36px] sm:text-[42px] font-medium tracking-[-0.03em] text-[#b5451b] leading-none lowercase select-none"
            aria-label="Aza Fashions Home"
          >
            aza
          </Link>
        </div>

        {/* Center: Sleek Underline Search Bar + Image Search */}
        <div ref={searchRef} className="hidden md:block flex-1 max-w-[580px] relative">
          <form
            onSubmit={handleSearchSubmit}
            className={`flex items-center border-b bg-white transition-colors h-10 px-1 ${
              searchFocused
                ? "border-[#b5451b]"
                : "border-[#dcdcdc] hover:border-[#b0b0b0]"
            }`}
          >
            <button
              type="submit"
              aria-label="Submit search"
              className="text-[#333333] hover:text-[#b5451b] mr-3 shrink-0 cursor-pointer"
            >
              <SearchIcon className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search for products, brands and more"
              className="flex-1 bg-transparent text-[14px] font-light text-[#333333] placeholder:text-[#555555] placeholder:font-light focus:outline-none min-w-0"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="text-[#555555] hover:text-black ml-2 cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            )}

            <span className="h-5 w-px bg-[#d4d4d4] mx-3.5 shrink-0" />

            <button
              type="button"
              onClick={() => {
                setSearchFocused(false);
                onOpenSearch();
              }}
              className="flex items-center gap-2 text-[14px] font-light text-[#333333] hover:text-[#b5451b] shrink-0 cursor-pointer whitespace-nowrap"
            >
              <svg
                className="w-5 h-5 text-[#333333]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 9a2 2 0 012-2h2l1.5-2h7L17 7h2a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <circle cx="12" cy="13" r="3" />
              </svg>
              <span>Image Search</span>
            </button>
          </form>

          {/* Live Search Dropdown */}
          {searchFocused && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#e5e5e5] shadow-2xl z-50 p-4 max-h-[70vh] overflow-y-auto">
              {matchedDesigners.length > 0 && (
                <div className="mb-4">
                  <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#666666] mb-2">
                    {searchQuery ? "Designers" : "Trending Designers"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchedDesigners.map((d) => (
                      <Link
                        key={d.id}
                        href={`/products?designer=${d.slug}`}
                        onClick={() => setSearchFocused(false)}
                        className="px-2.5 py-1 bg-[#faf8f5] border border-[#e5e5e5] text-xs text-[#1a1a1a] hover:border-[#b5451b]"
                      >
                        {d.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#666666] mb-2">
                {searchQuery ? `Matching Pieces (${searchResults.length})` : "Popular Searches"}
              </p>

              {searchResults.length === 0 ? (
                <p className="text-xs text-[#666666] py-3">
                  No pieces found for &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <div className="divide-y divide-[#f3f3f3]">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center gap-3 py-2.5 hover:bg-[#fafafa] px-1 transition-colors"
                    >
                      <div className="w-10 h-13 shrink-0 overflow-hidden border border-[#ececec]">
                        <FashionArtwork
                          palette={product.palette}
                          patternType={product.patternType}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#b5451b]">
                          {product.designer}
                        </p>
                        <p className="text-xs text-[#1a1a1a] truncate">
                          {product.title}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-[#1a1a1a] shrink-0">
                        {format(product.priceInr)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Account, Wishlist, Bag, WhatsApp */}
        <div className="flex items-center gap-4 sm:gap-5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="md:hidden text-[#333333] hover:text-[#b5451b] cursor-pointer"
            aria-label="Search"
          >
            <SearchIcon className="w-6 h-6" />
          </button>

          <Link
            href={isAuthenticated ? "/account" : "/login"}
            className="relative hidden sm:flex items-center text-[#333333] hover:text-[#b5451b] transition-colors"
            aria-label={isAuthenticated ? `Account (${user?.name})` : "Sign In"}
            title={isAuthenticated ? `Account (${user?.name})` : "Sign In"}
          >
            <UserIcon className="w-6 h-6" />
            {isAuthenticated && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#b5451b]" />
            )}
          </Link>

          <Link
            href="/products?filter=wishlist"
            className="relative flex items-center text-[#333333] hover:text-[#b5451b] transition-colors"
            aria-label="Wishlist"
          >
            <HeartIcon className="w-6 h-6" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#b5451b] text-white text-[9px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative flex items-center text-[#333333] hover:text-[#b5451b] transition-colors cursor-pointer"
            aria-label="Shopping Bag"
          >
            <BagIcon className="w-6 h-6" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-black text-white text-[9px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tier 3: Category-Wise Sub-Navigation Bar */}
      <nav
        className="hidden lg:block bg-white relative"
        onMouseLeave={() => setActiveNav(null)}
      >
        <div className="max-w-[1360px] mx-auto px-6 flex items-center justify-center gap-6 xl:gap-7">
          {currentNav.map((item) => (
            <div
              key={item.label}
              onMouseEnter={() => setActiveNav(item.subLinks ? item.label : null)}
              className="relative"
            >
              <Link
                href={item.href}
                className={`block py-2.5 text-[14px] transition-colors border-b-2 whitespace-nowrap ${
                  activeNav === item.label
                    ? "border-[#b5451b] text-[#b5451b]"
                    : "border-transparent hover:text-[#b5451b]"
                } ${
                  item.highlight
                    ? "text-[#b5451b] font-normal"
                    : "text-[#333333] font-light"
                }`}
              >
                {item.label}
              </Link>
            </div>
          ))}
        </div>

        {/* Full-Width 6-Column Mega Menu Dropdown (3 Link Columns + 3 Designer Cards) */}
        {activeNavItem?.subLinks && (
          <div className="absolute left-0 right-0 top-full bg-white border-y border-[#e8e8e8] shadow-xl z-50">
            <div className="max-w-[1320px] mx-auto px-8 py-7 grid grid-cols-12 gap-6">
              {/* Left 3 Link Columns */}
              <div className="col-span-5 grid grid-cols-3 gap-6">
                {activeNavItem.subLinks.map((group) => (
                  <div key={group.title}>
                    <h4 className="text-[14px] font-medium text-[#1a1a1a] mb-3.5">
                      {group.title}
                    </h4>
                    <ul className="space-y-2.5">
                      {group.items.map((sub) => (
                        <li key={sub.label}>
                          <Link
                            href={sub.href}
                            onClick={() => setActiveNav(null)}
                            className={`text-[13px] font-light transition-colors ${
                              sub.label.includes("→")
                                ? "font-medium text-[#1a1a1a] hover:text-[#b5451b]"
                                : "text-[#555555] hover:text-[#b5451b]"
                            }`}
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Right 3 Portrait Designer Cards */}
              {activeNavItem.cards && (
                <div className="col-span-7 grid grid-cols-3 gap-4">
                  {activeNavItem.cards.map((card) => (
                    <Link
                      key={card.designer}
                      href={card.href}
                      onClick={() => setActiveNav(null)}
                      className="group flex flex-col items-center text-center"
                    >
                      <div className="w-full aspect-[3/4] overflow-hidden border border-[#ececec]">
                        <FashionArtwork
                          palette={card.palette}
                          patternType={card.patternType}
                          subLabel="DESIGNER EDIT"
                          label={card.designer}
                          className="group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <span className="text-[13px] font-normal text-[#333333] mt-2.5 group-hover:text-[#b5451b] transition-colors">
                        {card.designer}
                      </span>
                      <span className="text-[10px] tracking-[0.12em] uppercase text-[#666666] font-light mt-0.5">
                        SHOP NOW
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#ebebeb]">
              <span className="text-2xl font-normal text-[#b5451b] lowercase">
                aza
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 cursor-pointer"
                aria-label="Close menu"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Top Segment Switcher */}
            <div className="flex flex-wrap gap-1.5 py-3 border-b border-[#f0f0f0]">
              {TOP_SEGMENT_LINKS.slice(0, 5).map((seg) => (
                <button
                  key={seg.key}
                  type="button"
                  onClick={() => setActiveSegment(seg.key)}
                  className={`px-2.5 py-1 text-[10px] tracking-wider uppercase border cursor-pointer ${
                    activeSegment === seg.key
                      ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b] font-medium"
                      : "border-[#e5e5e5] text-[#555555]"
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>

            <div className="py-4 space-y-1 flex-1">
              {currentNav.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block py-2.5 border-b border-[#f5f5f5] text-xs font-light ${
                    item.highlight ? "text-[#b5451b] font-normal" : "text-[#333333]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-[#ebebeb]">
              <p className="text-[10px] tracking-[0.14em] uppercase text-[#666666] mb-2">
                Currency
              </p>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full border border-[#dcdcdc] px-3 py-2 text-xs"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
