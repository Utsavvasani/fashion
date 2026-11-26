"use client";

import React, { useState } from "react";
import { CloseIcon } from "@/components/ui/Icons";

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCategory?: "women" | "men";
  availableSizes?: string[];
  onSelectSize?: (size: string) => void;
}

const WOMEN_SIZES = [
  { size: "XS", us: "2", uk: "6", bust: 32, waist: 25, hip: 35, shoulder: 13.5 },
  { size: "S", us: "4", uk: "8", bust: 34, waist: 27, hip: 37, shoulder: 14 },
  { size: "M", us: "6", uk: "10", bust: 36, waist: 29, hip: 39, shoulder: 14.5 },
  { size: "L", us: "8", uk: "12", bust: 38, waist: 31, hip: 41, shoulder: 15 },
  { size: "XL", us: "10", uk: "14", bust: 40, waist: 33, hip: 43, shoulder: 15.5 },
  { size: "XXL", us: "12", uk: "16", bust: 42, waist: 35, hip: 45, shoulder: 16 },
];

const MEN_SIZES = [
  { size: "S", label: "S (36)", chest: 36, waist: 30, shoulder: 17, kurtaLen: 40, sleeve: 24.5 },
  { size: "M", label: "M (38)", chest: 38, waist: 32, shoulder: 17.5, kurtaLen: 41, sleeve: 25 },
  { size: "L", label: "L (40)", chest: 40, waist: 34, shoulder: 18, kurtaLen: 42, sleeve: 25.5 },
  { size: "XL", label: "XL (42)", chest: 42, waist: 36, shoulder: 18.5, kurtaLen: 43, sleeve: 26 },
  { size: "XXL", label: "XXL (44)", chest: 44, waist: 38, shoulder: 19, kurtaLen: 44, sleeve: 26.5 },
];

const MEASURE_TIPS = [
  {
    title: "Bust / Chest",
    desc: "Measure around the fullest part of your bust/chest, keeping the measuring tape parallel to the floor.",
  },
  {
    title: "Natural Waist",
    desc: "Measure around the narrowest part of your torso (typically 1–2 inches above your belly button).",
  },
  {
    title: "Hip",
    desc: "Stand with feet together and measure around the fullest part of your hips and seat.",
  },
  {
    title: "Shoulder",
    desc: "Measure straight across the back from the outer edge of one shoulder bone to the other.",
  },
  {
    title: "Custom Tailoring",
    desc: "Between sizes or prefer a bespoke bridal fit? Select 'Custom' on the product page to submit your exact measurements.",
  },
];

export function SizeGuideModal({
  isOpen,
  onClose,
  defaultCategory = "women",
  availableSizes = [],
  onSelectSize,
}: SizeGuideModalProps) {
  const [tab, setTab] = useState<"women" | "men" | "measure">(defaultCategory);
  const [unit, setUnit] = useState<"in" | "cm">("in");

  if (!isOpen) return null;

  const convert = (valInInches: number) => {
    if (unit === "in") return `${valInInches}"`;
    return `${(valInInches * 2.54).toFixed(1)} cm`;
  };

  const handleRowPick = (size: string) => {
    if (onSelectSize && availableSizes.includes(size)) {
      onSelectSize(size);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-white border border-[#e5e5e5] shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 border-b border-[#ececec] bg-[#fbf4f0] flex items-center justify-between">
          <div>
            <span className="text-[10px] tracking-[0.22em] uppercase text-[#b5451b]">
              AZA FIT &amp; TAILORING
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-[#1a1a1a] mt-0.5">
              Size Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1 text-[#333333] hover:text-[#b5451b] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs & Unit Switcher */}
        <div className="px-6 sm:px-8 pt-5 pb-4 border-b border-[#f0f0f0] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            {[
              { id: "women", label: "Women's Couture" },
              { id: "men", label: "Men's Couture" },
              { id: "measure", label: "How to Measure" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as "women" | "men" | "measure")}
                className={`pb-2 text-[13px] border-b-2 transition-colors cursor-pointer ${
                  tab === item.id
                    ? "border-[#b5451b] text-[#b5451b] font-normal"
                    : "border-transparent text-[#555555] font-light hover:text-[#1a1a1a]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab !== "measure" && (
            <div className="inline-flex border border-[#dcdcdc] text-[11px]">
              <button
                type="button"
                onClick={() => setUnit("in")}
                className={`px-3 py-1 cursor-pointer transition-colors ${
                  unit === "in"
                    ? "bg-[#1a1a1a] text-white"
                    : "bg-white text-[#555555] hover:text-[#1a1a1a]"
                }`}
              >
                INCHES
              </button>
              <button
                type="button"
                onClick={() => setUnit("cm")}
                className={`px-3 py-1 cursor-pointer transition-colors ${
                  unit === "cm"
                    ? "bg-[#1a1a1a] text-white"
                    : "bg-white text-[#555555] hover:text-[#1a1a1a]"
                }`}
              >
                CM
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8">
          {tab === "women" && (
            <div className="overflow-x-auto">
              <p className="text-xs font-light text-[#666666] mb-4">
                Standard Indian designer body measurements. Click an available size row to select it.
              </p>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#e5e5e5] bg-[#faf8f5] text-[11px] uppercase tracking-wider text-[#555555]">
                    <th className="py-3 px-3 font-medium">Size</th>
                    <th className="py-3 px-3 font-medium">US</th>
                    <th className="py-3 px-3 font-medium">UK</th>
                    <th className="py-3 px-3 font-medium">Bust</th>
                    <th className="py-3 px-3 font-medium">Waist</th>
                    <th className="py-3 px-3 font-medium">Hip</th>
                    <th className="py-3 px-3 font-medium">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0] font-light text-[#333333]">
                  {WOMEN_SIZES.map((row) => {
                    const isAvailable = availableSizes.includes(row.size);
                    return (
                      <tr
                        key={row.size}
                        onClick={() => handleRowPick(row.size)}
                        className={`transition-colors ${
                          isAvailable
                            ? "hover:bg-[#fbf4f0] cursor-pointer"
                            : "opacity-60"
                        }`}
                      >
                        <td className="py-3 px-3 font-medium text-[#1a1a1a]">
                          {row.size}
                        </td>
                        <td className="py-3 px-3">{row.us}</td>
                        <td className="py-3 px-3">{row.uk}</td>
                        <td className="py-3 px-3">{convert(row.bust)}</td>
                        <td className="py-3 px-3">{convert(row.waist)}</td>
                        <td className="py-3 px-3">{convert(row.hip)}</td>
                        <td className="py-3 px-3">{convert(row.shoulder)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "men" && (
            <div className="overflow-x-auto">
              <p className="text-xs font-light text-[#666666] mb-4">
                Standard menswear sherwani, bandhgala, and kurta measurements.
              </p>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#e5e5e5] bg-[#faf8f5] text-[11px] uppercase tracking-wider text-[#555555]">
                    <th className="py-3 px-3 font-medium">Size</th>
                    <th className="py-3 px-3 font-medium">Chest</th>
                    <th className="py-3 px-3 font-medium">Waist</th>
                    <th className="py-3 px-3 font-medium">Shoulder</th>
                    <th className="py-3 px-3 font-medium">Kurta Length</th>
                    <th className="py-3 px-3 font-medium">Sleeve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0] font-light text-[#333333]">
                  {MEN_SIZES.map((row) => {
                    const isAvailable = availableSizes.includes(row.size);
                    return (
                      <tr
                        key={row.size}
                        onClick={() => handleRowPick(row.size)}
                        className={`transition-colors ${
                          isAvailable
                            ? "hover:bg-[#fbf4f0] cursor-pointer"
                            : "opacity-60"
                        }`}
                      >
                        <td className="py-3 px-3 font-medium text-[#1a1a1a]">
                          {row.label}
                        </td>
                        <td className="py-3 px-3">{convert(row.chest)}</td>
                        <td className="py-3 px-3">{convert(row.waist)}</td>
                        <td className="py-3 px-3">{convert(row.shoulder)}</td>
                        <td className="py-3 px-3">{convert(row.kurtaLen)}</td>
                        <td className="py-3 px-3">{convert(row.sleeve)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "measure" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {MEASURE_TIPS.map((tip, idx) => (
                <div
                  key={tip.title}
                  className="p-4 border border-[#ececec] bg-[#faf8f5]"
                >
                  <span className="text-[10px] tracking-[0.18em] uppercase text-[#b5451b]">
                    0{idx + 1}
                  </span>
                  <h4 className="text-sm font-normal text-[#1a1a1a] mt-1">
                    {tip.title}
                  </h4>
                  <p className="text-xs font-light text-[#555555] mt-1.5 leading-relaxed">
                    {tip.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
