import React from "react";

export default function ShadiSnapLogo({ size = 40, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="ssBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#070B14" />
        </linearGradient>
        <linearGradient id="ssGoldCyan" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00E5FF" />
          <stop offset="50%" stopColor="#FFD54F" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ssBg)" stroke="url(#ssGoldCyan)" strokeWidth="2.5" />
      <rect x="7" y="7" width="50" height="50" rx="12" stroke="url(#ssGoldCyan)" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="3 3" />
      <text x="32" y="40" textAnchor="middle" fill="url(#ssGoldCyan)" fontFamily="Inter, system-ui, sans-serif" fontWeight="900" fontSize="26" letterSpacing="-1.5">SS</text>
      <circle cx="50" cy="14" r="3" fill="#00E5FF" />
    </svg>
  );
}
