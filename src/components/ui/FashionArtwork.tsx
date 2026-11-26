import React from "react";
import { Product } from "@/types";

interface FashionArtworkProps {
  palette: [string, string, string];
  patternType?: Product["patternType"];
  label?: string;
  subLabel?: string;
  className?: string;
}

export function FashionArtwork({
  palette,
  patternType = "zari",
  label,
  subLabel,
  className = "",
}: FashionArtworkProps) {
  const [c1, c2, c3] = palette;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(145deg, ${c1} 0%, ${c2} 55%, ${c1} 100%)`,
      }}
    >
      {/* Subtle textile/editorial SVG motif */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 mix-blend-screen"
        viewBox="0 0 400 520"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={`glow-${c1.replace("#", "")}`} cx="50%" cy="35%" r="60%">
            <stop offset="0%" stopColor={c3} stopOpacity="0.65" />
            <stop offset="100%" stopColor={c1} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="520" fill={`url(#glow-${c1.replace("#", "")})`} />

        {patternType === "bridal" && (
          <g stroke={c3} strokeWidth="0.9" fill="none">
            <circle cx="200" cy="220" r="110" strokeDasharray="3 5" />
            <circle cx="200" cy="220" r="145" strokeOpacity="0.5" />
            <path d="M200 65 L235 220 L200 390 L165 220 Z" strokeOpacity="0.7" />
            <path d="M90 220 Q200 130 310 220 Q200 310 90 220 Z" strokeOpacity="0.45" />
          </g>
        )}

        {patternType === "drape" && (
          <g stroke={c3} strokeWidth="1.1" fill="none">
            <path d="M-20 120 Q180 220 420 80" />
            <path d="M-20 180 Q190 290 420 150" strokeOpacity="0.75" />
            <path d="M-20 240 Q200 360 420 220" strokeOpacity="0.55" />
            <path d="M-20 300 Q210 430 420 290" strokeOpacity="0.35" />
          </g>
        )}

        {patternType === "floral" && (
          <g stroke={c3} strokeWidth="0.9" fill="none">
            <circle cx="200" cy="210" r="42" />
            <circle cx="200" cy="145" r="35" strokeOpacity="0.65" />
            <circle cx="255" cy="210" r="35" strokeOpacity="0.65" />
            <circle cx="200" cy="275" r="35" strokeOpacity="0.65" />
            <circle cx="145" cy="210" r="35" strokeOpacity="0.65" />
            <circle cx="200" cy="210" r="120" strokeDasharray="2 6" strokeOpacity="0.4" />
          </g>
        )}

        {patternType === "geometric" && (
          <g stroke={c3} strokeWidth="1" fill="none">
            <polygon points="200,80 310,200 200,340 90,200" />
            <polygon points="200,115 275,200 200,305 125,200" strokeOpacity="0.6" />
            <line x1="200" y1="40" x2="200" y2="420" strokeOpacity="0.35" />
          </g>
        )}

        {(patternType === "zari" || patternType === "minimal") && (
          <g stroke={c3} strokeWidth="0.85" fill="none">
            <rect x="40" y="40" width="320" height="440" strokeOpacity="0.35" />
            <rect x="56" y="56" width="288" height="408" strokeOpacity="0.2" strokeDasharray="4 4" />
            <circle cx="200" cy="230" r="85" strokeOpacity="0.5" />
          </g>
        )}
      </svg>

      {/* Editorial Lookbook Frame */}
      <div className="absolute inset-4 border border-white/15 pointer-events-none" />

      {/* Center Monogram / Editorial Watermark */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
        {subLabel && (
          <span className="text-[10px] tracking-[0.28em] uppercase text-white/75 mb-2 font-medium">
            {subLabel}
          </span>
        )}
        {label && (
          <span className="text-xs sm:text-sm tracking-[0.22em] uppercase text-white/90 font-light max-w-[85%] leading-relaxed">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
