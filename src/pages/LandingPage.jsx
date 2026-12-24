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
  X,
  ShieldCheck,
  FolderSync,
  Star,
  ScanFace,
  Layers,
} from "lucide-react";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import Luxury3DBackground from "../components/Luxury3DBackground";

const BUSINESS_WHATSAPP = "919797711207";

const DEMO_GUESTS = [
  {
    id: "bride",
    name: "Anjali (Bride)",
    tag: "42 Photos",
    match: "99.8%",
    accent: "from-rose-500 to-amber-400",
    avatarBg: "bg-gradient-to-br from-rose-500/30 to-amber-500/30 border-rose-400/60",
    initials: "AN",
    frames: [
      { title: "Bridal Entry", score: "99.8%", tone: "from-[#4A1228] via-[#7A1D3B] to-[#260914]" },
      { title: "Jaimala Spotlight", score: "99.4%", tone: "from-[#3D220A] via-[#7C4B13] to-[#1E1004]" },
      { title: "Phera Golden Hour", score: "99.1%", tone: "from-[#2B1638] via-[#5B296E] to-[#160B1E]" },
      { title: "Family Group (24 Faces)", score: "98.7%", tone: "from-[#112A3A] via-[#1C4D63] to-[#091620]" },
    ],
  },
  {
    id: "groom",
    name: "Rahul (Groom)",
    tag: "38 Photos",
    match: "99.6%",
    accent: "from-amber-400 to-yellow-200",
    avatarBg: "bg-gradient-to-br from-amber-500/30 to-yellow-400/20 border-[#FFD54F]/70",
    initials: "RA",
    frames: [
      { title: "Baraat Royal Dance", score: "99.6%", tone: "from-[#3F1D0B] via-[#854D0E] to-[#1C0D05]" },
      { title: "Jaimala Spotlight", score: "99.5%", tone: "from-[#4A1228] via-[#7A1D3B] to-[#260914]" },
      { title: "Sherwani Portrait", score: "99.2%", tone: "from-[#0F1F38] via-[#1E3A5F] to-[#070E1A]" },
      { title: "Reception Stage", score: "98.9%", tone: "from-[#1A2E2B] via-[#2B544E] to-[#0A1412]" },
    ],
  },
  {
    id: "friend",
    name: "Vikram (Guest)",
    tag: "19 Photos",
    match: "99.3%",
    accent: "from-cyan-400 to-emerald-300",
    avatarBg: "bg-gradient-to-br from-cyan-500/30 to-emerald-500/20 border-[#00E5FF]/60",
    initials: "VK",
    frames: [
      { title: "Sangeet Group Shot", score: "99.3%", tone: "from-[#10263D] via-[#1D4E7A] to-[#081320]" },
      { title: "Baraat Squad", score: "98.9%", tone: "from-[#3D220A] via-[#7C4B13] to-[#1E1004]" },
      { title: "Cocktail Toast", score: "98.6%", tone: "from-[#2A1538] via-[#572B73] to-[#14091C]" },
      { title: "Stage Family (24 Faces)", score: "98.4%", tone: "from-[#3A1424] via-[#6E2340] to-[#1B0911]" },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Shoot & 8x Turbo Upload",
    desc: "Select entire wedding folder or Drive link — 1,000 crisp HD photos upload in ~1 minute with zero freeze.",
    icon: Zap,
    color: "text-[#FFD54F]",
  },
  {
    num: "02",
    title: "Royal QR Standee",
    desc: "Print 1200×1800 HD standees with your studio logo inside the QR, 3 luxury themes & 6 couple calligraphy fonts.",
    icon: QrCode,
    color: "text-rose-400",
  },
  {
    num: "03",
    title: "1-Selfie 99.8% Match",
    desc: "Guests scan QR, take 1 selfie, and get only their own photos in 2 seconds — even from 30-person group shots.",
    icon: ScanFace,
    color: "text-[#00E5FF]",
  },
  {
    num: "04",
    title: "Family PIN Album Select",
    desc: "Bride & groom unlock unlimited album selection, private hide, and 1-tap photo edit notes from mobile.",
    icon: Heart,
    color: "text-rose-400",
  },
  {
    num: "05",
    title: "1-Click .BAT RAW Auto-Sort",
    desc: "Double-click one file inside your RAW folder to separate Print Album & Needs Editing photos automatically.",
    icon: FolderSync,
    color: "text-emerald-400",
  },
  {
    num: "06",
    title: "500+ WhatsApp Leads",
    desc: "Every wedding guest becomes a verified WhatsApp lead with 1-click studio booking enquiry & personal gallery link.",
    icon: Users,
    color: "text-[#FFD54F]",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [activeGuestId, setActiveGuestId] = useState("bride");
  const [showTrialModal, setShowTrialModal] = useState(false);
  const [trialStudio, setTrialStudio] = useState("");
  const [trialCity, setTrialCity] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("Free Studio Trial");

  const activeGuest = DEMO_GUESTS.find((g) => g.id === activeGuestId) || DEMO_GUESTS[0];

  function openWhatsApp(planLabel = selectedPlan) {
    const text = encodeURIComponent(
      `Namaste! Mujhe ShadiSnap AI (${planLabel}) start karna hai.\nStudio: ${trialStudio.trim() || "My Photo Studio"}\nCity: ${trialCity.trim() || "India"}`
    );
    window.open(`https://wa.me/${BUSINESS_WHATSAPP}?text=${text}`, "_blank", "noopener,noreferrer");
    setShowTrialModal(false);
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05070D] pb-24 text-slate-100 sm:pb-0">
      <Luxury3DBackground />

      {/* Clean Editorial Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-amber-200/10 bg-[#05070D]/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <ShadiSnapLogo size={38} showText />
          <nav className="hidden items-center gap-7 text-xs font-semibold text-slate-300 md:flex">
            <a href="#workflow" className="transition hover:text-[#FFD54F]">How It Works</a>
            <a href="#ai-engine" className="transition hover:text-[#FFD54F]">99.8% Face AI</a>
            <a href="#pricing" className="transition hover:text-[#FFD54F]">Studio Plans</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/demo")}
              className="hidden rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 transition hover:border-[#FFD54F]/60 hover:text-[#FFD54F] sm:inline-flex"
            >
              Live Demo
            </button>
            <button
              onClick={() => {
                setSelectedPlan("Free Studio Trial");
                setShowTrialModal(true);
              }}
              className="glow-gold flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FFD54F] via-amber-300 to-[#F59E0B] px-4 py-2 text-xs font-black text-[#05070D] transition hover:scale-105"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Start Free Trial</span>
            </button>
          </div>
        </div>
      </header>

      {/* EDITORIAL PHOTOGRAPHY-FIRST HERO */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 text-center lg:text-left animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/35 bg-[#FFD54F]/10 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#FFD54F]">
              <Crown className="h-3.5 w-3.5" />
              India's Luxury AI Wedding Delivery Suite
            </span>

            <h1 className="font-royal-serif mt-5 text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3.6rem]">
              Every guest finds their own photos.{" "}
              <span className="text-shimmer-gold">Zero scrolling.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base lg:mx-0">
              Thousands of wedding frames, hundreds of guests — delivered in <strong>2 seconds</strong> via{" "}
              <strong>1 Selfie</strong>. Branded Royal QR Standees, Family PIN Album Selection &{" "}
              <strong>500+ WhatsApp Studio Leads</strong> per wedding.
            </p>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <button
                onClick={() => {
                  setSelectedPlan("Free Studio Trial");
                  setShowTrialModal(true);
                }}
                className="glow-gold flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FFD54F] via-amber-300 to-[#F59E0B] px-7 py-4 text-sm font-black text-[#05070D] transition hover:scale-[1.02]"
              >
                <Sparkles className="h-4 w-4" />
                Activate Free Studio Trial
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => navigate("/demo")}
                className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition hover:border-[#00E5FF] hover:text-[#00E5FF]"
              >
                <Camera className="h-4 w-4 text-[#00E5FF]" />
                Experience Live Demo
              </button>
            </div>

            {/* Clean Trust Metrics Strip */}
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-royal-serif text-2xl font-extrabold text-white sm:text-3xl">99.8%</p>
                <p className="mt-0.5 text-[11px] text-slate-400">Dual-Engine Face AI</p>
              </div>
              <div>
                <p className="font-royal-serif text-2xl font-extrabold text-[#FFD54F] sm:text-3xl">2 Sec</p>
                <p className="mt-0.5 text-[11px] text-slate-400">Selfie to HD Gallery</p>
              </div>
              <div>
                <p className="font-royal-serif text-2xl font-extrabold text-[#00E5FF] sm:text-3xl">500+</p>
                <p className="mt-0.5 text-[11px] text-slate-400">WhatsApp Leads / Event</p>
              </div>
            </div>
          </div>

          {/* INTERACTIVE CAMTOM-BEATING LIVE FACE-MATCH SHOWCASE */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[460px]">
              <div className="pointer-events-none absolute -inset-4 rounded-[2.6rem] bg-gradient-to-tr from-[#FFD54F]/20 via-rose-500/15 to-[#00E5FF]/15 blur-2xl" />

              <div className="glass-card relative overflow-hidden rounded-[2.2rem] border border-[#FFD54F]/30 bg-[#090D18]/90 p-5 shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-6">
                {/* Simulated Wedding Cover Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD54F]">
                      Live Guest Experience
                    </p>
                    <p className="font-royal-script mt-0.5 text-3xl text-white">♥ Rahul weds Anjali ♥</p>
                  </div>
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-extrabold text-emerald-300">
                    {activeGuest.match} AI Match
                  </span>
                </div>

                {/* Tap a Guest Selfie Selector */}
                <div className="mt-4">
                  <p className="text-[11px] font-semibold text-slate-400">
                    Tap any guest selfie to see instant AI filtering:
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {DEMO_GUESTS.map((g) => {
                      const active = g.id === activeGuestId;
                      return (
                        <button
                          key={g.id}
                          onClick={() => setActiveGuestId(g.id)}
                          className={`flex items-center gap-2 rounded-2xl border p-2 text-left transition ${
                            active
                              ? "border-[#FFD54F] bg-[#FFD54F]/15 shadow-lg"
                              : "border-white/10 bg-white/[0.03] hover:border-white/25"
                          }`}
                        >
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-black text-white ${g.avatarBg}`}
                          >
                            {g.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-bold text-white">{g.name.split(" ")[0]}</p>
                            <p className="text-[10px] text-[#FFD54F]">{g.tag}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filtered HD Gallery Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {activeGuest.frames.map((f, idx) => (
                    <div
                      key={`${activeGuest.id}-${idx}`}
                      className={`relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br p-3 transition-all duration-300 ${f.tone}`}
                    >
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-bold text-[#00E5FF] backdrop-blur-md">
                        <ScanFace className="h-2.5 w-2.5" /> {f.score}
                      </span>
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between">
                        <p className="font-royal-serif text-xs font-bold text-white drop-shadow">{f.title}</p>
                        <span className="rounded-lg bg-black/65 px-2 py-1 text-[9px] font-extrabold text-[#FFD54F]">
                          HD ↓
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Privacy & Watermark Footer inside Mockup */}
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[11px]">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Selfie never stored • Corner Watermark
                  </span>
                  <button
                    onClick={() => navigate("/demo")}
                    className="font-extrabold text-[#FFD54F] hover:underline"
                  >
                    Try Full Demo →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-FRAME EDITORIAL FILM-STRIP WORKFLOW */}
      <section id="workflow" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#FFD54F]">
            Complete Studio Workflow
          </span>
          <h2 className="font-royal-serif mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            Shoot → Share → Select → Sort → Grow
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            One platform that handles guest delivery, couple album selection, Lightroom sorting & future wedding bookings.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="glass-card group rounded-3xl border border-white/10 p-6 transition hover:-translate-y-1 hover:border-[#FFD54F]/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                    <Icon className={`h-5 w-5 ${step.color}`} />
                  </div>
                  <span className="font-royal-serif text-2xl font-extrabold text-white/15 group-hover:text-[#FFD54F]/40">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* DUAL-ENGINE 99.8% AI & PRIVACY ARCHITECTURE STRIP */}
      <section id="ai-engine" className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="glass-card rounded-[2.2rem] border border-[#FFD54F]/25 bg-gradient-to-br from-[#0E1322] via-[#090D18] to-[#120A14] p-7 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#00E5FF]">
                <Layers className="h-3 w-3" /> Dual-Engine Pro AI
              </span>
              <h2 className="font-royal-serif mt-3 text-2xl font-extrabold text-white sm:text-3xl">
                Built for Indian Weddings — Dim Halls, Jewellery, Side Poses & 30-Person Groups
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Powered by <strong>AWS Rekognition (99.8% accuracy)</strong> with{" "}
                <strong>InsightFace 512-d backup</strong>. Every guest photo matches accurately without mixing up relatives, while raw selfies are discarded immediately after matching.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { label: "Zero App Install", sub: "Works in Chrome & Safari" },
                { label: "100 Faces / Photo", sub: "Catches back-row guests" },
                { label: "Direct HD Save", sub: "No messy ZIP files" },
                { label: "Studio Watermark", sub: "1-click ON / OFF" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <CheckCircle2 className="h-4 w-4 text-[#FFD54F]" />
                  <p className="mt-2 text-xs font-bold text-white">{item.label}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRANSPARENT STUDIO PRICING & ROI */}
      <section id="pricing" className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#FFD54F]">
            Simple Annual Studio Plans
          </span>
          <h2 className="font-royal-serif mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            1 Wedding Lead Pays for 10 Years of ShadiSnap
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Starter Studio */}
          <div className="glass-card rounded-3xl border border-white/15 p-7">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Starter Studio</p>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-royal-serif text-4xl font-extrabold text-white">₹1,999</span>
              <span className="text-xs text-slate-400">/ year</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">Perfect for growing wedding photographers.</p>
            <ul className="mt-6 space-y-2.5 text-xs text-slate-200">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> AI Face Recognition & Guest Selfie Portal</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Royal QR Standee Designer (6 Fonts, 3 Themes)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Unlimited Couple Album Selection + .BAT Sorter</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Studio Logo, Watermark & WhatsApp Lead Capture</li>
            </ul>
            <button
              onClick={() => {
                setSelectedPlan("Starter Studio (₹1,999/yr)");
                setShowTrialModal(true);
              }}
              className="mt-7 w-full rounded-2xl border border-[#FFD54F]/50 bg-[#FFD54F]/10 py-3.5 text-xs font-extrabold text-[#FFD54F] transition hover:bg-[#FFD54F] hover:text-[#05070D]"
            >
              Get Starter Plan
            </button>
          </div>

          {/* Pro Unlimited Studio */}
          <div className="glass-card relative rounded-3xl border-2 border-[#FFD54F] bg-gradient-to-b from-[#FFD54F]/10 to-transparent p-7 shadow-2xl">
            <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-[#FFD54F] px-3 py-1 text-[10px] font-black text-[#05070D]">
              <Star className="h-3 w-3 fill-[#05070D]" /> MOST POPULAR
            </span>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFD54F]">Pro Unlimited Studio</p>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-royal-serif text-4xl font-extrabold text-white">₹4,999</span>
              <span className="text-xs text-slate-400">/ year</span>
            </div>
            <p className="mt-2 text-xs text-slate-300">For high-volume wedding teams & studios.</p>
            <ul className="mt-6 space-y-2.5 text-xs text-slate-100">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#FFD54F]" /> Everything in Starter + Unlimited Weddings</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#FFD54F]" /> Priority AWS Rekognition 99.8% Cloud AI</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#FFD54F]" /> Custom Cloudinary / Drive Storage Connect</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#FFD54F]" /> Dedicated Onboarding & WhatsApp Support</li>
            </ul>
            <button
              onClick={() => {
                setSelectedPlan("Pro Unlimited Studio (₹4,999/yr)");
                setShowTrialModal(true);
              }}
              className="glow-gold mt-7 w-full rounded-2xl bg-gradient-to-r from-[#FFD54F] via-amber-300 to-[#F59E0B] py-3.5 text-xs font-black text-[#05070D] transition hover:scale-[1.02]"
            >
              Activate Pro Studio
            </button>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs text-slate-500">
        <span>© {new Date().getFullYear()} ShadiSnap AI • NexaFlow Studio • WhatsApp +91 97977 11207</span>
        <button
          onClick={() => navigate("/hq-nexaflow")}
          aria-label="HQ"
          className="ml-3 inline-flex items-center text-slate-700 transition hover:text-slate-400"
        >
          <Lock className="h-3 w-3" />
        </button>
      </footer>

      {/* Mobile Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center gap-2 border-t border-amber-400/20 bg-[#05070D]/95 p-3 backdrop-blur-xl sm:hidden">
        <button
          onClick={() => navigate("/demo")}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 py-3 text-xs font-bold text-white"
        >
          <Camera className="h-4 w-4 text-[#00E5FF]" />
          Live Demo
        </button>
        <button
          onClick={() => {
            setSelectedPlan("Free Studio Trial");
            setShowTrialModal(true);
          }}
          className="glow-gold flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FFD54F] to-amber-400 py-3 text-xs font-black text-[#05070D]"
        >
          <MessageCircle className="h-4 w-4" />
          Free Trial
        </button>
      </div>

      {/* Free Trial / Plan Activation Modal */}
      {showTrialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="glass-card w-full max-w-md rounded-3xl border border-[#FFD54F]/40 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#FFD54F]">
                  {selectedPlan}
                </p>
                <h3 className="font-royal-serif mt-0.5 text-xl font-extrabold text-white">
                  Activate Your Studio Portal
                </h3>
              </div>
              <button
                onClick={() => setShowTrialModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                openWhatsApp();
              }}
              className="mt-5 space-y-3.5"
            >
              <input
                required
                placeholder="Your Studio Name (e.g., Royal Films)"
                value={trialStudio}
                onChange={(e) => setTrialStudio(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-[#FFD54F]"
              />
              <input
                required
                placeholder="City (e.g., Hisar, Jaipur, Delhi)"
                value={trialCity}
                onChange={(e) => setTrialCity(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-[#FFD54F]"
              />
              <button
                type="submit"
                className="glow-gold flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FFD54F] to-amber-400 py-3.5 text-sm font-black text-[#05070D]"
              >
                <MessageCircle className="h-4 w-4" />
                Continue on WhatsApp (+91 97977 11207)
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
