import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Heart,
  QrCode,
  Users,
  Sparkles,
  Download,
  MessageCircle,
  Check,
  Shield,
} from "lucide-react";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import ShadiSnapLoader from "../components/ShadiSnapLoader";
import Luxury3DBackground from "../components/Luxury3DBackground";

const BUSINESS_WHATSAPP = "919797711207";

const DEMO_PHOTOS = [
  { id: 1, title: "Bride & Groom Entry", match: 99, grad: "from-rose-900 via-amber-800 to-slate-900", tag: "Couple Portrait" },
  { id: 2, title: "Varmala Stage Moment", match: 97, grad: "from-amber-900 via-rose-800 to-indigo-950", tag: "Stage HD" },
  { id: 3, title: "Family Group Shot", match: 95, grad: "from-indigo-900 via-purple-900 to-slate-950", tag: "Group AI" },
  { id: 4, title: "Sangeet Dance", match: 94, grad: "from-cyan-950 via-slate-900 to-amber-900", tag: "Night Flash" },
];

export default function LiveDemo() {
  const navigate = useNavigate();
  const [step, setStep] = useState("selfie"); // 'selfie' | 'gallery' | 'album' | 'leads'
  const [scanning, setScanning] = useState(false);
  const [likedIds, setLikedIds] = useState([1, 2]);
  const [watermarkOn, setWatermarkOn] = useState(true);

  const waHref = `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(
    "Namaste! Maine ShadiSnap AI ka Live Demo dekha — mujhe apne Photo Studio ke liye Free Trial chahiye."
  )}`;

  function runDemoScan() {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setStep("gallery");
    }, 1100);
  }

  function toggleLike(id) {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05070E] pb-24 text-slate-100">
      <Luxury3DBackground />

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-amber-400/15 bg-[#05070E]/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/")}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <ShadiSnapLogo size={34} />
            <div>
              <p className="text-xs font-extrabold text-white">Interactive Demo</p>
              <p className="text-[10px] text-[#FFD54F]">Rahul weds Anjali</p>
            </div>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="glow-gold flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFD54F] to-amber-400 px-3.5 py-2 text-xs font-black text-[#05070E]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Get For Your Studio
          </a>
        </div>

        {/* 4 Interactive Step Pills */}
        <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-3">
          {[
            { id: "selfie", label: "1. AI Selfie Scan", icon: Camera },
            { id: "gallery", label: "2. Guest HD Gallery", icon: Sparkles },
            { id: "album", label: "3. Album Selection", icon: Heart },
            { id: "leads", label: "4. Studio Leads", icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            const active = step === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setStep(t.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "border-[#FFD54F] bg-[#FFD54F]/15 text-[#FFD54F]"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-xl px-4 pt-7 animate-fade-up">
        {scanning && (
          <div className="glass-card rounded-3xl p-10">
            <ShadiSnapLoader label="ShadiSnap AI" sublabel="Matching face across 2,000 wedding photos..." />
          </div>
        )}

        {/* STEP 1: GUEST SELFIE SCAN */}
        {!scanning && step === "selfie" && (
          <div className="glass-card rounded-3xl border border-[#FFD54F]/30 p-6 text-center">
            <span className="rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-3 py-1 text-[10px] font-bold tracking-widest text-[#00E5FF]">
              GUEST EXPERIENCE
            </span>
            <h1 className="font-royal-script text-shimmer-gold mt-3 text-5xl">
              ♥ Rahul weds Anjali ♥
            </h1>
            <p className="mt-1 text-xs text-slate-400">Royal Studio • Hisar</p>

            <div className="mx-auto mt-6 flex h-44 w-36 flex-col items-center justify-center rounded-[999px] border-4 border-[#00E5FF] bg-slate-900/90 shadow-lg shadow-cyan-500/20">
              <Camera className="h-10 w-10 text-[#00E5FF]" />
              <span className="mt-2 text-[10px] font-bold text-slate-300">1 Selfie Scan</span>
            </div>

            <button
              onClick={runDemoScan}
              className="glow-cyan mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#00E5FF] py-3.5 text-sm font-black text-[#05070E] transition hover:scale-[1.02]"
            >
              <Sparkles className="h-4 w-4" />
              Test 2-Second AI Face Match
            </button>
          </div>
        )}

        {/* STEP 2: MATCHED GUEST GALLERY + WATERMARK DEMO */}
        {!scanning && step === "gallery" && (
          <div className="space-y-4">
            <div className="glass-card flex flex-wrap items-center justify-between gap-2 rounded-2xl p-4">
              <div>
                <p className="text-sm font-extrabold text-white">4 HD Photos Matched</p>
                <p className="text-[11px] text-[#00E5FF]">Direct Phone Gallery Download</p>
              </div>
              <button
                onClick={() => setWatermarkOn((w) => !w)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold ${
                  watermarkOn
                    ? "border-[#FFD54F]/50 bg-[#FFD54F]/15 text-[#FFD54F]"
                    : "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                Watermark: {watermarkOn ? "ON" : "OFF"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {DEMO_PHOTOS.map((p) => (
                <div
                  key={p.id}
                  className={`relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br ${p.grad} p-3 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-bold text-[#00E5FF]">
                      {p.match}% Match
                    </span>
                  </div>
                  <div className="text-center">
                    <p className="font-royal-serif text-sm font-bold text-white/90">{p.title}</p>
                    <p className="text-[10px] text-slate-300/80">{p.tag}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    {watermarkOn ? (
                      <span className="rounded-full border border-[#FFD54F]/50 bg-black/70 px-2 py-0.5 font-royal-serif text-[9px] font-bold text-[#FFD54F]">
                        Royal Studio
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-emerald-300">Clean HD</span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-[10px] font-bold text-white">
                      <Download className="h-3 w-3 text-[#FFD54F]" /> HD
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setStep("album")}
              className="glow-gold w-full rounded-2xl bg-[#FFD54F] py-3.5 text-sm font-black text-[#05070E]"
            >
              Next: Try Family Album Selection →
            </button>
          </div>
        )}

        {/* STEP 3: FAMILY UNLIMITED ALBUM SELECTION */}
        {!scanning && step === "album" && (
          <div className="space-y-4">
            <div className="glass-card flex items-center justify-between rounded-2xl border border-[#FFD54F]/30 p-4">
              <div>
                <p className="text-xs font-bold text-[#FFD54F]">FAMILY PIN UNLOCKED</p>
                <p className="text-xs text-slate-300">Tap ❤️ to select photos for album</p>
              </div>
              <span className="rounded-full bg-rose-500/20 px-3 py-1 text-xs font-black text-rose-300">
                ❤️ {likedIds.length} / Unlimited
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {DEMO_PHOTOS.map((p) => {
                const liked = likedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => toggleLike(p.id)}
                    className={`relative aspect-[4/5] overflow-hidden rounded-2xl border-2 bg-gradient-to-br ${p.grad} p-3 text-left transition ${
                      liked ? "border-rose-500 scale-[0.98]" : "border-white/15"
                    }`}
                  >
                    <span
                      className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full ${
                        liked ? "bg-rose-500 text-white" : "bg-black/60 text-slate-300"
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${liked ? "fill-white" : ""}`} />
                    </span>
                    <div className="flex h-full flex-col justify-end">
                      <p className="font-royal-serif text-sm font-bold text-white">{p.title}</p>
                      <p className="text-[10px] text-slate-300">
                        {liked ? "Selected for Album Print ✓" : "Tap to select"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setStep("leads")}
              className="glow-cyan w-full rounded-2xl bg-[#00E5FF] py-3.5 text-sm font-black text-[#05070E]"
            >
              Next: See Studio WhatsApp Leads →
            </button>
          </div>
        )}

        {/* STEP 4: STUDIO WHATSAPP LEADS */}
        {!scanning && step === "leads" && (
          <div className="space-y-4">
            <div className="glass-card rounded-3xl border border-emerald-500/30 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-white">Auto-Captured Guest Leads</h2>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  LIVE SYNC
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                {[
                  { name: "Priya Sharma", photos: 28, booking: true },
                  { name: "Amit Verma", photos: 19, booking: false },
                  { name: "Neha Gupta", photos: 34, booking: true },
                ].map((l) => (
                  <div
                    key={l.name}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/80 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{l.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {l.photos} HD Photos {l.booking ? "• ★ Booking Enquiry" : ""}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-[11px] font-black text-[#05070E]">
                      <Check className="h-3 w-3" /> WhatsApp
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="glow-gold flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD54F] to-amber-400 py-4 text-sm font-black text-[#05070E]"
            >
              <MessageCircle className="h-4 w-4" />
              Activate Free Trial on WhatsApp (+91 97977 11207)
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
