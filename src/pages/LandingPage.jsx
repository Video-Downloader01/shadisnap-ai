import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  QrCode,
  Camera,
  Heart,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  Zap,
  Download,
  Crown,
  CheckCircle2,
} from "lucide-react";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import { getAdminConfig } from "../lib/db";

export default function LandingPage() {
  const navigate = useNavigate();
  const [adminCfg, setAdminCfg] = useState(null);

  useEffect(() => {
    getAdminConfig().then(setAdminCfg).catch(() => {});
  }, []);

  const waNum = (adminCfg?.supportWhatsapp || "919876543210").replace(/\D/g, "");
  const demoMsg = encodeURIComponent(
    "Namaste! Mujhe apne Photo Studio ke liye ShadiSnap AI ka Free Demo chahiye."
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070B14] text-slate-100">
      {/* Animated Luxury Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#00E5FF]/15 blur-[120px] animate-pulse-soft" />
        <div className="absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full bg-[#FFD54F]/12 blur-[130px] animate-pulse-soft" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-rose-500/10 blur-[120px]" />
      </div>

      {/* Top Luxury Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070B14]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <ShadiSnapLogo size={42} showText />
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => navigate("/admin")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-[#00E5FF] hover:text-[#00E5FF]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Admin HQ</span>
            </button>
            <a
              href={`https://wa.me/${waNum}?text=${demoMsg}`}
              target="_blank"
              rel="noreferrer"
              className="glow-gold flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFD54F] to-amber-400 px-4 py-2 text-xs font-extrabold text-[#070B14] transition hover:scale-[1.03]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Book Studio Demo</span>
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/35 bg-[#FFD54F]/10 px-4 py-1.5 text-xs font-bold text-[#FFD54F]">
              <Crown className="h-3.5 w-3.5" />
              INDIA'S NEXT-GEN AI WEDDING PHOTO PLATFORM
            </span>

            <h1 className="mt-6 font-['Playfair_Display'] text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Har Wedding Guest Ko Banao Apna{" "}
              <span className="bg-gradient-to-r from-[#00E5FF] via-[#FFD54F] to-amber-400 bg-clip-text text-transparent">
                Next Paid Client
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Shaadi mein lagao apna branded <strong>Royal QR Standee</strong>. Guest bas 1 selfie le —
              AI 2 second mein uski saari HD photos nikaal kar direct Gallery mein save karwa dega, aur
              saath mein aapko milega <strong>500+ Verified WhatsApp Leads</strong> + Dulha-Dulhan{" "}
              <strong>1-Click Album Selection</strong>.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={`https://wa.me/${waNum}?text=${demoMsg}`}
                target="_blank"
                rel="noreferrer"
                className="glow-gold flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD54F] via-amber-400 to-[#F59E0B] px-6 py-4 text-sm font-black text-[#070B14] transition hover:scale-[1.03]"
              >
                <Sparkles className="h-4 w-4" />
                Start Free Studio Trial
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                onClick={() => navigate("/e/sharma-weds-verma")}
                className="flex items-center gap-2 rounded-2xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-6 py-4 text-sm font-bold text-[#00E5FF] transition hover:bg-[#00E5FF]/20"
              >
                <Camera className="h-4 w-4" />
                Try Live Guest Demo
              </button>
            </div>

            {/* Trust Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-7">
              <div>
                <p className="text-2xl font-black text-white sm:text-3xl">2 Sec</p>
                <p className="text-[11px] text-slate-400">AI Selfie Match</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#FFD54F] sm:text-3xl">100% HD</p>
                <p className="text-[11px] text-slate-400">Direct Save (No ZIP)</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#00E5FF] sm:text-3xl">500+</p>
                <p className="text-[11px] text-slate-400">Leads Per Wedding</p>
              </div>
            </div>
          </div>

          {/* Right Side: Interactive Floating Luxury Standee + Phone Preview */}
          <div className="relative mx-auto w-full max-w-md animate-fade-up">
            <div className="glass-card relative overflow-hidden rounded-[32px] border border-[#FFD54F]/30 p-6 shadow-[0_25px_80px_rgba(0,0,0,0.65)]">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#FFD54F]/15 blur-3xl" />
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShadiSnapLogo size={36} />
                  <div>
                    <p className="text-xs font-extrabold text-white">Royal Studio</p>
                    <p className="text-[10px] text-slate-400">Hisar • Luxury Wedding AI</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                  LIVE AI
                </span>
              </div>

              {/* Mini Royal Standee Preview */}
              <div className="mt-5 rounded-2xl border border-[#FFD54F]/30 bg-gradient-to-b from-[#2b0b18] via-[#170914] to-[#0a0f1f] p-5 text-center">
                <p className="text-[10px] font-bold tracking-[0.22em] text-[#FFD54F] uppercase">
                  Scan For Your Wedding Photos
                </p>
                <div className="mx-auto mt-3 flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-[#FFD54F]/60 bg-white p-2 shadow-lg">
                  <QrCode className="h-24 w-24 text-[#070B14]" />
                </div>
                <p className="mt-4 font-['Great_Vibes'] text-3xl text-[#FFD54F]">
                  Rahul weds Anjali
                </p>
                <p className="mt-1 text-[11px] text-slate-300">
                  1 Selfie Lo • Apni Saari HD Photos Pao
                </p>
              </div>

              {/* Feature Pills */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-center gap-2 rounded-xl bg-slate-900/90 p-2.5 text-slate-200">
                  <Heart className="h-4 w-4 text-rose-400" />
                  <span>Unlimited Album Pick</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-slate-900/90 p-2.5 text-slate-200">
                  <Download className="h-4 w-4 text-[#00E5FF]" />
                  <span>1-Tap HD Gallery</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-STEP PRO WORKFLOW */}
      <section className="relative border-t border-slate-800/80 bg-slate-950/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-bold tracking-widest text-[#00E5FF] uppercase">
              Built For Indian Wedding Photographers
            </span>
            <h2 className="mt-2 font-['Playfair_Display'] text-3xl font-extrabold text-white sm:text-4xl">
              Zero Headache, Maximum Bookings
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: <QrCode className="h-6 w-6 text-[#FFD54F]" />,
                title: "1. Royal Venue QR Standee",
                desc: "Apne Studio Logo, Contact No. aur Couple ke stylish calligraphy name ke saath 1-click printable HD poster banao.",
              },
              {
                icon: <Zap className="h-6 w-6 text-[#00E5FF]" />,
                title: "2. Pre-Register + Auto AI Match",
                desc: "Shaadi wali raat guests selfie register karein. Photos upload hote hi AI sabke alag private WhatsApp links bana dega.",
              },
              {
                icon: <CheckCircle2 className="h-6 w-6 text-emerald-400" />,
                title: "3. Album + Lightroom .BAT Sorter",
                desc: "Dulha-Dulhan phone par Heart/Delete/Edit Note karein — photographer ko 1-click Lightroom filter aur .BAT folder sorter milega.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="glass-card rounded-3xl p-6 transition hover:-translate-y-1.5 hover:border-[#FFD54F]/40"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900">
                  {item.icon}
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>
          © {new Date().getFullYear()} <strong className="text-slate-300">ShadiSnap AI</strong> • Crafted by{" "}
          <span className="text-[#FFD54F]">{adminCfg?.brandName || "NexaFlow Studio"}</span>
        </p>
      </footer>
    </div>
  );
}
