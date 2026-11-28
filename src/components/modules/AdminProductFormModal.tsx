"use client";

import React, { useState } from "react";
import { CloseIcon } from "@/components/ui/Icons";

export interface AdminProductRecord {
  id?: string;
  slug?: string;
  title: string;
  designerId: string;
  category: string;
  subCategory: string;
  occasion: string;
  priceInr: number;
  originalPriceInr?: number | null;
  sizes: string[];
  colors: string[];
  readyToShip: boolean;
  isNew: boolean;
  isBestseller: boolean;
  deliveryDays: string;
  description: string;
  fabric: string;
  care: string;
  palette: [string, string, string];
  patternType: string;
}

interface AdminProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  designers: { id: string; name: string }[];
  initialProduct?: AdminProductRecord | null;
  onSaved: () => void;
}

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Custom", "One Size"];
const PATTERN_TYPES = ["bridal", "drape", "floral", "geometric", "zari", "minimal"];

export function AdminProductFormModal({
  isOpen,
  onClose,
  designers,
  initialProduct,
  onSaved,
}: AdminProductFormModalProps) {
  const isEdit = Boolean(initialProduct?.id);

  const [title, setTitle] = useState(initialProduct?.title || "");
  const [designerId, setDesignerId] = useState(
    initialProduct?.designerId || designers[0]?.id || ""
  );
  const [category, setCategory] = useState(initialProduct?.category || "women");
  const [subCategory, setSubCategory] = useState(
    initialProduct?.subCategory || "Lehengas"
  );
  const [occasion, setOccasion] = useState(initialProduct?.occasion || "Bridal");
  const [priceInr, setPriceInr] = useState(
    initialProduct?.priceInr ? String(initialProduct.priceInr) : ""
  );
  const [originalPriceInr, setOriginalPriceInr] = useState(
    initialProduct?.originalPriceInr
      ? String(initialProduct.originalPriceInr)
      : ""
  );
  const [sizes, setSizes] = useState<string[]>(
    initialProduct?.sizes || ["XS", "S", "M", "L", "XL"]
  );
  const [colorsText, setColorsText] = useState(
    (initialProduct?.colors || ["Crimson", "Gold"]).join(", ")
  );
  const [deliveryDays, setDeliveryDays] = useState(
    initialProduct?.deliveryDays || "3–5 Business Days"
  );
  const [fabric, setFabric] = useState(
    initialProduct?.fabric || "Pure Silk & Organza"
  );
  const [care, setCare] = useState(initialProduct?.care || "Dry Clean Only");
  const [description, setDescription] = useState(
    initialProduct?.description ||
      "Handcrafted luxury couture piece featuring intricate artisanal detailing from our signature atelier."
  );
  const [palette, setPalette] = useState<[string, string, string]>(
    initialProduct?.palette || ["#6D172B", "#9E2A3B", "#D4AF37"]
  );
  const [patternType, setPatternType] = useState(
    initialProduct?.patternType || "zari"
  );
  const [readyToShip, setReadyToShip] = useState(
    initialProduct?.readyToShip ?? true
  );
  const [isNew, setIsNew] = useState(initialProduct?.isNew ?? true);
  const [isBestseller, setIsBestseller] = useState(
    initialProduct?.isBestseller ?? false
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const toggleSize = (s: string) => {
    setSizes((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      title,
      designerId,
      category,
      subCategory,
      occasion,
      priceInr: Number(priceInr),
      originalPriceInr: originalPriceInr ? Number(originalPriceInr) : null,
      sizes: sizes.length > 0 ? sizes : ["M"],
      colors: colorsText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      deliveryDays,
      fabric,
      care,
      description,
      palette,
      patternType,
      readyToShip,
      isNew,
      isBestseller,
    };

    try {
      const url = isEdit
        ? `/api/admin/products/${initialProduct!.id}`
        : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to save product");
        setSaving(false);
        return;
      }

      setSaving(false);
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving product");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-white border border-[#e5e5e5] shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-[#ececec] bg-[#fbf4f0] flex items-center justify-between sticky top-0 z-10">
          <div>
            <span className="text-[10px] tracking-[0.22em] uppercase text-[#b5451b]">
              FULL PRODUCT DETAILS EDITOR
            </span>
            <h3 className="font-editorial text-2xl font-normal text-[#1a1a1a]">
              {isEdit ? "Edit Product Details" : "Add New Couture Product"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-[#333333] hover:text-[#b5451b] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {error && (
            <div className="bg-[#fdf2f0] border border-[#f5c2b8] text-[#b5451b] px-3.5 py-2.5">
              {error}
            </div>
          )}

          {/* Basic Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Embroidered Peplum Jacket with Flared Sharara"
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light focus:outline-none focus:border-[#b5451b]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Designer *
              </label>
              <select
                value={designerId}
                onChange={(e) => setDesignerId(e.target.value)}
                required
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light bg-white focus:outline-none focus:border-[#b5451b]"
              >
                {designers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Classification */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light bg-white"
              >
                <option value="women">women</option>
                <option value="wedding">wedding</option>
                <option value="men">men</option>
                <option value="jewellery">jewellery</option>
                <option value="accessories">accessories</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Sub-Category / Style
              </label>
              <input
                type="text"
                required
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder="Lehengas, Sarees, Sherwanis..."
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Occasion
              </label>
              <input
                type="text"
                required
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                placeholder="Bridal, Sangeet, Mehendi..."
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
          </div>

          {/* Pricing & Delivery */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Selling Price (INR) *
              </label>
              <input
                type="number"
                required
                min={100}
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                placeholder="e.g. 92000"
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Original MRP (INR, optional)
              </label>
              <input
                type="number"
                min={0}
                value={originalPriceInr}
                onChange={(e) => setOriginalPriceInr(e.target.value)}
                placeholder="For % OFF badge"
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Delivery Estimate
              </label>
              <input
                type="text"
                required
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
                placeholder="3–5 Business Days"
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
          </div>

          {/* Sizes */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-2">
              Available Sizes
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSize(s)}
                  className={`px-3 py-1.5 border cursor-pointer transition-colors ${
                    sizes.includes(s)
                      ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                      : "border-[#dcdcdc] text-[#555555]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Colors, Fabric, Care */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Colors (comma-separated)
              </label>
              <input
                type="text"
                value={colorsText}
                onChange={(e) => setColorsText(e.target.value)}
                placeholder="Crimson, Antique Gold"
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Fabric / Composition
              </label>
              <input
                type="text"
                required
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                placeholder="Pure Silk Velvet & Organza"
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
                Care Instructions
              </label>
              <input
                type="text"
                required
                value={care}
                onChange={(e) => setCare(e.target.value)}
                placeholder="Dry Clean Only"
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light"
              />
            </div>
          </div>

          {/* Atelier Description */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-1">
              Atelier Notes / Product Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#dcdcdc] px-3 py-2 font-light focus:outline-none focus:border-[#b5451b]"
            />
          </div>

          {/* Visual Lookbook Palette & Pattern */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#f0f0f0]">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-2">
                Lookbook Artwork Palette (3 Colors)
              </label>
              <div className="flex items-center gap-3">
                {palette.map((hex, i) => (
                  <label key={i} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="color"
                      value={hex}
                      onChange={(e) => {
                        const next: [string, string, string] = [...palette] as [
                          string,
                          string,
                          string,
                        ];
                        next[i] = e.target.value;
                        setPalette(next);
                      }}
                      className="w-8 h-8 border border-[#dcdcdc] cursor-pointer"
                    />
                    <span className="text-[11px] font-light text-[#666666]">
                      {hex}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#666666] mb-2">
                Lookbook Pattern Style
              </label>
              <select
                value={patternType}
                onChange={(e) => setPatternType(e.target.value)}
                className="w-full border border-[#dcdcdc] px-3 py-2 font-light bg-white capitalize"
              >
                {PATTERN_TYPES.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-[#f0f0f0]">
            <label className="flex items-center gap-2 font-light cursor-pointer">
              <input
                type="checkbox"
                checked={readyToShip}
                onChange={(e) => setReadyToShip(e.target.checked)}
                className="accent-[#b5451b]"
              />
              Ready to Ship
            </label>
            <label className="flex items-center gap-2 font-light cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="accent-[#b5451b]"
              />
              New Season
            </label>
            <label className="flex items-center gap-2 font-light cursor-pointer">
              <input
                type="checkbox"
                checked={isBestseller}
                onChange={(e) => setIsBestseller(e.target.checked)}
                className="accent-[#b5451b]"
              />
              Bestseller
            </label>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-[#ececec] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border border-[#dcdcdc] px-5 py-2.5 uppercase tracking-wider text-[#333333] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#b5451b] hover:bg-[#963612] text-white px-7 py-2.5 uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isEdit
                ? "Update Product"
                : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
