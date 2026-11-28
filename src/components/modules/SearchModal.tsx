"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { PRODUCTS, DESIGNERS } from "@/services/catalog";
import { Designer, Product } from "@/types";
import { useCurrency } from "@/hooks";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { FashionArtwork } from "@/components/ui/FashionArtwork";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [catalogDesigners, setCatalogDesigners] = useState<Designer[]>(DESIGNERS);
  const { format } = useCurrency();

  useEffect(() => {
    if (!isOpen) return;
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products?.length > 0) setCatalogProducts(data.products);
      })
      .catch(() => {});
    fetch("/api/designers")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.designers?.length > 0) setCatalogDesigners(data.designers);
      })
      .catch(() => {});
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogProducts.slice(0, 4);
    return catalogProducts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.designer.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [catalogProducts, query]);

  const matchedDesigners = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogDesigners.slice(0, 4);
    return catalogDesigners
      .filter((d) => d.name.toLowerCase().includes(q))
      .slice(0, 4);
  }, [catalogDesigners, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-white shadow-2xl border border-[#e6e0d8] p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center gap-3 pb-4 border-b border-[#e6e0d8]">
          <SearchIcon className="w-5 h-5 text-[#6e6a66]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for lehengas, sarees, designers, or occasions..."
            className="flex-1 text-sm text-[#1a1a1a] placeholder:text-[#9c968e] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#6e6a66] hover:text-[#1a1a1a] cursor-pointer"
            aria-label="Close search"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Designers Quick Links */}
        {matchedDesigners.length > 0 && (
          <div className="mt-5">
            <h4 className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6e6a66] mb-2.5">
              {query ? "Matching Designers" : "Trending Designers"}
            </h4>
            <div className="flex flex-wrap gap-2">
              {matchedDesigners.map((d) => (
                <Link
                  key={d.id}
                  href={`/products?designer=${d.slug}`}
                  onClick={onClose}
                  className="px-3 py-1.5 bg-[#fbf4f0] border border-[#e5e5e5] text-xs font-light text-[#333333] hover:border-[#b5451b] transition-colors"
                >
                  {d.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Product Results */}
        <div className="mt-6">
          <h4 className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6e6a66] mb-3">
            {query ? `Results (${results.length})` : "Curated Recommendations"}
          </h4>

          {results.length === 0 ? (
            <p className="text-xs text-[#6e6a66] py-6">
              No pieces matched &ldquo;{query}&rdquo;. Try searching for &ldquo;Lehenga&rdquo;, &ldquo;Sherwani&rdquo;, or &ldquo;Seema Gujral&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={onClose}
                  className="flex gap-3 p-2 hover:bg-[#faf8f5] transition-colors border border-transparent hover:border-[#e6e0d8]"
                >
                  <div className="w-16 h-20 shrink-0 overflow-hidden">
                    <FashionArtwork
                      palette={product.palette}
                      patternType={product.patternType}
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <span className="text-[10px] font-normal tracking-[0.14em] uppercase text-[#b5451b]">
                      {product.designer}
                    </span>
                    <span className="text-xs text-[#1a1a1a] line-clamp-1 mt-0.5">
                      {product.title}
                    </span>
                    <span className="text-xs font-medium text-[#6e6a66] mt-1">
                      {format(product.priceInr)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
