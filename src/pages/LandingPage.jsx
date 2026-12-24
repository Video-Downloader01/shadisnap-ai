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
  { id: "all", label: "All Features", color: "#E9CC8E" },
  { id: "ai", label: "Face Match", color: "#B57BFF" },
  { id: "sel", label: "Album Selection", color: "#FF8A3D" },
  { id: "qr", label: "QR Standee", color: "#FF5A7A" },
  { id: "raw", label: "RAW Auto-Sort", color: "#5B9DFF" },
  { id: "brand", label: "Your Branding", color: "#2EE6C5" },
  { id: "grow", label: "More Bookings", color: "#4ADE80" },
];

const FEATURES = [
  {
    cat: "ai",
    color: "#B57BFF",
    icon: ScanFace,
    title: "Selfie Face Match",
    desc: "Guests take one quick selfie and see only the wedding photos they appear in — in less than a second.",
  },
  {
    cat: "sel",
    color: "#FF8A3D",
    icon: Heart,
    title: "Couple Album Selection",
    desc: "Bride and groom shortlist their favorite album photos right on their phone. No pen drives or spreadsheets.",
  },
  {
    cat: "qr",
    color: "#FF5A7A",
    icon: QrCode,
    title: "Royal Venue QR Standee",
    desc: "Download a print-ready wedding QR card with your studio logo. Place it on tables so guests scan and smile.",
  },
  {
    cat: "raw",
    color: "#5B9DFF",
    icon: FolderKanban,
    title: "1-Click RAW Auto-Sort",
    desc: "Download one small .BAT file, double-click on your Windows PC, and all selected RAW photos copy into one folder.",
  },
  {
    cat: "brand",
    color: "#2EE6C5",
    icon: ShieldCheck,
    title: "100% Your Studio Name",
    desc: "Every wedding gallery, watermark, and welcome cover carries your studio name and logo — never someone else's.",
  },
  {
    cat: "sel",
    color: "#FF8A3D",
    icon: Wand2,
    title: "Photo Edit Requests",
    desc: "Couples can mark any photo for skin touch-up, color fix, or crop directly inside the gallery with a short note.",
  },
  {
    cat: "brand",
    color: "#2EE6C5",
    icon: Lock,
    title: "Private Family PIN",
    desc: "Keep full wedding albums protected with a 4-digit family PIN while guests still enjoy private selfie search.",
  },
  {
    cat: "grow",
    color: "#4ADE80",
    icon: TrendingUp,
    title: "Book This Studio Button",
    desc: "Every guest who opens the gallery sees your studio name and a direct WhatsApp button to book you for their wedding.",
  },
  {
    cat: "raw",
    color: "#5B9DFF",
    icon: Upload,
    title: "Fast Batch Upload",
    desc: "Upload hundreds of Haldi, Mehendi, Sangeet, and Wedding photos smoothly from your laptop or phone.",
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    color: "#E9CC8E",
    title: "Create the wedding",
    desc: "Add couple names, wedding date, and pick a royal cover style in 30 seconds.",
  },
  {
    num: "02",
    color: "#5B9DFF",
    title: "Upload your photos",
    desc: "Drop your edited or preview photos into event folders — faces scan automatically.",
  },
  {
    num: "03",
    color: "#FF5A7A",
    title: "Share the QR or link",
    desc: "Place the printed QR standee at the venue or send one ready WhatsApp message.",
  },
  {
    num: "04",
    color: "#B57BFF",
    title: "Guests find their photos",
    desc: "Every guest takes one selfie on their phone and downloads all their photos instantly.",
  },
  {
    num: "05",
    color: "#FF8A3D",
    title: "Couple picks album",
    desc: "Bride and groom tap hearts on their favorite shots and leave any edit notes.",
  },
  {
    num: "06",
    color: "#4ADE80",
    title: "Auto-sort RAW files",
    desc: "Run the 1-click Windows .BAT file to copy all chosen RAW files into one clean folder.",
  },
];

const SAMPLE_PEOPLE = [
  { id: "all", label: "All Photos", count: 6 },
  { id: "bride", label: "Bride (Ananya)", count: 3, match: "98%" },
  { id: "groom", label: "Groom (Rohan)", count: 3, match: "97%" },
  { id: "guest", label: "Best Friend (Kabir)", count: 2, match: "96%" },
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
    event: "Baraat Dance",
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
    event: "Sangeet Night",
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
    q: "Do wedding guests need to download any app?",
    a: "No. Guests simply scan the QR code or tap your WhatsApp link. It opens straight in Chrome or Safari on any Android phone or iPhone.",
  },
  {
    q: "Will guests see my studio name or ShadiSnap's name?",
    a: "Your studio comes first. Your studio name, logo, photo watermark, and WhatsApp booking button appear on every wedding gallery you share.",
  },
  {
    q: "How does the 1-click RAW Auto-Sort work?",
    a: "Once the couple finishes shortlisting photos for their album, click Download RAW Sorter. Double-click that .BAT file inside your RAW folder on Windows and every selected RAW file copies into a separate folder automatically.",
  },
  {
    q: "Are family photos safe from strangers?",
    a: "Yes. You can lock the full gallery with a 4-digit Family PIN, while guests using Selfie Search only see photos where their own face appears.",
  },
  {
    q: "Can I try it on a real wedding before paying?",
    a: "Yes. Tap Start Free Trial and message us on WhatsApp — we set up your studio account in minutes so you can test it on a real shoot.",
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
    <div className="font-editorial min-h-screen bg-[#08080A] text-[#EEEAE2]">
      {/* CLEAN STICKY HEADER */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-[#08080A]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5">
            <ShadiSnapLogo size="sm" />
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#ABA8B1] md:flex">
            <a href="#features" className="transition hover:text-[#EEEAE2]">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-[#EEEAE2]">
              How it works
            </a>
            <a href="#facematch" className="transition hover:text-[#EEEAE2]">
              Face Match
            </a>
            <a href="#pricing" className="transition hover:text-[#EEEAE2]">
              Pricing
            </a>
            <a href="#faq" className="transition hover:text-[#EEEAE2]">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/demo"
              className="hidden rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#EEEAE2] transition hover:border-[#E9CC8E]/50 hover:text-[#E9CC8E] sm:inline-flex"
            >
              Live Demo
            </Link>
            <button
              type="button"
              onClick={() => setShowTrialModal(true)}
              className="btn-champagne rounded-full px-4 py-2 text-xs sm:px-5"
            >
              Start Free Trial
            </button>
          </div>
        </div>
      </header>

      {/* 1. SCROLL-DRIVEN LIGHT TABLE + SHADISNAP LOGO FORMATION HERO */}
      <LightTableHero onOpenTrial={() => setShowTrialModal(true)} />

      {/* 2. QUICK STATS STRIP */}
      <section className="border-y border-white/[0.07] bg-[#0D0D10]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/[0.07] md:grid-cols-4">
          {[
            { val: "0.3 sec", label: "Selfie photo search" },
            { val: "100%", label: "Your studio name & logo" },
            { val: "1-Click", label: "Windows RAW auto-sort" },
            { val: "Zero App", label: "Opens right in browser" },
          ].map((s) => (
            <div key={s.label} className="px-6 py-8 text-center">
              <div className="text-2xl font-extrabold tracking-tight text-[#E9CC8E] sm:text-3xl">
                {s.val}
              </div>
              <div className="mt-1 text-xs font-medium text-[#ABA8B1] sm:text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. COLOR-CODED FEATURES SECTION */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E9CC8E]">Features</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#EEEAE2] sm:text-5xl">
            Everything a wedding studio needs. One place.
          </h2>
          <p className="mt-4 text-base text-[#ABA8B1] sm:text-lg">
            No complicated setup, no confusing menus. Every tool is built to save your editing hours
            and make your clients love your delivery.
          </p>
        </div>

        {/* ColorChecker Category Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {FEATURE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "border-[#E9CC8E]/60 bg-[#18181D] text-[#EEEAE2]"
                    : "border-white/10 bg-[#121216] text-[#ABA8B1] hover:border-white/20 hover:text-[#EEEAE2]"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: tab.color }}
                />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Clean Feature Cards Grid */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleFeatures.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121216] p-6 transition hover:border-white/20 hover:bg-[#16161C]"
              >
                <div
                  className="absolute inset-x-0 top-0 h-[3px] opacity-85"
                  style={{ backgroundColor: f.color }}
                />
                <div
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10"
                  style={{ backgroundColor: `${f.color}18`, color: f.color }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#EEEAE2]">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#ABA8B1]">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. SIX-STEP FILM-STRIP WORKFLOW */}
      <section
        id="workflow"
        className="border-y border-white/[0.07] bg-[#0D0D10] px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E9CC8E]">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#EEEAE2] sm:text-5xl">
              One wedding. Six simple steps.
            </h2>
            <p className="mt-4 text-base text-[#ABA8B1] sm:text-lg">
              From the first upload to the final printed album, every step flows cleanly without
              chasing clients on WhatsApp.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((st) => (
              <div
                key={st.num}
                className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 transition hover:border-white/15"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-extrabold tracking-widest"
                    style={{ color: st.color }}
                  >
                    FRAME {st.num}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: st.color }}
                  />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#EEEAE2]">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#ABA8B1]">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE LIVE FACE-MATCH PREVIEW */}
      <section id="facematch" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B57BFF]/30 bg-[#B57BFF]/10 px-3.5 py-1 text-xs font-bold text-[#B57BFF]">
              <ScanFace className="h-3.5 w-3.5" />
              Selfie Face Match
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#EEEAE2] sm:text-4xl">
              Every guest finds their own photos. Zero scrolling.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#ABA8B1]">
              Nobody wants to scroll through 2,500 wedding photos to find 12 pictures of themselves.
              Tap any person below to see how fast ShadiSnap filters their exact photos.
            </p>

            <div className="mt-7 flex flex-wrap gap-2.5">
              {SAMPLE_PEOPLE.map((person) => {
                const active = selectedPerson === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedPerson(person.id)}
                    className={`rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "border-[#E9CC8E] bg-[#E9CC8E]/12 text-[#EEEAE2]"
                        : "border-white/10 bg-[#121216] text-[#ABA8B1] hover:border-white/25"
                    }`}
                  >
                    <div>{person.label}</div>
                    <div className="mt-0.5 text-[11px] text-[#807E87]">
                      {person.count} photos{person.match ? ` · ${person.match} match` : ""}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-7">
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#E9CC8E] hover:underline"
              >
                Try the full interactive demo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/[0.08] bg-[#121216] p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between text-xs text-[#ABA8B1]">
                <span className="font-semibold text-[#EEEAE2]">
                  Showing {matchedPhotos.length} matched photos
                </span>
                <span className="rounded-full bg-[#4ADE80]/15 px-2.5 py-1 font-semibold text-[#4ADE80]">
                  Matched in 0.3 sec
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {matchedPhotos.map((ph) => (
                  <div
                    key={ph.id}
                    className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-[#18181D]"
                  >
                    <img
                      src={ph.img}
                      alt={ph.event}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3">
                      <div className="text-xs font-bold text-white">{ph.event}</div>
                      {selectedPerson !== "all" && (
                        <div className="text-[11px] font-semibold text-[#E9CC8E]">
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

      {/* 6. HONEST COMPARISON SECTION */}
      <section className="border-y border-white/[0.07] bg-[#0D0D10] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#4ADE80]">
              Why switch
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#EEEAE2] sm:text-5xl">
              Leave pen drives & messy Drive links behind.
            </h2>
          </div>

          <div className="mt-12 overflow-hidden rounded-3xl border border-white/[0.09] bg-[#121216]">
            <div className="grid grid-cols-3 border-b border-white/[0.08] bg-[#18181D] px-5 py-4 text-xs font-bold uppercase tracking-wider text-[#ABA8B1] sm:px-7">
              <div>What matters</div>
              <div className="text-[#E9CC8E]">ShadiSnap AI</div>
              <div>Drive / Pen Drive</div>
            </div>
            {[
              ["Guest finds own photos", "1 selfie · 0.3 seconds", "Scrolls 2,000+ photos"],
              ["Couple album selection", "Heart tap on phone", "Pen drive + handwritten list"],
              ["Sorting RAW files", "1-click Windows .BAT", "4–6 hours manual search"],
              ["Studio branding", "Your logo & WhatsApp button", "No studio branding"],
              ["New wedding leads", "Every guest sees your studio", "Zero leads"],
            ].map(([label, good, bad]) => (
              <div
                key={label}
                className="grid grid-cols-3 items-center gap-3 border-b border-white/[0.06] px-5 py-4 text-xs last:border-b-0 sm:px-7 sm:text-sm"
              >
                <div className="font-semibold text-[#EEEAE2]">{label}</div>
                <div className="font-semibold text-[#4ADE80]">{good}</div>
                <div className="text-[#807E87]">{bad}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SIMPLE, HONEST PRICING */}
      <section id="pricing" className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E9CC8E]">Pricing</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#EEEAE2] sm:text-5xl">
            Simple, honest pricing.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-[#ABA8B1]">
            Start with a free trial on your next wedding. Upgrade only when your studio loves it.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Starter Plan */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#121216] p-7 sm:p-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#ABA8B1]">
                Starter Studio
              </span>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-[#EEEAE2]">₹1,999</span>
                <span className="text-sm text-[#807E87]">/ year</span>
              </div>
              <p className="mt-2 text-sm text-[#ABA8B1]">
                Great for solo photographers starting digital wedding delivery.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#CFCBC3]">
                {[
                  "Up to 10 weddings per year",
                  "Selfie Face Match for all guests",
                  "Couple phone album selection",
                  "Royal QR Standee generator",
                  "1-Click Windows RAW .BAT sorter",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" />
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
              className="mt-8 w-full rounded-full border border-white/15 bg-[#18181D] py-3.5 text-sm font-bold text-[#EEEAE2] transition hover:border-[#E9CC8E]/50 hover:text-[#E9CC8E]"
            >
              Start Free Trial
            </button>
          </div>

          {/* Pro Unlimited Plan */}
          <div className="relative flex flex-col justify-between rounded-3xl border border-[#E9CC8E]/50 bg-gradient-to-b from-[#1A1814] to-[#121216] p-7 shadow-[0_20px_60px_rgba(233,204,142,0.1)] sm:p-8">
            <span className="absolute right-6 top-6 rounded-full bg-[#E9CC8E] px-3 py-1 text-[11px] font-extrabold text-[#15110A]">
              MOST POPULAR
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E9CC8E]">
                Pro Unlimited Studio
              </span>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-[#EEEAE2]">₹4,999</span>
                <span className="text-sm text-[#807E87]">/ year</span>
              </div>
              <p className="mt-2 text-sm text-[#ABA8B1]">
                Built for busy wedding studios delivering shoots every season.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#EEEAE2]">
                {[
                  "Unlimited weddings & unlimited guests",
                  "Ultra-fast 99.8% cloud Face Match",
                  "100% your studio logo & custom watermark",
                  "Direct WhatsApp booking leads from guests",
                  "Edit requests + Family PIN privacy lock",
                  "Priority WhatsApp setup & support",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E9CC8E]" />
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
              className="btn-champagne mt-8 w-full rounded-full py-3.5 text-sm"
            >
              Get Pro Free Trial
            </button>
          </div>
        </div>
      </section>

      {/* 8. PLAIN-LANGUAGE FAQ */}
      <section
        id="faq"
        className="border-t border-white/[0.07] bg-[#0D0D10] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E9CC8E]">FAQ</p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#EEEAE2] sm:text-4xl">
              Questions, answered.
            </h2>
          </div>

          <div className="mt-10 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#121216]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="text-sm font-bold text-[#EEEAE2] sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#E9CC8E] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-[#ABA8B1]">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="px-5 py-20 text-center sm:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#E9CC8E]/25 bg-gradient-to-b from-[#161410] to-[#101014] px-6 py-14 sm:px-12">
          <Camera className="mx-auto h-9 w-9 text-[#E9CC8E]" />
          <h2 className="mt-4 text-3xl font-extrabold text-[#EEEAE2] sm:text-4xl">
            Your next wedding, handled.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#ABA8B1] sm:text-base">
            Give your couples a royal gallery, save 5 hours of RAW sorting, and turn every wedding
            guest into your next studio booking.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => setShowTrialModal(true)}
              className="btn-champagne inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              Activate Free Trial on WhatsApp
            </button>
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121216] px-7 py-3.5 text-sm font-semibold text-[#EEEAE2] transition hover:border-[#E9CC8E]/50"
            >
              <Play className="h-4 w-4" />
              Try Interactive Demo
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.07] bg-[#08080A] px-5 py-10 text-xs text-[#807E87] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <ShadiSnapLogo size="sm" />
            <span>· by NexaFlow Studio</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/demo" className="hover:text-[#EEEAE2]">
              Live Demo
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#EEEAE2]"
            >
              WhatsApp Support
            </a>
            <span>© {new Date().getFullYear()} ShadiSnap AI</span>
          </div>
        </div>
      </footer>

      {/* WHATSAPP FREE TRIAL MODAL */}
      {showTrialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-[#E9CC8E]/30 bg-[#121216] p-6 shadow-2xl sm:p-7">
            <button
              type="button"
              onClick={() => setShowTrialModal(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-[#807E87] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E9CC8E]/15 px-3 py-1 text-xs font-bold text-[#E9CC8E]">
              <Sparkles className="h-3.5 w-3.5" />
              Free Studio Trial
            </div>
            <h3 className="mt-3 text-xl font-extrabold text-[#EEEAE2]">
              Activate your studio in 2 minutes
            </h3>
            <p className="mt-1 text-sm text-[#ABA8B1]">
              Enter your studio name and message us on WhatsApp — we will create your private studio
              link right away.
            </p>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#ABA8B1]">
                  Your Studio Name
                </label>
                <input
                  type="text"
                  value={studioName}
                  onChange={(e) => setStudioName(e.target.value)}
                  placeholder="e.g. Royal Lens Photography"
                  className="w-full rounded-xl border border-white/15 bg-[#08080A] px-4 py-3 text-sm text-[#EEEAE2] placeholder-[#6B6972] focus:border-[#E9CC8E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#ABA8B1]">City</label>
                <input
                  type="text"
                  value={studioCity}
                  onChange={(e) => setStudioCity(e.target.value)}
                  placeholder="e.g. Hisar, Jaipur, Delhi"
                  className="w-full rounded-xl border border-white/15 bg-[#08080A] px-4 py-3 text-sm text-[#EEEAE2] placeholder-[#6B6972] focus:border-[#E9CC8E] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => openWhatsAppTrial(selectedPlan)}
                className="btn-champagne mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm"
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
