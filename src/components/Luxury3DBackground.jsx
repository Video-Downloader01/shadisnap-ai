import React from "react";

// Global Weightless Cosmic-Sapphire Aurora Background (GPU-only, 0% lag across every page)
export default function Luxury3DBackground({ subtle = false }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050816]">
      {/* Top-Left Electric Sky Aurora Orb */}
      <div
        className={`animate-float-slow absolute -left-28 -top-24 h-[420px] w-[420px] rounded-full bg-[#38BDF8] blur-[110px] ${
          subtle ? "opacity-[0.07]" : "opacity-[0.12]"
        }`}
      />
      {/* Mid-Right Royal Rose Aurora Orb */}
      <div
        style={{ animationDelay: "1.8s" }}
        className={`animate-float-slow absolute -right-28 top-1/3 h-[400px] w-[400px] rounded-full bg-[#F472B6] blur-[115px] ${
          subtle ? "opacity-[0.06]" : "opacity-[0.10]"
        }`}
      />
      {/* Bottom-Center Nebula Violet & Gold Glow */}
      <div
        style={{ animationDelay: "3.1s" }}
        className={`animate-float-slow absolute -bottom-24 left-1/3 h-[360px] w-[360px] rounded-full bg-[#A78BFA] blur-[110px] ${
          subtle ? "opacity-[0.06]" : "opacity-[0.10]"
        }`}
      />
      {/* Subtle Imperial Gold Warmth */}
      <div
        className={`absolute left-1/2 top-16 h-64 w-64 -translate-x-1/2 rounded-full bg-[#FBBF24] blur-[120px] ${
          subtle ? "opacity-[0.04]" : "opacity-[0.07]"
        }`}
      />
      {/* Ultra-fine starlight dots */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
    </div>
  );
}
