import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  QrCode,
  Camera,
  Heart,
  MessageCircle,
  ArrowRight,
  Crown,
  Zap,
  Download,
  Users,
  CheckCircle2,
  Lock,
} from "lucide-react";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import Luxury3DBackground from "../components/Luxury3DBackground";

const BUSINESS_WHATSAPP = "919797711207";

export default function LandingPage() {
  const navigate = useNavigate();
  const [tilt, setTilt] = useState({ rx: -5, ry: 8 });

  const demoMsg = encodeURIComponent(
    "Namaste! Mujhe apne Photo Studio ke liye ShadiSnap AI ka Free Demo chahiye."
  );
  const waHref = `https://wa.me/${BUSINESS_WHATSAPP}?text=${demoMsg}`;

  function handleMouseMove(e) {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 16, ry: x * 20 });
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05070E] pb-20 text-slate-100 sm:pb-0">
      <Luxury3DBackground />

      {/* Luxury Glass Navbar (Public — Zero Admin Link Exposure!) */}
      <header className="sticky top-0 z-40 border-b border-amber-400/15 bg-[#05070E]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <ShadiSnapLogo size={40} showText />
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/e/sharma-weds-verma")}
              className="hidden rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-[#00E5FF] hover:text-[#00E5FF] sm:inline-flex"
            >
              Live Demo
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="glow-gold flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFD54F] via-amber-300 to-[#F59E0B] px-4 py-2 text-xs font-black text-[#05070E] transition hover:scale-105"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Book Demo</span>
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION (Desktop 3D Split + Mobile-First Luxury Stack) */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Luxury Typography */}
          <div className="lg:col-span-6 text-center lg:text-left animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/40 bg-[#FFD54F]/10 px-4 py-1.5 text-[10px] font-extrabold tracking-[0.18em] text-[#FFD54F] sm:text-[11px]">
              <Crown className="h-3.5 w-3.5" />
              ROYAL AI WEDDING PHOTOGRAPHY SUITE
            </span>

            <h1 className="font-royal-serif mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Turn Every Wedding Into a{" "}
              <span className="text-shimmer-gold">Luxury AI Experience</span>
            </h1>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base lg:mx-0">
              Branded <strong>Royal QR Standees</strong>, 2-second AI Selfie matching, direct HD
              phone downloads & automated <strong>500+ WhatsApp Studio Leads</strong>.
            </p>

            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="glow-gold flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD54F] via-amber-300 to-[#F59E0B] px-6 py-4 text-sm font-black text-[#05070E] transition hover:scale-[1.03]"
              >
                <Sparkles className="h-4 w-4" />
                Start Free Studio Trial
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                onClick={() => navigate("/e/sharma-weds-verma")}
                className="flex items-center justify-center gap-2 rounded-2xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-6 py-4 text-sm font-bold text-[#00E5FF] backdrop-blur-md transition hover:bg-[#00E5FF]/20"
              >
                <Camera className="h-4 w-4" />
                Try Live Guest Portal
              </button>
            </div>

            {/* Luxury KPI Bar */}
            <div className="mt-9 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
              <div>
                <p className="text-xl font-black text-white sm:text-2xl">2 Sec</p>
                <p className="text-[10px] font-medium text-slate-400 sm:text-[11px]">AI Selfie Match</p>
              </div>
              <div className="border-x border-white/10">
                <p className="text-xl font-black text-[#FFD54F] sm:text-2xl">Direct HD</p>
                <p className="text-[10px] font-medium text-slate-400 sm:text-[11px]">No ZIP Needed</p>
              </div>
              <div>
                <p className="text-xl font-black text-[#00E5FF] sm:text-2xl">500+</p>
                <p className="text-[10px] font-medium text-slate-400 sm:text-[11px]">Leads / Event</p>
              </div>
            </div>
          </div>

          {/* Right: 3D Interactive Royal Standee Showcase */}
          <div
            className="lg:col-span-6 stage-3d flex justify-center py-2"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ rx: -5, ry: 8 })}
          >
            <div
              className="preserve-3d relative w-full max-w-[330px] transition-transform duration-200 ease-out sm:max-w-[360px]"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              {/* Champagne Gold + Rose Luxury Halo */}
              <div className="pointer-events-none absolute -inset-5 rounded-[2.6rem] bg-gradient-to-tr from-amber-400/30 via-rose-500/25 to-[#00E5FF]/25 blur-2xl" />

              {/* 3D Royal Standee Frame */}
              <div className="preserve-3d relative rounded-[2.2rem] border-2 border-[#FFD54F]/80 bg-gradient-to-b from-[#2A0815] via-[#5B0E24] to-[#1A0510] p-5 text-center shadow-[0_32px_90px_rgba(0,0,0,0.8)] sm:p-6">
                <div className="pointer-events-none absolute inset-2.5 rounded-[1.7rem] border border-[#FFD54F]/40" />

                <div className="depth-20 relative">
                  <p className="font-royal-serif text-2xl font-extrabold text-white">Royal Studio</p>
                  <span className="mt-1 inline-block rounded-full bg-[#FFD54F] px-4 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#2A0815]">
                    HISAR • +91 97977 11207
                  </span>
                </div>

                <div className="depth-40 relative mx-auto mt-5 flex h-40 w-40 items-center justify-center rounded-3xl border-4 border-rose-500 bg-white p-3 shadow-2xl sm:h-44 sm:w-44">
                  <QrCode className="h-28 w-28 text-[#070B14] sm:h-32 sm:w-32" />
                  <div className="absolute flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FFD54F] bg-[#070B14] text-xs font-black text-[#FFD54F] shadow-lg">
                    SS
                  </div>
                </div>

                <div className="depth-40 relative mt-5 rounded-full border-2 border-[#F59E0B] bg-[#FFF8EB] px-4 py-2 shadow-xl">
                  <p className="font-royal-script text-3xl text-[#881337]">♥ Rahul weds Anjali ♥</p>
                </div>

                <p className="depth-20 relative mt-4 text-[10px] font-extrabold tracking-widest text-[#FFD54F]">
                  SCAN QR • 1 SELFIE • INSTANT HD PHOTOS
                </p>
              </div>

              {/* Floating 3D Depth Badges */}
              <div className="depth-65 animate-float-slow absolute -right-4 -top-4 hidden items-center gap-2 rounded-2xl border border-[#00E5FF]/50 bg-[#070B14]/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl sm:flex">
                <Zap className="h-4 w-4 text-[#00E5FF]" />
                <div className="text-left">
                  <p className="text-[11px] font-black text-white">98% AI Match</p>
                  <p className="text-[9px] text-slate-400">Instant Face Engine</p>
                </div>
              </div>

              <div className="depth-65 animate-float-slow absolute -bottom-4 -left-5 hidden items-center gap-2 rounded-2xl border border-[#FFD54F]/50 bg-[#070B14]/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl sm:flex">
                <Users className="h-4 w-4 text-[#FFD54F]" />
                <div className="text-left">
                  <p className="text-[11px] font-black text-white">542 Guest Leads</p>
                  <p className="text-[9px] text-emerald-400">1-Click WhatsApp</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 LUXURY FEATURE CARDS */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<QrCode className="h-5 w-5 text-[#FFD54F]" />}
            title="Royal QR Standee"
            desc="6 calligraphy fonts, 3 luxury themes & your studio logo inside the QR."
          />
          <FeatureCard
            icon={<Camera className="h-5 w-5 text-[#00E5FF]" />}
            title="2-Sec AI Selfie Finder"
            desc="Guests find all their photos & save HD directly to phone gallery."
          />
          <FeatureCard
            icon={<Heart className="h-5 w-5 text-rose-400" />}
            title="1-Click RAW Auto-Sort"
            desc="Unlimited album selection + Lightroom filter + Windows .BAT folder sorter."
          />
          <FeatureCard
            icon={<Download className="h-5 w-5 text-emerald-400" />}
            title="Studio Lead Machine"
            desc="Every selfie saves verified WhatsApp numbers for future wedding bookings."
          />
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="relative z-10 mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="glass-card rounded-[2rem] border border-[#FFD54F]/35 p-7 text-center sm:p-12">
          <h2 className="font-royal-serif text-2xl font-extrabold text-white sm:text-4xl">
            Upgrade Your Photo Studio Today
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-xs text-slate-300 sm:text-sm">
            Launch your private branded AI studio portal in 5 minutes.
          </p>
          <div className="mt-6 flex justify-center">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="glow-gold inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD54F] to-amber-400 px-7 py-3.5 text-sm font-black text-[#05070E] transition hover:scale-105"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp: +91 97977 11207
            </a>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Zero App Download
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Corner Studio Watermark
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Encrypted Cloud Sync
            </span>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-6 text-center text-xs text-slate-500">
        <span>© {new Date().getFullYear()} ShadiSnap AI • NexaFlow Studio</span>
        <button
          onClick={() => navigate("/hq-nexaflow")}
          aria-label="HQ"
          className="ml-2 inline-flex align-middle text-slate-700 hover:text-slate-400"
        >
          <Lock className="h-3 w-3" />
        </button>
      </footer>

      {/* Mobile-Only Sticky Luxury Action Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex gap-2.5 border-t border-amber-400/20 bg-[#05070E]/95 p-3 backdrop-blur-xl sm:hidden">
        <button
          onClick={() => navigate("/e/sharma-weds-verma")}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 py-3 text-xs font-bold text-[#00E5FF]"
        >
          <Camera className="h-4 w-4" /> Live Demo
        </button>
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFD54F] to-amber-400 py-3 text-xs font-black text-[#05070E]"
        >
          <MessageCircle className="h-4 w-4" /> Free Trial
        </a>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="glass-card rounded-2xl p-5 transition hover:-translate-y-1 hover:border-[#FFD54F]/45">
      <div className="inline-flex rounded-xl bg-white/5 p-2.5">{icon}</div>
      <h3 className="mt-3.5 text-sm font-bold text-white sm:text-base">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">{desc}</p>
    </div>
  );
}
