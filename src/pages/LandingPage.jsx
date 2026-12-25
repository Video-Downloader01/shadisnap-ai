import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  FolderKanban,
  Gift,
  Heart,
  Instagram,
  Laptop,
  Lock,
  MessageCircle,
  Play,
  QrCode,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import LightTableHero from "../components/LightTableHero";
import GuidedTour from "../components/GuidedTour";

const WHATSAPP_NUMBER = "919797711207";

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: shown ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, 26px, 0) scale(0.97)",
        opacity: shown ? 1 : 0,
      }}
      className={`transition-all duration-700 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

const FEATURE_TABS = [
  { id: "all", label: "All", color: "#FBBF24" },
  { id: "ai", label: "Face Match", color: "#38BDF8" },
  { id: "grow", label: "Follow & Reviews", color: "#34D399" },
  { id: "sel", label: "Album Pick", color: "#F472B6" },
  { id: "qr", label: "QR Standee", color: "#FBBF24" },
  { id: "raw", label: "RAW Sort", color: "#A78BFA" },
];

const FEATURES = [
  {
    cat: "ai",
    num: "01",
    color: "#38BDF8",
    glow: "from-[#38BDF8]/20 via-transparent to-transparent",
    icon: ScanFace,
    title: "Selfie Face Match",
    desc: "Guests take one selfie and instantly see only the wedding photos they appear in.",
  },
  {
    cat: "grow",
    num: "02",
    color: "#34D399",
    glow: "from-[#34D399]/20 via-transparent to-transparent",
    icon: Instagram,
    title: "Follow or Review Unlock",
    desc: "When photos are ready, guests follow your Instagram or leave a Google review to unlock and download.",
  },
  {
    cat: "sel",
    num: "03",
    color: "#F472B6",
    glow: "from-[#F472B6]/20 via-transparent to-transparent",
    icon: Heart,
    title: "Couple Album Selection",
    desc: "Bride and groom pick album photos right on their phone. No pen drives needed.",
  },
  {
    cat: "qr",
    num: "04",
    color: "#FBBF24",
    glow: "from-[#FBBF24]/20 via-transparent to-transparent",
    icon: QrCode,
    title: "Wedding QR Standee",
    desc: "Print a ready QR card with your studio logo for wedding tables.",
  },
  {
    cat: "raw",
    num: "05",
    color: "#A78BFA",
    glow: "from-[#A78BFA]/20 via-transparent to-transparent",
    icon: FolderKanban,
    title: "1-Click RAW Auto-Sort",
    desc: "Run one small .BAT file on Windows to copy all chosen RAW files automatically.",
  },
  {
    cat: "grow",
    num: "06",
    color: "#2DD4BF",
    glow: "from-[#2DD4BF]/20 via-transparent to-transparent",
    icon: ShieldCheck,
    title: "100% Your Studio Name",
    desc: "Your logo, watermark, and WhatsApp booking button appear on every gallery.",
  },
  {
    cat: "sel",
    num: "07",
    color: "#F472B6",
    glow: "from-[#F472B6]/20 via-transparent to-transparent",
    icon: Wand2,
    title: "Photo Edit Requests",
    desc: "Couples can leave retouching notes directly on any photo.",
  },
  {
    cat: "grow",
    num: "08",
    color: "#38BDF8",
    glow: "from-[#38BDF8]/20 via-transparent to-transparent",
    icon: Lock,
    title: "Private Family PIN",
    desc: "Lock the full album with a 4-digit PIN while guests still use Selfie Search.",
  },
  {
    cat: "raw",
    num: "09",
    color: "#A78BFA",
    glow: "from-[#A78BFA]/20 via-transparent to-transparent",
    icon: Upload,
    title: "Fast Bulk Upload",
    desc: "Upload hundreds of Haldi, Mehendi, and Wedding photos smoothly.",
  },
];

const WORKFLOW_STEPS = [
  { num: "01", color: "#FBBF24", title: "Create wedding", desc: "Add couple names and date in 30 seconds." },
  { num: "02", color: "#38BDF8", title: "Upload photos", desc: "Drop event photos — faces scan automatically." },
  { num: "03", color: "#F472B6", title: "Send wedding link", desc: "Share QR standee at venue or send guest link on WhatsApp." },
  { num: "04", color: "#34D399", title: "Follow & Unlock HD", desc: "When photos are ready, guests follow your Instagram or review on Google to download." },
  { num: "05", color: "#A78BFA", title: "Couple picks album", desc: "Bride and groom tap hearts on their favorite shots." },
  { num: "06", color: "#2DD4BF", title: "Auto-sort RAWs", desc: "Double-click the .BAT file to copy selected RAW files." },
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
    q: "Is the first wedding really 100% free with all Pro features?",
    a: "Yes. Your first full wedding is completely free with every Pro feature unlocked. When you create your second wedding, you can upgrade to Pro Unlimited.",
  },
  {
    q: "When do guests see the Instagram Follow or Google Review prompt?",
    a: "Only when their matched photos are ready to open and download — never before photos are uploaded. That way guests stay excited and happily follow or review your studio.",
  },
  {
    q: "Do guests need to install any app?",
    a: "No. Everything opens directly inside Chrome or Safari on any Android phone or iPhone.",
  },
  {
    q: "How does the 1-click RAW Auto-Sort work?",
    a: "Download the small .BAT file after album selection and double-click it inside your RAW folder on Windows. All selected RAW files copy into a separate folder automatically.",
  },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedPerson, setSelectedPerson] = useState("bride");
  const featuresRailRef = useRef(null);
  const workflowRailRef = useRef(null);

  useEffect(() => {
    const setupAutoScroll = (ref) => {
      const el = ref.current;
      if (!el) return () => {};
      let paused = false;
      const pause = () => { paused = true; };
      const resume = () => { setTimeout(() => { paused = false; }, 2200); };
      el.addEventListener("touchstart", pause, { passive: true });
      el.addEventListener("touchend", resume, { passive: true });
      el.addEventListener("mouseenter", pause);
      el.addEventListener("mouseleave", resume);

      const id = setInterval(() => {
        if (paused || window.innerWidth >= 768) return;
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll <= 10) return;
        const next = el.scrollLeft + Math.min(290, el.clientWidth * 0.84);
        el.scrollTo({ left: next >= maxScroll - 12 ? 0 : next, behavior: "smooth" });
      }, 3200);

      return () => {
        clearInterval(id);
        el.removeEventListener("touchstart", pause);
        el.removeEventListener("touchend", resume);
        el.removeEventListener("mouseenter", pause);
        el.removeEventListener("mouseleave", resume);
      };
    };
    const c1 = setupAutoScroll(featuresRailRef);
    const c2 = setupAutoScroll(workflowRailRef);
    return () => { c1(); c2(); };
  }, [activeTab]);
  const [openFaq, setOpenFaq] = useState(0);
  const [showTrialModal, setShowTrialModal] = useState(false);
  const [studioName, setStudioName] = useState("");
  const [studioCity, setStudioCity] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("Free 1-Wedding Trial (₹0 — All Pro Features)");

  const visibleFeatures =
    activeTab === "all" ? FEATURES : FEATURES.filter((f) => f.cat === activeTab);

  const matchedPhotos =
    selectedPerson === "all"
      ? SAMPLE_PHOTOS
      : SAMPLE_PHOTOS.filter((p) => p.people.includes(selectedPerson));

  const openWhatsAppTrial = (planLabel) => {
    const plan = planLabel || selectedPlan;
    const msg = encodeURIComponent(
      `Hi ShadiSnap team! I want to activate my studio account.\nStudio Name: ${
        studioName.trim() || "My Photography Studio"
      }\nCity: ${studioCity.trim() || "India"}\nPlan: ${plan}`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="font-editorial relative min-h-screen overflow-x-clip bg-[#050816] text-[#F8FAFC]">
      {/* WEIGHTLESS FLOATING AMBIENT AURORA */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-float-slow absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-[#38BDF8]/10 blur-3xl" />
        <div
          style={{ animationDelay: "1.8s" }}
          className="animate-float-slow absolute -right-32 top-1/2 h-96 w-96 rounded-full bg-[#F472B6]/10 blur-3xl"
        />
        <div
          style={{ animationDelay: "3.2s" }}
          className="animate-float-slow absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[#A78BFA]/10 blur-3xl"
        />
      </div>

      {/* CLEAN STICKY HEADER */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#050816]/80 backdrop-blur-lg">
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
              className="hidden rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#38BDF8]/60 hover:text-[#7DD3FC] sm:inline-flex"
            >
              Live Demo
            </Link>
            <button
              type="button"
              onClick={() => setShowTrialModal(true)}
              data-tour="landing-cta" className="btn-royal rounded-full px-4 py-2 text-xs sm:px-5"
            >
              1st Wedding Free
            </button>
          </div>
        </div>
      </header>

      {/* 1. WEIGHTLESS SCROLL-DRIVEN HERO + PIXEL-ASSEMBLED SHADISNAP WORDMARK */}
      <LightTableHero onOpenTrial={() => setShowTrialModal(true)} />

      {/* 2. FLOATING STATS STRIP */}
      <section className="relative z-10 border-y border-white/[0.08] bg-[#090F24]/80 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/[0.07] md:grid-cols-4">
          {[
            { val: "1st Free", label: "Full wedding with all Pro tools", color: "#FBBF24" },
            { val: "0.3 sec", label: "Selfie photo search", color: "#38BDF8" },
            { val: "1-Click", label: "Windows RAW auto-sort", color: "#A78BFA" },
            { val: "Auto", label: "Insta & Google review growth", color: "#34D399" },
          ].map((s, idx) => (
            <Reveal key={s.label} delay={idx * 70} className="px-6 py-7 text-center">
              <div className="text-2xl font-extrabold sm:text-3xl" style={{ color: s.color }}>
                {s.val}
              </div>
              <div className="mt-1 text-xs font-medium text-[#94A3B8] sm:text-sm">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3. UNIQUE FLOATING JEWEL-TONE FEATURE CARDS */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#38BDF8]">Features</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Everything your studio needs.
          </h2>
        </Reveal>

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
                    ? "border-[#38BDF8]/60 bg-[#122042] text-white shadow-lg shadow-sky-500/10"
                    : "border-white/10 bg-[#0A1128]/80 text-[#94A3B8] hover:border-white/25 hover:text-white"
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tab.color }} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-[11px] font-semibold text-[#7DD3FC] md:hidden">
          ← Side me swipe karein (Auto-scroll active) →
        </p>
        <div
          ref={featuresRailRef}
          data-tour="landing-features"
          className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-9 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:pb-0 lg:grid-cols-3"
        >
          {visibleFeatures.map((f, idx) => {
            const Icon = f.icon;
            return (
              <Reveal key={f.title} delay={(idx % 3) * 70} className="w-[82vw] max-w-[310px] shrink-0 snap-center md:w-auto md:max-w-none">
                <div className="glass-card group relative h-full overflow-hidden rounded-[26px] p-5 sm:p-6 transition duration-300 hover:-translate-y-2">
                  {/* Top glowing beam */}
                  <div
                    className="absolute inset-x-6 top-0 h-[2px] rounded-full opacity-80 transition group-hover:inset-x-2"
                    style={{ backgroundColor: f.color }}
                  />
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${f.glow} opacity-50 transition group-hover:opacity-100`}
                  />
                  <div className="relative flex items-center justify-between">
                    <div
                      className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15"
                      style={{ backgroundColor: `${f.color}20`, color: f.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-white/25">{f.num}</span>
                  </div>
                  <h3 className="relative mt-5 text-lg font-bold text-white">{f.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-[#94A3B8]">{f.desc}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 5. SIX-STEP FLOATING WORKFLOW */}
      <section id="workflow" className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FBBF24]">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Six simple steps from shoot to album.
          </h2>
        </Reveal>

        <p className="mt-4 text-[11px] font-semibold text-[#FBBF24] md:hidden">
          ← Steps dekhne ke liye side swipe karein →
        </p>
        <div
          ref={workflowRailRef}
          data-tour="landing-workflow"
          className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-10 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:pb-0 lg:grid-cols-3"
        >
          {WORKFLOW_STEPS.map((st, idx) => (
            <Reveal key={st.num} delay={(idx % 3) * 70} className="w-[80vw] max-w-[300px] shrink-0 snap-center md:w-auto md:max-w-none">
              <div className="glass-card h-full rounded-[24px] p-5 sm:p-6 transition duration-300 hover:-translate-y-1.5">
                <span className="text-xs font-extrabold tracking-widest" style={{ color: st.color }}>
                  STEP {st.num}
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">{st.title}</h3>
                <p className="mt-1.5 text-sm text-[#94A3B8]">{st.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 6. INTERACTIVE FACE-MATCH PREVIEW */}
      <section
        id="facematch"
        className="relative z-10 border-t border-white/[0.08] bg-[#080E22]/70 px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3.5 py-1 text-xs font-bold text-[#38BDF8]">
              <ScanFace className="h-3.5 w-3.5" />
              Selfie Face Match
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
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
                        ? "border-[#38BDF8] bg-[#38BDF8]/15 text-white shadow-lg shadow-sky-500/15"
                        : "border-white/10 bg-[#0B1228] text-[#94A3B8] hover:border-white/25"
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
                className="inline-flex items-center gap-2 text-sm font-bold text-[#FBBF24] hover:underline"
              >
                Open full live demo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-4 sm:p-6">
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
                    className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-[#121D38]"
                  >
                    <img
                      src={ph.img}
                      alt={ph.event}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3">
                      <div className="text-xs font-bold text-white">{ph.event}</div>
                      {selectedPerson !== "all" && (
                        <div className="text-[11px] font-semibold text-[#FBBF24]">
                          {ph.score} Match
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. FREE 1-WEDDING TRIAL + PRO UNLIMITED PRICING */}
      <section id="pricing" className="relative z-10 mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-24">
        <Reveal className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FBBF24]">Pricing</p>
          <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-5xl">
            First wedding completely free.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#94A3B8] sm:text-base">
            Test every single Pro feature on 1 real wedding at ₹0. Upgrade to Pro Unlimited only
            when you create your second wedding.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* FREE 1-WEDDING FULL PRO TRIAL */}
          <Reveal>
            <div className="glass-card flex h-full flex-col justify-between rounded-3xl border border-[#34D399]/40 p-7 transition duration-300 hover:-translate-y-1.5 sm:p-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/15 px-3 py-1 text-xs font-bold text-[#34D399]">
                  <Gift className="h-3.5 w-3.5" />
                  1 WEDDING FREE · ALL PRO FEATURES
                </span>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white">₹0</span>
                  <span className="text-sm text-[#94A3B8]">/ 1 complete wedding</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[#CBD5E1]">
                  {[
                    "1 full wedding with ALL Pro features unlocked",
                    "99.8% cloud Selfie Face Match for all guests",
                    "Instagram Follow / Google Review unlock gate",
                    "Couple phone album selection + Edit requests",
                    "Wedding QR Standee + 1-Click Windows RAW .BAT",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlan("Free 1-Wedding Trial (₹0 — All Pro Features)");
                  setShowTrialModal(true);
                }}
                className="mt-8 w-full rounded-full border border-[#34D399]/50 bg-[#34D399]/15 py-3.5 text-sm font-bold text-[#34D399] transition hover:bg-[#34D399] hover:text-[#050816]"
              >
                Start 1st Wedding Free
              </button>
            </div>
          </Reveal>

          {/* PRO UNLIMITED */}
          <Reveal delay={100}>
            <div className="glass-card relative flex h-full flex-col justify-between rounded-3xl border border-[#FBBF24]/55 bg-gradient-to-b from-[#18264D] to-[#0B1228] p-7 shadow-[0_20px_60px_rgba(56,189,248,0.12)] transition duration-300 hover:-translate-y-1.5 sm:p-8">
              <span className="absolute right-6 top-6 rounded-full bg-gradient-to-r from-[#FDE68A] to-[#FBBF24] px-3 py-1 text-[11px] font-extrabold text-[#050816]">
                UNLIMITED
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                  Pro Unlimited Studio
                </span>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white">₹4,999</span>
                  <span className="text-sm text-[#94A3B8]">/ year</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-white">
                  {[
                    "Unlimited weddings & unlimited guests",
                    "Fast 99.8% cloud Face Match",
                    "Instagram Follow + Google Review unlock gate",
                    "100% your studio logo & watermark",
                    "Edit requests + Family PIN lock",
                    "Priority WhatsApp support",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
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
                Upgrade to Pro Unlimited
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. FAQ */}
      <section
        id="faq"
        className="relative z-10 border-t border-white/[0.08] bg-[#080E22]/70 px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-3xl">
          <Reveal className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#38BDF8]">FAQ</p>
            <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Common questions.</h2>
          </Reveal>

          <Reveal delay={80}>
            <div className="glass-card mt-10 divide-y divide-white/[0.08] rounded-3xl">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="text-sm font-bold text-white sm:text-base">{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#FBBF24] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-[#94A3B8]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="relative z-10 px-5 py-20 text-center sm:px-8">
        <Reveal>
          <div className="glass-card mx-auto max-w-3xl rounded-3xl border border-[#38BDF8]/30 px-6 py-12 sm:px-12">
            <Camera className="mx-auto h-9 w-9 text-[#FBBF24]" />
            <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
              Try your first wedding free.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#94A3B8] sm:text-base">
              All Pro features unlocked for 1 full wedding. Set up on WhatsApp in 2 minutes.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => setShowTrialModal(true)}
                className="btn-royal inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                Start 1st Wedding Free
              </button>
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0D152B] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#38BDF8]/60"
              >
                <Play className="h-4 w-4" />
                Try Demo
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#050816] px-5 py-9 text-xs text-[#94A3B8] sm:px-8">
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
          <div className="glass-card relative w-full max-w-md rounded-3xl border border-[#38BDF8]/35 p-6 shadow-2xl sm:p-7">
            <button
              type="button"
              onClick={() => setShowTrialModal(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/15 px-3 py-1 text-xs font-bold text-[#34D399]">
              <Sparkles className="h-3.5 w-3.5" />
              1st Wedding Free · All Pro Features
            </div>
            <h3 className="mt-3 text-xl font-extrabold text-white">Activate your studio</h3>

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
                  className="w-full rounded-xl border border-white/15 bg-[#050816] px-4 py-3 text-sm text-white placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#94A3B8]">City</label>
                <input
                  type="text"
                  value={studioCity}
                  onChange={(e) => setStudioCity(e.target.value)}
                  placeholder="e.g. Hisar, Jaipur, Delhi"
                  className="w-full rounded-xl border border-white/15 bg-[#050816] px-4 py-3 text-sm text-white placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none"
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
      <GuidedTour
        tourKey="landing_v6"
        title="ShadiSnap Guide"
        steps={[
          {
            selector: '[data-tour="landing-cta"]',
            title: "1st Wedding 100% Free Start Karein",
            desc: "Is button par click karke apna studio account free me start karein — pehli shaadi par saare Pro features bilkul free milte hain.",
          },
          {
            selector: '[data-tour="landing-features"]',
            title: "Studio Ke Saare Pro Tools",
            desc: "Yahan selfie photo search, album selection, Instagram follow gate aur 1-click RAW sorting ke features dekhein. Mobile par side swipe kar sakte hain.",
          },
          {
            selector: '[data-tour="landing-workflow"]',
            title: "6 Simple Steps Me Kaam Khatam",
            desc: "Shaadi create karne se lekar RAW files sort hone tak ka poora flow yahan simple steps me diya hai.",
          },
        ]}
      />
    </div>
  );
}
