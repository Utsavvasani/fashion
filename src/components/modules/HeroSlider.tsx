"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { HERO_SLIDES } from "@/services/catalog";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";

export function HeroSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[current];

  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () =>
    setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <section className="relative w-full overflow-hidden">
      <div
        className="relative min-h-[460px] sm:min-h-[540px] lg:min-h-[600px] flex items-center transition-all duration-700"
        style={{
          background: `linear-gradient(125deg, ${slide.palette[0]} 0%, ${slide.palette[1]} 60%, ${slide.palette[0]} 100%)`,
        }}
      >
        {/* Subtle Architectural Filigree Overlay */}
        <svg
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          viewBox="0 0 1440 600"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle
            cx="1080"
            cy="300"
            r="260"
            fill="none"
            stroke={slide.palette[2]}
            strokeWidth="1"
          />
          <circle
            cx="1080"
            cy="300"
            r="340"
            fill="none"
            stroke={slide.palette[2]}
            strokeWidth="0.6"
            strokeDasharray="4 8"
          />
          <path
            d="M0 480 Q450 360 900 480 T1440 420"
            fill="none"
            stroke={slide.palette[2]}
            strokeWidth="0.9"
          />
        </svg>

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 w-full py-16">
          <div className="max-w-2xl text-white">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="bg-white/15 backdrop-blur-xs border border-white/25 px-3 py-1 text-[10px] tracking-[0.25em] uppercase font-semibold">
                {slide.tag}
              </span>
              <span className="text-[11px] tracking-[0.22em] uppercase text-[#e6c79c] font-medium">
                {slide.eyebrow}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-[1.12] mb-5">
              {slide.title}
            </h1>

            <p className="text-sm sm:text-base text-white/80 font-light leading-relaxed max-w-xl mb-8">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={slide.ctaHref}
                className="bg-white text-[#1a1a1a] hover:bg-[#e6c79c] text-[11px] font-semibold tracking-[0.18em] uppercase px-7 py-3.5 transition-colors"
              >
                {slide.ctaLabel}
              </Link>
              <Link
                href={slide.secondaryHref}
                className="border border-white/50 text-white hover:bg-white hover:text-[#1a1a1a] text-[11px] font-semibold tracking-[0.18em] uppercase px-7 py-3.5 transition-colors"
              >
                {slide.secondaryLabel}
              </Link>
            </div>
          </div>
        </div>

        {/* Prev / Next Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 items-center justify-center bg-black/25 hover:bg-black/50 text-white rounded-full transition-colors cursor-pointer"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 items-center justify-center bg-black/25 hover:bg-black/50 text-white rounded-full transition-colors cursor-pointer"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 z-10">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 transition-all cursor-pointer ${
                idx === current ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
