import React from "react";
import ShadiSnapLogo from "./ShadiSnapLogo";

export default function ShadiSnapLoader({
  label = "ShadiSnap AI Loading...",
  sublabel = "",
  fullScreen = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        fullScreen ? "min-h-screen bg-[#070B14] px-6" : "py-10 px-4"
      }`}
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        {/* Outer Cyan Orbiting Dotted Ring */}
        <svg
          className="absolute inset-0 h-full w-full animate-orbit-cw"
          viewBox="0 0 120 120"
          fill="none"
        >
          <circle
            cx="60"
            cy="60"
            r="54"
            stroke="#00E5FF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="1 10"
            opacity="0.9"
          />
        </svg>

        {/* Inner Gold Counter-Orbiting Dotted Ring */}
        <svg
          className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] animate-orbit-ccw"
          viewBox="0 0 100 100"
          fill="none"
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            stroke="#FFD54F"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="1 9"
            opacity="0.85"
          />
        </svg>

        {/* Soft Center Glow + Stylish SS Logo */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl shadow-[0_0_30px_rgba(0,229,255,0.28)] animate-pulse-soft">
          <ShadiSnapLogo size={56} />
        </div>
      </div>

      <p className="mt-5 text-sm font-bold tracking-wide text-white">{label}</p>
      {sublabel && <p className="mt-1 max-w-xs text-xs text-slate-400">{sublabel}</p>}
    </div>
  );
}
