import React from "react";

export default function ShadiSnapLogo({ size = 44, showText = false, className = "" }) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_16px_rgba(0,229,255,0.28)]"
      >
        <defs>
          <linearGradient id="ssHeroBg" x1="4" y1="4" x2="68" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#111C33" />
            <stop offset="100%" stopColor="#070B14" />
          </linearGradient>
          <linearGradient id="ssLuxury" x1="6" y1="6" x2="66" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00E5FF" />
            <stop offset="48%" stopColor="#FFD54F" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        {/* Outer Luxury Frame */}
        <rect x="3" y="3" width="66" height="66" rx="19" fill="url(#ssHeroBg)" stroke="url(#ssLuxury)" strokeWidth="2.8" />
        {/* Camera Aperture Corner Brackets */}
        <path d="M16 24V18C16 16.9 16.9 16 18 16H24" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <path d="M56 48V54C56 55.1 55.1 56 54 56H48" stroke="#FFD54F" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        {/* Inner Dotted Ring */}
        <circle cx="36" cy="36" r="24" stroke="url(#ssLuxury)" strokeWidth="1.2" strokeDasharray="2 5" opacity="0.45" />
        {/* Stylish SS Monogram */}
        <text
          x="36"
          y="44"
          textAnchor="middle"
          fill="url(#ssLuxury)"
          fontFamily="Playfair Display, Georgia, serif"
          fontWeight="800"
          fontSize="28"
          letterSpacing="-1"
        >
          SS
        </text>
        {/* Sparkle Star */}
        <path d="M54 14L55.6 18.4L60 20L55.6 21.6L54 26L52.4 21.6L48 20L52.4 18.4L54 14Z" fill="#FFD54F" />
      </svg>

      {showText && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-['Playfair_Display'] text-xl font-extrabold tracking-tight text-white">
              ShadiSnap
            </span>
            <span className="rounded-md bg-gradient-to-r from-[#00E5FF] to-[#FFD54F] px-1.5 py-0.5 text-[10px] font-black text-[#070B14]">
              AI
            </span>
          </div>
          <p className="text-[10px] font-medium tracking-widest text-slate-400 uppercase">
            by NexaFlow Studio
          </p>
        </div>
      )}
    </div>
  );
}
