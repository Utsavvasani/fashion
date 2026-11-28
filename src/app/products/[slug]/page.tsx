"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PRODUCTS } from "@/services/catalog";
import { Product } from "@/types";
import { useCart, useCurrency, useWishlist } from "@/hooks";
import { FashionArtwork } from "@/components/ui/FashionArtwork";
import { ProductCard } from "@/components/modules/ProductCard";
import { SizeGuideModal } from "@/components/modules/SizeGuideModal";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
} from "@/components/ui/Icons";

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products?.length > 0) setCatalog(data.products);
      })
      .catch(() => {});
  }, []);

  const product = catalog.find((p) => p.slug === params.slug) || catalog[0];

  const { format } = useCurrency();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "M");
  const [customNote, setCustomNote] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string>("details");
  const [copiedLink, setCopiedLink] = useState(false);

  const wishlisted = isWishlisted(product.id);

  const galleryViews = [
    {
      label: "Front Silhouette",
      subLabel: product.designer,
      title: product.subCategory,
      palette: product.palette,
      pattern: product.patternType,
    },
    {
      label: "Back & Drape",
      subLabel: "BACK VIEW",
      title: product.occasion,
      palette: [product.palette[1], product.palette[0], product.palette[2]] as [string, string, string],
      pattern: "drape" as const,
    },
    {
      label: "Artisanal Detail",
      subLabel: "ATELIER CRAFT",
      title: product.fabric,
      palette: [product.palette[0], product.palette[2], product.palette[1]] as [string, string, string],
      pattern: "zari" as const,
    },
    {
      label: "Ensemble Finish",
      subLabel: product.colors[0] || "Signature",
      title: "Close-Up",
      palette: [product.palette[1], product.palette[2], product.palette[0]] as [string, string, string],
      pattern: product.patternType,
    },
  ];

  const activeView = galleryViews[activeImageIndex] || galleryViews[0];

  const prevImage = () =>
    setActiveImageIndex((prev) => (prev - 1 + galleryViews.length) % galleryViews.length);
  const nextImage = () =>
    setActiveImageIndex((prev) => (prev + 1) % galleryViews.length);

  const related = catalog.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 4);

  const discountPercent = product.originalPriceInr
    ? Math.round(
        ((product.originalPriceInr - product.priceInr) / product.originalPriceInr) * 100
      )
    : 0;

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setPincodeResult(
      `Express delivery available to ${pincode.trim()} • Expected in ${product.deliveryDays}`
    );
  };

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
      {/* Breadcrumb */}
      <nav className="text-[11px] font-light tracking-[0.08em] text-[#666666] mb-6 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#b5451b]">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/products?category=${product.category}`}
          className="capitalize hover:text-[#b5451b]"
        >
          {product.category}
        </Link>
        <span>/</span>
        <Link
          href={`/products?category=${product.category}&sub=${encodeURIComponent(
            product.subCategory
          )}`}
          className="hover:text-[#b5451b]"
        >
          {product.subCategory}
        </Link>
        <span>/</span>
        <span className="text-[#1a1a1a] truncate max-w-[260px] sm:max-w-md">
          {product.title}
        </span>
      </nav>

      {/* Main 2-Column PDP Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-start gap-8 lg:gap-12">
        {/* Left: Clickable Thumbnails + Single Active Image Stage */}
        <div className="lg:col-span-7 lg:sticky lg:top-28 flex flex-col-reverse sm:flex-row sm:items-start gap-4">
          {/* Vertical Thumbnail Strip */}
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible sm:w-20 shrink-0">
            {galleryViews.map((view, idx) => (
              <button
                key={view.label}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-16 sm:w-20 aspect-[3/4] shrink-0 overflow-hidden border transition-all cursor-pointer ${
                  activeImageIndex === idx
                    ? "border-[#b5451b] ring-1 ring-[#b5451b]"
                    : "border-[#e5e5e5] opacity-70 hover:opacity-100"
                }`}
                aria-label={`View ${view.label}`}
              >
                <FashionArtwork
                  palette={view.palette}
                  patternType={view.pattern}
                />
              </button>
            ))}
          </div>

          {/* Single Main Image Viewer */}
          <div className="relative flex-1 aspect-[3/4] bg-[#faf8f5] border border-[#ececec] overflow-hidden group">
            <FashionArtwork
              palette={activeView.palette}
              patternType={activeView.pattern}
              subLabel={activeView.subLabel}
              label={activeView.title}
            />

            {/* Top Left Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {product.readyToShip && (
                <span className="bg-white/95 text-[#1a1a1a] text-[10px] tracking-[0.14em] uppercase px-3 py-1 font-normal border border-[#ececec]">
                  Ready To Ship
                </span>
              )}
              {product.isNew && (
                <span className="bg-[#b5451b] text-white text-[10px] tracking-[0.14em] uppercase px-3 py-1 font-normal">
                  New Season
                </span>
              )}
            </div>

            {/* Top Right Wishlist & Share */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle Wishlist"
                className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                  wishlisted
                    ? "bg-[#b5451b] border-[#b5451b] text-white"
                    : "bg-white/95 border-[#e5e5e5] text-[#333333] hover:border-[#b5451b]"
                }`}
              >
                <HeartIcon className="w-4 h-4" filled={wishlisted} />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="w-9 h-9 rounded-full bg-white/95 border border-[#e5e5e5] flex items-center justify-center text-[#333333] hover:border-[#b5451b] transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" />
                </svg>
              </button>
            </div>

            {copiedLink && (
              <div className="absolute top-16 right-4 bg-[#1a1a1a] text-white text-[10px] px-3 py-1.5 tracking-wider uppercase">
                Link Copied
              </div>
            )}

            {/* Prev / Next Image Buttons */}
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#e5e5e5] flex items-center justify-center text-[#333333] hover:border-[#b5451b] hover:text-[#b5451b] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#e5e5e5] flex items-center justify-center text-[#333333] hover:border-[#b5451b] hover:text-[#b5451b] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>

            {/* Bottom Angle Indicator & Counter */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <span className="bg-white/90 px-3 py-1 text-[10px] tracking-[0.14em] uppercase text-[#333333]">
                {activeView.label}
              </span>
              <span className="bg-white/90 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#333333]">
                {activeImageIndex + 1} / {galleryViews.length}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Product Details */}
        <div className="lg:col-span-5 flex flex-col">
          {/* Designer & SKU */}
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/products?designer=${product.designerSlug}`}
              className="text-sm font-medium tracking-[0.14em] uppercase text-[#1a1a1a] hover:text-[#b5451b] transition-colors"
            >
              {product.designer}
            </Link>
            <span className="text-[11px] font-light text-[#666666]">
              SKU: AZA-{product.id.toUpperCase()}759
            </span>
          </div>

          <h1 className="font-editorial text-2xl sm:text-3xl font-normal text-[#1a1a1a] mt-1.5 leading-snug">
            {product.title}
          </h1>

          {/* Price & Tax */}
          <div className="mt-4 pb-4 border-b border-[#ececec]">
            <div className="flex items-baseline gap-3">
              <span className="text-xl font-medium text-[#1a1a1a]">
                {format(product.priceInr)}
              </span>
              {product.originalPriceInr && (
                <>
                  <span className="text-sm font-light text-[#888888] line-through">
                    {format(product.originalPriceInr)}
                  </span>
                  <span className="text-xs font-normal text-[#b5451b]">
                    ({discountPercent}% OFF)
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] font-light text-[#666666] mt-1">
              Inclusive of all taxes • Free shipping on orders over ₹15,000
            </p>
          </div>

          {/* Offer / Aza Cash Strip */}
          <div className="mt-4 bg-[#fbf4f0] border border-[#f0dfd5] px-4 py-2.5 text-xs font-light text-[#333333] flex items-center justify-between gap-2">
            <span>
              <strong className="font-medium text-[#b5451b]">App Exclusive:</strong>{" "}
              Extra ₹1,000 off with code <span className="font-medium">EXTRAOFF</span>
            </span>
          </div>

          {/* Color */}
          <div className="mt-5 flex items-center gap-2 text-xs">
            <span className="text-[#666666] font-light uppercase tracking-wider text-[11px]">
              Color:
            </span>
            <span className="text-[#1a1a1a] font-normal">
              {product.colors.join(" / ")}
            </span>
          </div>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-normal tracking-[0.16em] uppercase text-[#1a1a1a]">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="text-xs font-light underline text-[#b5451b] hover:text-[#963612] cursor-pointer transition-colors"
              >
                Size Guide
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[48px] px-4 py-2.5 text-xs font-light border transition-colors cursor-pointer ${
                    selectedSize === size
                      ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b] font-normal"
                      : "border-[#dcdcdc] text-[#333333] hover:border-[#1a1a1a]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {selectedSize === "Custom" && (
            <div className="mt-4 bg-[#faf8f5] p-3.5 border border-[#e5e5e5]">
              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                Custom Measurements / Styling Note
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g., Bust 34, Waist 28, Height 5'6"
                className="w-full bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light focus:outline-none focus:border-[#b5451b]"
              />
            </div>
          )}

          {/* Primary CTAs */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => addItem(product, selectedSize, customNote)}
              className="bg-[#b5451b] hover:bg-[#963612] text-white text-xs font-normal tracking-[0.18em] uppercase py-4 transition-colors cursor-pointer"
            >
              Add to Bag
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`border text-xs font-normal tracking-[0.16em] uppercase py-4 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                wishlisted
                  ? "border-[#b5451b] text-[#b5451b] bg-[#fbf4f0]"
                  : "border-[#333333] text-[#333333] hover:border-[#b5451b] hover:text-[#b5451b]"
              }`}
            >
              <HeartIcon className="w-4 h-4" filled={wishlisted} />
              <span>{wishlisted ? "Wishlisted" : "Save to Wishlist"}</span>
            </button>
          </div>

          {/* Estimated Delivery & Pincode Check */}
          <div className="mt-6 border border-[#ececec] p-4 bg-[#faf8f5]">
            <div className="flex items-center gap-2 text-xs text-[#1a1a1a] mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#2e5a44]" />
              <span className="font-normal">
                Estimated Dispatch: <strong>{product.deliveryDays}</strong>
              </span>
            </div>

            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter Pincode / Zip Code"
                className="flex-1 bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light focus:outline-none focus:border-[#b5451b]"
              />
              <button
                type="submit"
                className="px-4 py-2 border border-[#1a1a1a] text-[11px] uppercase tracking-wider hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>

            {pincodeResult && (
              <p className="text-[11px] text-[#2e5a44] mt-2 font-light">
                {pincodeResult}
              </p>
            )}
          </div>

          {/* WhatsApp Customization Assistance */}
          <div className="mt-4 flex items-center justify-between border border-[#ececec] px-4 py-3 text-xs font-light text-[#444444]">
            <span>Need styling help or blouse customization?</span>
            <a
              href="https://wa.me/918291990059"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#b5451b] underline font-normal shrink-0 ml-2"
            >
              Chat with Stylist
            </a>
          </div>

          {/* Collapsible Accordions (Aza Style) */}
          <div className="mt-6 border-t border-[#e5e5e5] divide-y divide-[#e5e5e5]">
            {[
              {
                id: "details",
                title: "Product Details",
                content: (
                  <div className="space-y-2.5 text-xs font-light text-[#444444] leading-relaxed">
                    <p>{product.description}</p>
                    <ul className="list-disc pl-4 space-y-1 text-[11.5px]">
                      <li>Occasion: {product.occasion}</li>
                      <li>Category: {product.subCategory}</li>
                      <li>Tailoring: Standard &amp; Custom Fit Available</li>
                    </ul>
                  </div>
                ),
              },
              {
                id: "fabric",
                title: "Composition & Care",
                content: (
                  <div className="grid grid-cols-2 gap-4 text-xs font-light text-[#444444]">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#888888]">
                        Fabric
                      </span>
                      <span className="text-[#1a1a1a]">{product.fabric}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#888888]">
                        Care Instructions
                      </span>
                      <span className="text-[#1a1a1a]">{product.care}</span>
                    </div>
                  </div>
                ),
              },
              {
                id: "shipping",
                title: "Shipping & Returns",
                content: (
                  <p className="text-xs font-light text-[#444444] leading-relaxed">
                    Dispatched in {product.deliveryDays}. Complimentary insured express shipping via DHL/FedEx worldwide. Eligible for exchange or store credit within 7 days of delivery for non-customized pieces.
                  </p>
                ),
              },
              {
                id: "disclaimer",
                title: "Artisanal Disclaimer",
                content: (
                  <p className="text-xs font-light text-[#444444] leading-relaxed">
                    Each piece is handcrafted by master artisans. Slight variations in hand-embroidery, zari placement, or dye tone are hallmarks of authentic couture craftsmanship.
                  </p>
                ),
              },
            ].map((section) => {
              const isOpen = openAccordion === section.id;
              return (
                <div key={section.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion(isOpen ? "" : section.id)
                    }
                    className="w-full flex items-center justify-between text-left text-xs font-normal tracking-[0.14em] uppercase text-[#1a1a1a] cursor-pointer"
                  >
                    <span>{section.title}</span>
                    <ChevronDownIcon
                      className={`w-4 h-4 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && <div className="pt-3">{section.content}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Related / Complete the Look */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#e5e5e5]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#b5451b]">
                CURATED PAIRINGS
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-[#1a1a1a] mt-1">
                You May Also Like
              </h2>
            </div>
            <Link
              href={`/products?category=${product.category}`}
              className="text-xs font-light underline text-[#333333] hover:text-[#b5451b]"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        defaultCategory={product.category === "men" ? "men" : "women"}
        availableSizes={product.sizes}
        onSelectSize={(size) => setSelectedSize(size)}
      />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-6 py-20 text-center text-xs tracking-widest uppercase text-[#666666]">
          Loading Piece Details...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
