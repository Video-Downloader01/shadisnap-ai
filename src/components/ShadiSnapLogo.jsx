import React from "react";

const SIZE_MAP = { sm: 34, md: 44, lg: 56 };

export default function ShadiSnapLogo({ size = 40, showText = false, className = "" }) {
  const px = typeof size === "number" ? size : SIZE_MAP[size] || 40;
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ssHeroBg" x1="4" y1="4" x2="68" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#121D38" />
            <stop offset="100%" stopColor="#060914" />
          </linearGradient>
          <linearGradient id="ssLuxury" x1="6" y1="6" x2="66" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#F5C77A" />
            <stop offset="100%" stopColor="#E89B4F" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="66" height="66" rx="18" fill="url(#ssHeroBg)" stroke="url(#ssLuxury)" strokeWidth="2.8" />
        <path d="M16 24V18C16 16.9 16.9 16 18 16H24" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
        <path d="M56 48V54C56 55.1 55.1 56 54 56H48" stroke="#F5C77A" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
        <text
          x="36"
          y="44"
          textAnchor="middle"
          fill="url(#ssLuxury)"
          fontFamily="Playfair Display, Georgia, serif"
          fontWeight="800"
          fontSize="27"
          letterSpacing="-1"
        >
          SS
        </text>
      </svg>

      {showText && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-editorial text-base font-extrabold tracking-tight text-[#F8FAFC] sm:text-lg">
              ShadiSnap
            </span>
            <span className="rounded-md bg-gradient-to-r from-[#38BDF8] to-[#F5C77A] px-1.5 py-0.5 text-[10px] font-black text-[#060914]">
              AI
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
