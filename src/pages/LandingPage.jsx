import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  FolderKanban,
  Heart,
  Lock,
  MessageCircle,
  Play,
  QrCode,
  ScanFace,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import LightTableHero from "../components/LightTableHero";

const WHATSAPP_NUMBER = "919797711207";

const FEATURE_TABS = [
  { id: "all", label: "All", color: "#F5C77A" },
  { id: "ai", label: "Face Match", color: "#38BDF8" },
  { id: "sel", label: "Album Selection", color: "#FB7185" },
  { id: "qr", label: "QR Standee", color: "#F5C77A" },
  { id: "raw", label: "RAW Sort", color: "#A78BFA" },
  { id: "brand", label: "Your Brand", color: "#2DD4BF" },
];

const FEATURES = [
  {
    cat: "ai",
    color: "#38BDF8",
    icon: ScanFace,
    title: "Selfie Face Match",
    desc: "Guests take one selfie and see only the photos they appear in.",
  },
  {
    cat: "sel",
    color: "#FB7185",
    icon: Heart,
    title: "Couple Album Selection",
    desc: "Bride and groom pick album photos on their phone. No pen drives needed.",
  },
  {
    cat: "qr",
    color: "#F5C77A",
    icon: QrCode,
    title: "Wedding QR Standee",
    desc: "Print a ready QR card with your studio logo for wedding tables.",
  },
  {
    cat: "raw",
    color: "#A78BFA",
    icon: FolderKanban,
    title: "1-Click RAW Auto-Sort",
    desc: "Run one small .BAT file on Windows to copy all chosen RAW files automatically.",
  },
  {
    cat: "brand",
    color: "#2DD4BF",
    icon: ShieldCheck,
    title: "100% Your Studio Name",
    desc: "Your logo, watermark, and WhatsApp button appear on every gallery.",
  },
  {
    cat: "sel",
    color: "#FB7185",
    icon: Wand2,
    title: "Photo Edit Requests",
    desc: "Couples can leave retouching notes directly on any photo.",
  },
  {
    cat: "brand",
    color: "#2DD4BF",
    icon: Lock,
    title: "Private Family PIN",
    desc: "Lock the full album with a 4-digit PIN while guests still use Selfie Search.",
  },
  {
    cat: "brand",
    color: "#34D399",
    icon: TrendingUp,
    title: "More Studio Bookings",
    desc: "Every wedding guest sees your studio name and direct WhatsApp booking button.",
  },
  {
    cat: "raw",
    color: "#A78BFA",
    icon: Upload,
    title: "Fast Bulk Upload",
    desc: "Upload hundreds of Haldi, Mehendi, and Wedding photos smoothly.",
  },
];

const WORKFLOW_STEPS = [
  { num: "01", color: "#F5C77A", title: "Create wedding", desc: "Add couple names and date in 30 seconds." },
  { num: "02", color: "#38BDF8", title: "Upload photos", desc: "Drop event photos — faces scan automatically." },
  { num: "03", color: "#FB7185", title: "Share QR or link", desc: "Place the QR card at the venue or send on WhatsApp." },
  { num: "04", color: "#A78BFA", title: "Guests find photos", desc: "One selfie shows each guest their own photos." },
  { num: "05", color: "#2DD4BF", title: "Couple picks album", desc: "Bride and groom tap hearts on their favorite shots." },
  { num: "06", color: "#34D399", title: "Auto-sort RAWs", desc: "Double-click the .BAT file to copy selected RAW files." },
];

const SAMPLE_PEOPLE = [
  { id: "all", label: "All Photos", count: 6 },
  { id: "bride", label: "Bride", count: 3 },
  { id: "groom", label: "Groom", count: 3 },
  { id: "guest", label: "Best Friend", count: 2 },
];

const SAMPLE_PHOTOS = [
  {
    id: 1,
    people: ["bride", "groom"],
    event: "Varmala",
    score: "99%",
    img: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=640&q=80",
  },
  {
    id: 2,
    people: ["bride"],
    event: "Bridal Portrait",
    score: "98%",
    img: "https://images.unsplash.com/photo-1595407753234-0882f1e77954?auto=format&fit=crop&w=640&q=80",
  },
  {
    id: 3,
    people: ["groom", "guest"],
    event: "Baraat",
    score: "96%",
    img: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=640&q=80",
  },
  {
    id: 4,
    people: ["bride", "groom"],
    event: "Pheras",
    score: "99%",
    img: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=640&q=80",
  },
  {
    id: 5,
    people: ["guest"],
    event: "Sangeet",
    score: "95%",
    img: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=640&q=80",
  },
  {
    id: 6,
    people: ["groom"],
    event: "Reception",
    score: "97%",
    img: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=640&q=80",
  },
];

const FAQS = [
  {
    q: "Do guests need to install any app?",
    a: "No. Guests scan the QR code or open the link right inside Chrome or Safari on any phone.",
  },
  {
    q: "Will guests see my studio name?",
    a: "Yes. Your studio name, logo, watermark, and WhatsApp booking button appear on every gallery.",
  },
  {
    q: "How does the 1-click RAW Auto-Sort work?",
    a: "Download the small .BAT file after album selection and double-click it inside your RAW folder on Windows. All selected RAW files copy into a separate folder automatically.",
  },
  {
    q: "Are family photos safe?",
    a: "Yes. Lock the full gallery with a 4-digit Family PIN while guests using Selfie Search only see their own photos.",
  },
  {
    q: "Can I test it before paying?",
    a: "Yes. Tap Start Free Trial and message us on WhatsApp — we activate your trial studio in minutes.",
  },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedPerson, setSelectedPerson] = useState("bride");
  const [openFaq, setOpenFaq] = useState(0);
  const [showTrialModal, setShowTrialModal] = useState(false);
  const [studioName, setStudioName] = useState("");
  const [studioCity, setStudioCity] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("Pro Unlimited (₹4,999/yr)");

  const visibleFeatures =
    activeTab === "all" ? FEATURES : FEATURES.filter((f) => f.cat === activeTab);

  const matchedPhotos =
    selectedPerson === "all"
      ? SAMPLE_PHOTOS
      : SAMPLE_PHOTOS.filter((p) => p.people.includes(selectedPerson));

  const openWhatsAppTrial = (planLabel) => {
    const plan = planLabel || selectedPlan;
    const msg = encodeURIComponent(
      `Hi ShadiSnap team! I want to activate a free trial for my studio.\nStudio Name: ${
        studioName.trim() || "My Photography Studio"
      }\nCity: ${studioCity.trim() || "India"}\nPlan Interested: ${plan}`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="font-editorial min-h-screen bg-[#060914] text-[#F8FAFC]">
      {/* CLEAN STICKY HEADER */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#060914]/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#top" className="flex items-center">
            <ShadiSnapLogo size={36} showText />
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#94A3B8] md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-white">
              How it works
            </a>
            <a href="#facematch" className="transition hover:text-white">
              Face Match
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <a href="#faq" className="transition hover:text-white">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/demo"
              className="hidden rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#F5C77A]/60 hover:text-[#F5C77A] sm:inline-flex"
            >
              Live Demo
            </Link>
            <button
              type="button"
              onClick={() => setShowTrialModal(true)}
              className="btn-royal rounded-full px-4 py-2 text-xs sm:px-5"
            >
              Start Free Trial
            </button>
          </div>
        </div>
      </header>

      {/* 1. SMOOTH 60FPS SCROLL-DRIVEN WELCOME HERO */}
      <LightTableHero onOpenTrial={() => setShowTrialModal(true)} />

      {/* 2. QUICK STATS STRIP */}
      <section className="border-y border-white/[0.08] bg-[#0A1022]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/[0.07] md:grid-cols-4">
          {[
            { val: "0.3 sec", label: "Selfie photo search" },
            { val: "100%", label: "Your studio branding" },
            { val: "1-Click", label: "Windows RAW sort" },
            { val: "No App", label: "Opens in browser" },
          ].map((s) => (
            <div key={s.label} className="px-6 py-7 text-center">
              <div className="text-2xl font-extrabold text-[#F5C77A] sm:text-3xl">{s.val}</div>
              <div className="mt-1 text-xs font-medium text-[#94A3B8] sm:text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURES GRID */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#38BDF8]">Features</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl">
            Everything your studio needs.
          </h2>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {FEATURE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "border-[#F5C77A]/60 bg-[#121D38] text-white"
                    : "border-white/10 bg-[#0B1224] text-[#94A3B8] hover:border-white/20 hover:text-white"
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tab.color }} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleFeatures.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B1224] p-6 transition hover:border-white/20 hover:bg-[#101A33]"
              >
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{ backgroundColor: f.color }}
                />
                <div
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10"
                  style={{ backgroundColor: `${f.color}1A`, color: f.color }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#F8FAFC]">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. SIX-STEP WORKFLOW */}
      <section
        id="workflow"
        className="border-y border-white/[0.08] bg-[#0A1022] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5C77A]">
              How it works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl">
              Six simple steps from shoot to album.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((st) => (
              <div
                key={st.num}
                className="rounded-2xl border border-white/[0.08] bg-[#0D152B] p-6"
              >
                <span className="text-xs font-extrabold tracking-widest" style={{ color: st.color }}>
                  STEP {st.num}
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#F8FAFC]">{st.title}</h3>
                <p className="mt-1.5 text-sm text-[#94A3B8]">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE FACE-MATCH PREVIEW */}
      <section id="facematch" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3.5 py-1 text-xs font-bold text-[#38BDF8]">
              <ScanFace className="h-3.5 w-3.5" />
              Selfie Face Match
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Every guest finds their own photos.
            </h2>
            <p className="mt-3 text-base text-[#94A3B8]">
              Tap any person below to see how fast ShadiSnap filters their exact photos.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {SAMPLE_PEOPLE.map((person) => {
                const active = selectedPerson === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedPerson(person.id)}
                    className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "border-[#F5C77A] bg-[#F5C77A]/15 text-white"
                        : "border-white/10 bg-[#0B1224] text-[#94A3B8] hover:border-white/25"
                    }`}
                  >
                    {person.label} ({person.count})
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#F5C77A] hover:underline"
              >
                Open full live demo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/[0.08] bg-[#0B1224] p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between text-xs text-[#94A3B8]">
                <span className="font-semibold text-white">
                  {matchedPhotos.length} photos matched
                </span>
                <span className="rounded-full bg-[#34D399]/15 px-2.5 py-1 font-semibold text-[#34D399]">
                  0.3 sec
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {matchedPhotos.map((ph) => (
                  <div
                    key={ph.id}
                    className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-[#121D38]"
                  >
                    <img
                      src={ph.img}
                      alt={ph.event}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3">
                      <div className="text-xs font-bold text-white">{ph.event}</div>
                      {selectedPerson !== "all" && (
                        <div className="text-[11px] font-semibold text-[#F5C77A]">
                          {ph.score} Match
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SIMPLE PRICING */}
      <section
        id="pricing"
        className="border-t border-white/[0.08] bg-[#0A1022] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5C77A]">Pricing</p>
            <h2 className="mt-2 text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">
              Simple, honest pricing.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#0D152B] p-7 sm:p-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                  Starter Studio
                </span>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white">₹1,999</span>
                  <span className="text-sm text-[#94A3B8]">/ year</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[#CBD5E1]">
                  {[
                    "Up to 10 weddings per year",
                    "Selfie Face Match for all guests",
                    "Couple phone album selection",
                    "Wedding QR Standee generator",
                    "1-Click Windows RAW .BAT sorter",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlan("Starter Studio (₹1,999/yr)");
                  setShowTrialModal(true);
                }}
                className="mt-8 w-full rounded-full border border-white/15 bg-[#121D38] py-3.5 text-sm font-bold text-white transition hover:border-[#F5C77A]/60 hover:text-[#F5C77A]"
              >
                Start Free Trial
              </button>
            </div>

            <div className="relative flex flex-col justify-between rounded-3xl border border-[#F5C77A]/55 bg-gradient-to-b from-[#141F3D] to-[#0D152B] p-7 sm:p-8">
              <span className="absolute right-6 top-6 rounded-full bg-[#F5C77A] px-3 py-1 text-[11px] font-extrabold text-[#060914]">
                POPULAR
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F5C77A]">
                  Pro Unlimited
                </span>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white">₹4,999</span>
                  <span className="text-sm text-[#94A3B8]">/ year</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[#F8FAFC]">
                  {[
                    "Unlimited weddings & unlimited guests",
                    "Fast 99.8% cloud Face Match",
                    "100% your studio logo & watermark",
                    "Direct WhatsApp booking button",
                    "Edit requests + Family PIN lock",
                    "Priority WhatsApp support",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C77A]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlan("Pro Unlimited (₹4,999/yr)");
                  setShowTrialModal(true);
                }}
                className="btn-royal mt-8 w-full rounded-full py-3.5 text-sm"
              >
                Get Pro Free Trial
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#38BDF8]">FAQ</p>
          <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            Common questions.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#0B1224]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-sm font-bold text-[#F8FAFC] sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#F5C77A] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-[#94A3B8]">{item.a}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="px-5 pb-20 text-center sm:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#F5C77A]/30 bg-gradient-to-b from-[#111B36] to-[#0B1224] px-6 py-12 sm:px-12">
          <Camera className="mx-auto h-9 w-9 text-[#F5C77A]" />
          <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            Ready for your next wedding?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#94A3B8] sm:text-base">
            Activate your free studio trial on WhatsApp in 2 minutes.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => setShowTrialModal(true)}
              className="btn-royal inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              Start Free Trial
            </button>
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0D152B] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#F5C77A]/60"
            >
              <Play className="h-4 w-4" />
              Try Demo
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.08] bg-[#060914] px-5 py-9 text-xs text-[#94A3B8] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <ShadiSnapLogo size={32} showText />
          <div className="flex items-center gap-6">
            <Link to="/demo" className="hover:text-white">
              Live Demo
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              WhatsApp Support
            </a>
            <span>© {new Date().getFullYear()} ShadiSnap AI</span>
          </div>
        </div>
      </footer>

      {/* WHATSAPP FREE TRIAL MODAL */}
      {showTrialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl border border-[#F5C77A]/35 bg-[#0D152B] p-6 shadow-2xl sm:p-7">
            <button
              type="button"
              onClick={() => setShowTrialModal(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5C77A]/15 px-3 py-1 text-xs font-bold text-[#F5C77A]">
              <Sparkles className="h-3.5 w-3.5" />
              Free Studio Trial
            </div>
            <h3 className="mt-3 text-xl font-extrabold text-white">
              Start your free studio trial
            </h3>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#94A3B8]">
                  Studio Name
                </label>
                <input
                  type="text"
                  value={studioName}
                  onChange={(e) => setStudioName(e.target.value)}
                  placeholder="e.g. Royal Lens Photography"
                  className="w-full rounded-xl border border-white/15 bg-[#060914] px-4 py-3 text-sm text-white placeholder-[#64748B] focus:border-[#F5C77A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#94A3B8]">City</label>
                <input
                  type="text"
                  value={studioCity}
                  onChange={(e) => setStudioCity(e.target.value)}
                  placeholder="e.g. Hisar, Jaipur, Delhi"
                  className="w-full rounded-xl border border-white/15 bg-[#060914] px-4 py-3 text-sm text-white placeholder-[#64748B] focus:border-[#F5C77A] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => openWhatsAppTrial(selectedPlan)}
                className="btn-royal mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                Continue on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
