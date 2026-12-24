import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  QrCode,
  Camera,
  Heart,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  Crown,
  Zap,
  Download,
  Users,
  CheckCircle2,
} from "lucide-react";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import Luxury3DBackground from "../components/Luxury3DBackground";

const BUSINESS_WHATSAPP = "919797711207";

export default function LandingPage() {
  const navigate = useNavigate();
  const [tilt, setTilt] = useState({ rx: -6, ry: 10 });

  const demoMsg = encodeURIComponent(
    "Namaste! Mujhe apne Photo Studio ke liye ShadiSnap AI ka Free Demo chahiye."
  );
  const waHref = `https://wa.me/${BUSINESS_WHATSAPP}?text=${demoMsg}`;

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 18, ry: x * 22 });
  }

  function handleMouseLeave() {
    setTilt({ rx: -6, ry: 10 });
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050811] text-slate-100">
      <Luxury3DBackground />

      {/* Top Luxury Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050811]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <ShadiSnapLogo size={42} showText />
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => navigate("/admin")}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-[#00E5FF] hover:text-[#00E5FF]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Admin HQ</span>
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="glow-gold flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFD54F] to-amber-400 px-4 py-2 text-xs font-extrabold text-[#050811] transition hover:scale-105"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Book Demo</span>
            </a>
          </div>
        </div>
      </header>

      {/* 3D INTERACTIVE HERO */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/40 bg-[#FFD54F]/10 px-4 py-1.5 text-[11px] font-bold tracking-widest text-[#FFD54F]">
              <Crown className="h-3.5 w-3.5" />
              NEXT-GEN AI WEDDING STUDIO PLATFORM
            </span>

            <h1 className="font-royal-serif mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Instant AI Wedding Photos.{" "}
              <span className="text-shimmer-gold">Zero Effort.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
              Place your branded <strong>Royal QR Standee</strong> at the venue. Guests scan, take 1
              selfie, and get all their HD photos in 2 seconds — while your studio captures{" "}
              <strong>500+ WhatsApp Leads</strong> automatically.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="glow-gold flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD54F] via-amber-400 to-[#F59E0B] px-6 py-4 text-sm font-black text-[#050811] transition hover:scale-[1.04]"
              >
                <Sparkles className="h-4 w-4" />
                Start Free Studio Trial
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                onClick={() => navigate("/e/sharma-weds-verma")}
                className="flex items-center gap-2 rounded-2xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-6 py-4 text-sm font-bold text-[#00E5FF] backdrop-blur-md transition hover:bg-[#00E5FF]/20"
              >
                <Camera className="h-4 w-4" />
                Live Guest Demo
              </button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-7">
              <div>
                <p className="text-2xl font-black text-white sm:text-3xl">2 Sec</p>
                <p className="text-[11px] font-medium text-slate-400">AI Face Match</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#FFD54F] sm:text-3xl">Direct HD</p>
                <p className="text-[11px] font-medium text-slate-400">Phone Gallery Save</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#00E5FF] sm:text-3xl">500+</p>
                <p className="text-[11px] font-medium text-slate-400">Leads / Wedding</p>
              </div>
            </div>
          </div>

          {/* Right: Interactive 3D Floating Standee Stage */}
          <div
            className="lg:col-span-6 stage-3d flex justify-center py-4"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <div
              className="preserve-3d relative w-full max-w-[360px] transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              {/* Back Aura Glow */}
              <div className="pointer-events-none absolute -inset-6 rounded-[2.6rem] bg-gradient-to-tr from-[#00E5FF]/25 via-[#FFD54F]/25 to-rose-500/25 blur-2xl" />

              {/* 3D Royal Standee Card */}
              <div className="preserve-3d relative rounded-[2.2rem] border-2 border-[#FFD54F]/70 bg-gradient-to-b from-[#2A0815] via-[#5B0E24] to-[#1B0510] p-6 text-center shadow-[0_30px_80px_rgba(0,0,0,0.75)]">
                <div className="pointer-events-none absolute inset-2.5 rounded-[1.7rem] border border-[#FFD54F]/35" />

                <div className="depth-20 relative">
                  <p className="font-royal-serif text-2xl font-extrabold text-white">
                    Royal Studio
                  </p>
                  <span className="mt-1 inline-block rounded-full bg-[#FFD54F] px-4 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#2A0815]">
                    HISAR • +91 97977 11207
                  </span>
                </div>

                {/* Elevated 3D QR Block */}
                <div className="depth-40 relative mx-auto mt-5 flex h-44 w-44 items-center justify-center rounded-3xl border-4 border-rose-500 bg-white p-3 shadow-2xl">
                  <QrCode className="h-32 w-32 text-[#070B14]" />
                  <div className="absolute flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FFD54F] bg-[#070B14] text-xs font-black text-[#FFD54F] shadow-lg">
                    SS
                  </div>
                </div>

                {/* Elevated Calligraphy Ribbon */}
                <div className="depth-40 relative mt-5 rounded-full border-2 border-[#F59E0B] bg-[#FFF8EB] px-4 py-2 shadow-xl">
                  <p className="font-royal-script text-3xl text-[#881337]">
                    ♥ Rahul weds Anjali ♥
                  </p>
                </div>

                <p className="depth-20 relative mt-4 text-[10px] font-extrabold tracking-widest text-[#FFD54F]">
                  SCAN QR • 1 SELFIE • INSTANT HD PHOTOS
                </p>
              </div>

              {/* Floating 3D Depth Badge 1 (Top Right) */}
              <div className="depth-65 animate-float-slow absolute -right-5 -top-5 hidden rounded-2xl border border-[#00E5FF]/50 bg-[#070B14]/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl sm:flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#00E5FF]" />
                <div className="text-left">
                  <p className="text-[11px] font-black text-white">98% AI Match</p>
                  <p className="text-[9px] text-slate-400">Live Face Engine</p>
                </div>
              </div>

              {/* Floating 3D Depth Badge 2 (Bottom Left) */}
              <div className="depth-65 animate-float-slow absolute -bottom-5 -left-6 hidden rounded-2xl border border-[#FFD54F]/50 bg-[#070B14]/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl sm:flex items-center gap-2">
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

      {/* 4 PRO FEATURES GRID */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<QrCode className="h-6 w-6 text-[#FFD54F]" />}
            title="Royal QR Standee"
            desc="6 calligraphy fonts, 3 luxury themes & your studio logo centered inside the QR."
          />
          <FeatureCard
            icon={<Camera className="h-6 w-6 text-[#00E5FF]" />}
            title="2-Sec AI Selfie Finder"
            desc="Guests find all their photos instantly & download clean HD directly to phone."
          />
          <FeatureCard
            icon={<Heart className="h-6 w-6 text-rose-400" />}
            title="Unlimited Album Selection"
            desc="Family PIN mode with 1-click Lightroom filter & Windows .BAT RAW sorter."
          />
          <FeatureCard
            icon={<Download className="h-6 w-6 text-emerald-400" />}
            title="Auto WhatsApp Leads"
            desc="Every selfie saves name & number for 1-click WhatsApp delivery & bookings."
          />
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="relative z-10 mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <div className="glass-card rounded-[2rem] border border-[#FFD54F]/30 p-8 text-center sm:p-12">
          <h2 className="font-royal-serif text-3xl font-extrabold text-white sm:text-4xl">
            Upgrade Your Photo Studio Today
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Get your private branded studio dashboard live in 5 minutes.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="glow-gold inline-flex items-center gap-2 rounded-2xl bg-[#FFD54F] px-7 py-3.5 text-sm font-black text-[#050811] transition hover:scale-105"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp: +91 97977 11207
            </a>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Zero App Download
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Studio Logo Branding
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Cloud Sync Live
            </span>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ShadiSnap AI • NexaFlow Studio
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="glass-card rounded-2xl p-6 transition hover:-translate-y-1.5 hover:border-[#FFD54F]/40">
      <div className="inline-flex rounded-xl bg-white/5 p-3">{icon}</div>
      <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{desc}</p>
    </div>
  );
}
