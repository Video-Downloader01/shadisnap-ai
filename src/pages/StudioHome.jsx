import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Camera,
  Plus,
  QrCode,
  Users,
  Sparkles,
  Calendar,
  Settings,
  ArrowRight,
  Trash2,
  X,
  CheckCircle2,
  Image as ImageIcon,
  KeyRound,
  Lock,
  PauseCircle,
  MessageCircle,
} from "lucide-react";
import {
  getAdminConfig,
  getStudioById,
  saveStudio,
  getWeddings,
  createWedding,
  deleteWedding,
  getAllPhotosCount,
  getLeads,
} from "../lib/db";

export default function StudioHome() {
  const { studioId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [adminCfg, setAdminCfg] = useState(null);
  const [studio, setStudio] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [weddings, setWeddings] = useState([]);
  const [photoCount, setPhotoCount] = useState(0);
  const [leads, setLeads] = useState([]);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [newForm, setNewForm] = useState({
    title: "",
    date: new Date().toISOString().slice(0, 10),
    city: "Hisar",
    familyPin: "4582",
    albumLimit: "",
    watermarkEnabled: true,
  });

  const [studioForm, setStudioForm] = useState({});

  async function refresh() {
    const [cfg, st] = await Promise.all([getAdminConfig(), getStudioById(studioId)]);
    setAdminCfg(cfg);
    if (!st) {
      setNotFound(true);
      return;
    }
    setNotFound(false);
    setStudio(st);
    setStudioForm(st);

    const isAdminBypass =
      searchParams.get("admin") === "1" && sessionStorage.getItem("shadisnap_super_admin") === "1";
    const isSessionUnlocked = sessionStorage.getItem(`shadisnap_studio_${st.id}`) === "1";
    if (isAdminBypass || isSessionUnlocked) {
      setUnlocked(true);
    }

    const [wList, pCount, allLeads] = await Promise.all([
      getWeddings(st.id),
      getAllPhotosCount(st.id),
      getLeads(null, st.id),
    ]);
    setWeddings(wList);
    setPhotoCount(pCount);
    setLeads(allLeads);
    setNewForm((prev) => ({ ...prev, city: st.city?.split(",")[0] || "Hisar" }));
  }

  useEffect(() => {
    refresh();
  }, [studioId]);

  function handleUnlock(e) {
    e.preventDefault();
    if (pinInput.trim() === (studio?.passcode || "1234")) {
      sessionStorage.setItem(`shadisnap_studio_${studio.id}`, "1");
      setUnlocked(true);
      setPinError("");
    } else {
      setPinError("Galat Studio Passcode! Sahi 4-digit PIN daalein.");
    }
  }

  function handleLock() {
    if (studio) sessionStorage.removeItem(`shadisnap_studio_${studio.id}`);
    setUnlocked(false);
    setPinInput("");
  }

  async function handleCreateWedding(e) {
    e.preventDefault();
    if (!newForm.title.trim() || !studio) return;
    const created = await createWedding(newForm, studio.id);
    setShowNewModal(false);
    setNewForm({
      title: "",
      date: new Date().toISOString().slice(0, 10),
      city: studio?.city?.split(",")[0] || "Hisar",
      familyPin: String(Math.floor(1000 + Math.random() * 9000)),
      albumLimit: "",
      watermarkEnabled: true,
    });
    navigate(`/s/${studio.id}/wedding/${created.id}`);
  }

  async function handleSaveStudio(e) {
    e.preventDefault();
    await saveStudio(studioForm);
    setStudio(studioForm);
    setShowSettings(false);
  }

  async function handleDeleteWedding(e, id, title) {
    e.stopPropagation();
    if (!window.confirm(`"${title}" aur iski saari photos delete karni hain?`)) return;
    await deleteWedding(id);
    refresh();
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <h2 className="text-xl font-bold text-white">Studio Link Not Found</h2>
        <p className="mt-2 text-sm text-slate-400">
          Ye studio link galat hai ya delete kar diya gaya hai.
        </p>
      </div>
    );
  }

  if (!studio) return null;

  if (studio.active === false) {
    const waSupport = (adminCfg?.supportWhatsapp || "919876543210").replace(/\D/g, "");
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="glass-card w-full max-w-md rounded-3xl border border-rose-500/40 p-7 text-center">
          <PauseCircle className="mx-auto h-12 w-12 text-rose-400" />
          <h2 className="mt-4 text-xl font-extrabold text-white">{studio.name} — Plan Paused</h2>
          <p className="mt-2 text-xs text-slate-400">
            Aapka ShadiSnap AI subscription temporarily pause kiya gaya hai. Renew karne ke liye{" "}
            {adminCfg?.brandName || "NexaFlow Studio"} se contact karein.
          </p>
          <a
            href={`https://wa.me/${waSupport}?text=${encodeURIComponent(
              `Hello! Mujhe ${studio.name} ka ShadiSnap AI account renew karwana hai.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-extrabold text-[#070B14]"
          >
            <MessageCircle className="h-4 w-4" /> Contact Support on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="glass-card w-full max-w-sm rounded-3xl border border-slate-700/80 p-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-600 text-lg font-extrabold text-[#070B14]">
            {studio.initials || "ST"}
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-white">{studio.name}</h1>
          <p className="mt-1 text-xs text-slate-400">
            {studio.city} • Powered by ShadiSnap AI
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter Studio Passcode"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-center font-mono text-lg tracking-widest text-[#FFD54F] outline-none focus:border-[#00E5FF]"
            />
            {pinError && <p className="text-xs font-semibold text-rose-400">{pinError}</p>}
            <button
              type="submit"
              className="glow-gold flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD54F] py-3 text-sm font-extrabold text-[#070B14] transition hover:bg-amber-300"
            >
              <KeyRound className="h-4 w-4" />
              Open Studio Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const bookingCount = leads.filter((l) => l.enquiredBooking).length;

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#00E5FF] to-blue-600 font-extrabold text-[#070B14] shadow-lg shadow-cyan-500/20">
              <Camera className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  {studio.name}
                </h1>
                <span className="hidden rounded-full border border-[#FFD54F]/30 bg-[#FFD54F]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFD54F] sm:inline-block">
                  ShadiSnap AI
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {studio.city} • {studio.plan || "Active Plan"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">Studio Profile</span>
            </button>
            <button
              onClick={handleLock}
              title="Lock Studio"
              className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-2.5 text-slate-400 hover:text-rose-400"
            >
              <Lock className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowNewModal(true)}
              className="glow-gold flex items-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-2.5 text-sm font-bold text-[#070B14] transition hover:bg-amber-300"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              <span>New Wedding</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard
            icon={<Calendar className="h-5 w-5 text-[#00E5FF]" />}
            label="Active Weddings"
            value={weddings.length}
            sub="Dedicated QR & Control Pages"
          />
          <KpiCard
            icon={<ImageIcon className="h-5 w-5 text-blue-400" />}
            label="Photos Indexed"
            value={photoCount}
            sub="Browser WebGL AI Ready"
          />
          <KpiCard
            icon={<Users className="h-5 w-5 text-emerald-400" />}
            label="Guest Leads"
            value={leads.length}
            sub="Selfie Scans Captured"
          />
          <KpiCard
            icon={<Sparkles className="h-5 w-5 text-[#FFD54F]" />}
            label="Booking Enquiries"
            value={bookingCount}
            sub="Direct Studio WhatsApp"
          />
        </div>

        <div className="mt-10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Your Wedding Events</h2>
            <p className="mt-0.5 text-sm text-slate-400">
              Kisi bhi wedding par click karke uska QR Standee, AI Upload, Album Selection aur Leads manage karein.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {weddings.map((w) => (
            <div
              key={w.id}
              onClick={() => navigate(`/s/${studio.id}/wedding/${w.id}`)}
              className="glass-card group cursor-pointer rounded-2xl p-5 transition hover:-translate-y-1 hover:border-[#00E5FF]/50"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#00E5FF]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00E5FF]" />
                    LIVE EVENT
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-white group-hover:text-[#00E5FF]">
                    {w.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {w.date} • {w.city} • Family PIN:{" "}
                    <span className="font-mono font-semibold text-[#FFD54F]">{w.familyPin}</span>
                  </p>
                </div>
                <button
                  onClick={(e) => handleDeleteWedding(e, w.id, w.title)}
                  title="Delete Wedding"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(`/e/${w.id}`, "_blank");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 transition hover:text-[#FFD54F]"
                >
                  <QrCode className="h-4 w-4 text-[#FFD54F]" />
                  Guest Page Preview
                </button>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#00E5FF]">
                  Open Control Center
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          ))}

          <button
            onClick={() => setShowNewModal(true)}
            className="flex min-h-[195px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/30 p-6 text-slate-400 transition hover:border-[#FFD54F]/50 hover:bg-slate-900/60 hover:text-[#FFD54F]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800">
              <Plus className="h-6 w-6" />
            </div>
            <span className="mt-3 text-sm font-bold">+ Create New Wedding</span>
            <span className="mt-1 text-xs text-slate-500">
              Auto QR Standee + AI Gallery + Album Selection
            </span>
          </button>
        </div>
      </main>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-3xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">+ Create New Wedding</h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateWedding} className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300">Wedding Title *</label>
                <input
                  required
                  placeholder="e.g., Rahul weds Anjali"
                  value={newForm.title}
                  onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">Event Date</label>
                  <input
                    type="date"
                    value={newForm.date}
                    onChange={(e) => setNewForm({ ...newForm, date: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">City</label>
                  <input
                    value={newForm.city}
                    onChange={(e) => setNewForm({ ...newForm, city: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">
                    Family Master PIN (4-Digit)
                  </label>
                  <input
                    maxLength={6}
                    value={newForm.familyPin}
                    onChange={(e) => setNewForm({ ...newForm, familyPin: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-[#FFD54F] outline-none focus:border-[#FFD54F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Album Limit (Optional — Blank = Unlimited)</label>
                  <input
                    type="number"
                    placeholder="Unlimited"
                    value={newForm.albumLimit}
                    onChange={(e) => setNewForm({ ...newForm, albumLimit: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-white">Auto Studio Watermark</p>
                  <p className="text-xs text-slate-400">Payment se pehle previews protected rahenge</p>
                </div>
                <input
                  type="checkbox"
                  checked={newForm.watermarkEnabled}
                  onChange={(e) => setNewForm({ ...newForm, watermarkEnabled: e.target.checked })}
                  className="h-5 w-5 accent-[#FFD54F]"
                />
              </label>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#FFD54F] py-3 text-sm font-bold text-[#070B14] transition hover:bg-amber-300"
              >
                Create Wedding & Generate QR
              </button>
            </form>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-3xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Studio Branding Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveStudio} className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300">Studio Name</label>
                <input
                  required
                  value={studioForm.name || ""}
                  onChange={(e) => setStudioForm({ ...studioForm, name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">City</label>
                  <input
                    value={studioForm.city || ""}
                    onChange={(e) => setStudioForm({ ...studioForm, city: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Logo Initials</label>
                  <input
                    maxLength={3}
                    value={studioForm.initials || ""}
                    onChange={(e) =>
                      setStudioForm({ ...studioForm, initials: e.target.value.toUpperCase() })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-bold text-[#00E5FF] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">
                  Booking WhatsApp Number (with 91)
                </label>
                <input
                  value={studioForm.whatsapp || ""}
                  onChange={(e) => setStudioForm({ ...studioForm, whatsapp: e.target.value })}
                  placeholder="919876543210"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Instagram Handle</label>
                <input
                  value={studioForm.instagram || ""}
                  onChange={(e) => setStudioForm({ ...studioForm, instagram: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-3 text-sm font-bold text-[#070B14] transition hover:bg-cyan-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                Save Studio Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ icon, label, value, sub }) {
  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400">{label}</span>
        <div className="rounded-lg bg-slate-800/80 p-2">{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{sub}</p>
    </div>
  );
}