import React, { useEffect, useState, useRef } from "react";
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
  Edit3,
  X,
  CheckCircle2,
  Image as ImageIcon,
  KeyRound,
  Lock,
  PauseCircle,
  MessageCircle,
  Upload,
  Loader2,
} from "lucide-react";
import {
  getAdminConfig,
  getStudioById,
  saveStudio,
  getWeddings,
  createWedding,
  updateWedding,
  deleteWedding,
  getAllPhotosCount,
  getLeads,
} from "../lib/db";
import { uploadImageToCloudinary } from "../lib/cloudConfig";
import { compressToHD } from "../lib/imageTools";
import Luxury3DBackground from "../components/Luxury3DBackground";
import ShadiSnapLoader from "../components/ShadiSnapLoader";
import GuidedTour from "../components/GuidedTour";
import ConfirmModal from "../components/ConfirmModal";
import {
  verifyPinConstantTime,
  getRemainingLockSeconds,
  recordFailedAttempt,
  clearLockAttempts,
  createTimedSession,
  isTimedSessionValid,
  clearTimedSession,
} from "../lib/security";

export default function StudioHome() {
  const { studioId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const logoInputRef = useRef(null);

  const [adminCfg, setAdminCfg] = useState(null);
  const [studio, setStudio] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [weddings, setWeddings] = useState([]);
  const [photoCount, setPhotoCount] = useState(0);
  const [leads, setLeads] = useState([]);
  const [showWeddingModal, setShowWeddingModal] = useState(false);
  const [showProUpgradeModal, setShowProUpgradeModal] = useState(false);
  const [editingWeddingId, setEditingWeddingId] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const [weddingForm, setWeddingForm] = useState({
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
      setLoading(false);
      return;
    }
    setNotFound(false);
    setStudio(st);
    setStudioForm(st);

    const isAdminBypass =
      searchParams.get("admin") === "1" && isTimedSessionValid("super_admin");
    const isSessionUnlocked = isTimedSessionValid(`studio_${st.id}`);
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
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, [studioId]);

  function handleUnlock(e) {
    e.preventDefault();
    const scope = `studio_${studio?.id || "main"}`;
    const lockSec = getRemainingLockSeconds(scope);
    if (lockSec > 0) {
      setPinError(`Locked for ${Math.ceil(lockSec / 60)} min after 5 failed attempts.`);
      return;
    }
    if (verifyPinConstantTime(pinInput, studio?.passcode || "1234")) {
      clearLockAttempts(scope);
      createTimedSession(scope);
      setUnlocked(true);
      setPinError("");
    } else {
      const res = recordFailedAttempt(scope);
      setPinError(
        res.locked
          ? "Security Lock: 5 wrong attempts. Try again in 5 min."
          : `Invalid Passcode (${res.remainingAttempts} tries left)`
      );
    }
  }

  function handleLock() {
    if (studio) clearTimedSession(`studio_${studio.id}`);
    setUnlocked(false);
    setPinInput("");
  }

  const isProStudio = /pro|unlimited|paid|enterprise/i.test(studio?.plan || "");
  const isSuperAdminSession = isTimedSessionValid("super_admin");
  const isTrialIdentityLocked = Boolean(editingWeddingId) && !isProStudio && !isSuperAdminSession;

  function openNewWeddingModal() {
    if (!isProStudio && weddings.length >= 1) {
      setShowProUpgradeModal(true);
      return;
    }
    setEditingWeddingId(null);
    setWeddingForm({
      title: "",
      date: new Date().toISOString().slice(0, 10),
      city: studio?.city?.split(",")[0] || "Hisar",
      familyPin: String(Math.floor(1000 + Math.random() * 9000)),
      albumLimit: "",
      watermarkEnabled: true,
    });
    setShowWeddingModal(true);
  }

  function openEditWeddingModal(e, w) {
    e.stopPropagation();
    setEditingWeddingId(w.id);
    setWeddingForm({
      title: w.title || "",
      date: w.date || new Date().toISOString().slice(0, 10),
      city: w.city || "",
      familyPin: w.familyPin || "4582",
      albumLimit: w.albumLimit > 0 ? String(w.albumLimit) : "",
      watermarkEnabled: w.watermarkEnabled !== false,
    });
    setShowWeddingModal(true);
  }

  async function handleSaveWedding(e) {
    e.preventDefault();
    if (!weddingForm.title.trim() || !studio) return;
    if (editingWeddingId) {
      const existing = weddings.find((w) => w.id === editingWeddingId);
      const lockIdentity = !isProStudio && !isSuperAdminSession;
      await updateWedding(editingWeddingId, {
        title: lockIdentity && existing ? existing.title : weddingForm.title.trim(),
        date: lockIdentity && existing ? existing.date : weddingForm.date,
        city: lockIdentity && existing ? existing.city : weddingForm.city.trim(),
        familyPin: weddingForm.familyPin.trim(),
        albumLimit: Number(weddingForm.albumLimit) || 0,
        watermarkEnabled: weddingForm.watermarkEnabled,
      });
      setShowWeddingModal(false);
      refresh();
    } else {
      const created = await createWedding(weddingForm, studio.id);
      setShowWeddingModal(false);
      navigate(`/s/${studio.id}/wedding/${created.id}`);
    }
  }

  async function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    try {
      const { dataUrl } = await compressToHD(file, 450, 0.92);
      const uploadedUrl = await uploadImageToCloudinary(
        dataUrl,
        `studio_logo_${Date.now()}.jpg`,
        studio,
        "studio-logos"
      );
      setStudioForm((prev) => ({ ...prev, logoUrl: uploadedUrl }));
    } catch (err) {
      console.error("Logo upload failed", err);
    } finally {
      setLogoUploading(false);
      e.target.value = "";
    }
  }

  async function handleSaveStudio(e) {
    e.preventDefault();
    await saveStudio(studioForm);
    setStudio(studioForm);
    setShowSettings(false);
  }

  function handleDeleteWedding(e, id, title) {
    e.stopPropagation();
    if (!isProStudio && !isSuperAdminSession) {
      setShowProUpgradeModal(true);
      return;
    }
    setConfirmDialog({
      title: "Delete Wedding?",
      message: `"${title}" aur iski saari uploaded photos permanently delete ho jayengi.`,
      confirmLabel: "Yes, Delete",
      variant: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        await deleteWedding(id);
        refresh();
      },
    });
  }

  if (loading) {
    return <ShadiSnapLoader fullScreen label="ShadiSnap AI" sublabel="Opening Studio..." />;
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <h2 className="text-xl font-bold text-white">Studio Not Found</h2>
      </div>
    );
  }

  if (!studio) return <ShadiSnapLoader fullScreen label="ShadiSnap AI" sublabel="Opening Studio..." />;

  if (studio.active === false) {
    const waSupport = (adminCfg?.supportWhatsapp || "919797711207").replace(/\D/g, "");
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="glass-card w-full max-w-md rounded-3xl border border-rose-500/40 p-7 text-center">
          <PauseCircle className="mx-auto h-12 w-12 text-rose-400" />
          <h2 className="mt-4 text-xl font-extrabold text-white">{studio.name} — Plan Paused</h2>
          <a
            href={`https://wa.me/${waSupport}?text=${encodeURIComponent(
              `Hello! Mujhe ${studio.name} ka ShadiSnap AI account renew karwana hai.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-extrabold text-[#070B14]"
          >
            <MessageCircle className="h-4 w-4" /> Renew on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
        <Luxury3DBackground />
        <div className="glass-card animate-fade-up relative z-10 w-full max-w-sm rounded-3xl border border-[#FFD54F]/35 p-7 text-center">
          {studio.logoUrl ? (
            <img
              src={studio.logoUrl}
              alt={studio.name}
              className="mx-auto h-16 w-16 rounded-2xl border-2 border-[#FFD54F]/60 bg-slate-900 object-cover shadow-lg shadow-amber-500/20"
            />
          ) : (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD54F] to-amber-600 text-lg font-extrabold text-[#070B14]">
              {studio.initials || "ST"}
            </div>
          )}
          <h1 className="font-royal-serif mt-4 text-2xl font-extrabold text-white">{studio.name}</h1>
          <p className="mt-1 text-xs text-slate-400">{studio.city}</p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="Studio Passcode"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-center font-mono text-lg tracking-widest text-[#FFD54F] outline-none focus:border-[#FFD54F]"
            />
            {pinError && <p className="text-xs font-semibold text-rose-400">{pinError}</p>}
            <button
              type="submit"
              className="glow-gold flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD54F] py-3 text-sm font-extrabold text-[#070B14] transition hover:bg-amber-300"
            >
              <KeyRound className="h-4 w-4" />
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const bookingCount = leads.filter((l) => l.enquiredBooking).length;

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 border-b border-amber-500/15 bg-[#050811]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            {studio.logoUrl ? (
              <img
                src={studio.logoUrl}
                alt={studio.name}
                className="h-12 w-12 rounded-xl border border-[#FFD54F]/50 bg-slate-900 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFD54F] to-amber-500 font-extrabold text-[#070B14]">
                <Camera className="h-6 w-6" />
              </div>
            )}
            <div>
              <h1 className="font-royal-serif text-lg font-extrabold text-white sm:text-xl">
                {studio.name}
              </h1>
              <p className="text-xs text-slate-400">
                {studio.city} • {studio.plan || "Active"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              data-tour="studio-settings" onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2.5 text-xs font-bold text-slate-200 transition hover:border-[#FFD54F]/50"
            >
              <Settings className="h-4 w-4 text-[#FFD54F]" />
              <span className="hidden sm:inline">Studio Logo & Profile</span>
            </button>
            <button
              onClick={handleLock}
              title="Lock Studio"
              className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-2.5 text-slate-400 hover:text-rose-400"
            >
              <Lock className="h-4 w-4" />
            </button>
            <button
              data-tour="studio-new-wedding" onClick={openNewWeddingModal}
              className="glow-gold flex items-center gap-1.5 rounded-xl bg-[#FFD54F] px-4 py-2.5 text-xs font-extrabold text-[#070B14] transition hover:bg-amber-300 sm:text-sm"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              <span>New Wedding</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 animate-fade-up">
        {!isProStudio && weddings.length >= 1 && (
          <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FBBF24]/45 px-5 py-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#FBBF24]">
                1 Free Wedding Trial Used · All Pro Features Active
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                Upgrade to Pro Unlimited (₹4,999/yr) to create unlimited weddings for your studio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowProUpgradeModal(true)}
              className="btn-royal rounded-full px-5 py-2 text-xs"
            >
              Upgrade to Pro
            </button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard icon={<Calendar className="h-5 w-5 text-[#00E5FF]" />} label="Weddings" value={weddings.length} />
          <KpiCard icon={<ImageIcon className="h-5 w-5 text-blue-400" />} label="Photos Indexed" value={photoCount} />
          <KpiCard icon={<Users className="h-5 w-5 text-emerald-400" />} label="Guest Leads" value={leads.length} />
          <KpiCard icon={<Sparkles className="h-5 w-5 text-[#FFD54F]" />} label="Booking Leads" value={bookingCount} />
        </div>

        <div className="mt-10 flex items-center justify-between">
          <h2 className="font-royal-serif text-2xl font-bold text-white">Wedding Events</h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {weddings.map((w) => (
            <div
              key={w.id}
              onClick={() => navigate(`/s/${studio.id}/wedding/${w.id}`)}
              className="glass-card group cursor-pointer rounded-2xl p-5 transition hover:-translate-y-1.5 hover:border-[#FFD54F]/50"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD54F]/30 bg-[#FFD54F]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#FFD54F]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FFD54F]" /> LIVE
                  </span>
                  <h3 className="font-royal-script mt-3 text-3xl text-white group-hover:text-[#FFD54F]">
                    {w.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {w.date} • {w.city} • PIN:{" "}
                    <span className="font-mono font-bold text-[#FFD54F]">{w.familyPin}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => openEditWeddingModal(e, w)}
                    title="Edit Wedding"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-[#00E5FF]/10 hover:text-[#00E5FF]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteWedding(e, w.id, w.title)}
                    title="Delete Wedding"
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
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
                  Guest View
                </button>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#00E5FF]">
                  Control Center
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          ))}

          <button
            onClick={openNewWeddingModal}
            className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/30 p-6 text-slate-400 transition hover:border-[#FFD54F]/50 hover:bg-slate-900/60 hover:text-[#FFD54F]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800">
              <Plus className="h-6 w-6" />
            </div>
            <span className="mt-3 text-sm font-bold">+ Create New Wedding</span>
          </button>
        </div>
      </main>

      <GuidedTour
        tourKey="studio_home_v6"
        title="Studio Dashboard Guide"
        steps={[
          {
            selector: '[data-tour="studio-settings"]',
            title: "Step 1: Apna Studio Logo & Instagram Set Karein",
            desc: "Yahan click karke apna Studio Logo, WhatsApp, Instagram handle aur Google Review link save karein — yahi QR standee aur guest page par dikhega.",
          },
          {
            selector: '[data-tour="studio-new-wedding"]',
            title: "Step 2: Nayi Shaadi Create Karein",
            desc: "Yahan click karke Dulha-Dulhan ka naam, date aur Family PIN daalein. QR Standee aur Guest Link turant ready ho jayega!",
          },
        ]}
      />

      {/* Add / Edit Wedding Modal */}
      {showWeddingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editingWeddingId ? "Edit Wedding Details" : "+ Create New Wedding"}
              </h3>
              <button
                onClick={() => setShowWeddingModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveWedding} className="mt-5 space-y-4">
              {isTrialIdentityLocked && (
                <div className="flex items-start gap-2 rounded-2xl border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-3.5 py-2.5 text-[11px] font-semibold text-[#FDE68A]">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
                  <span>
                    Free Trial me Couple Name, Date & City 1 bar set hone ke baad lock rehte hain. Unlimited weddings ke liye Pro activate karein.
                  </span>
                </div>
              )}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>Couple Name *</span>
                  {isTrialIdentityLocked && <span className="text-[10px] text-[#FBBF24]">Locked (Free Trial)</span>}
                </label>
                <input
                  required
                  disabled={isTrialIdentityLocked}
                  placeholder="e.g., Rahul weds Anjali"
                  value={weddingForm.title}
                  onChange={(e) => setWeddingForm({ ...weddingForm, title: e.target.value })}
                  className={`mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF] ${
                    isTrialIdentityLocked ? "cursor-not-allowed opacity-55" : ""
                  }`}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">Event Date</label>
                  <input
                    type="date"
                    disabled={isTrialIdentityLocked}
                    value={weddingForm.date}
                    onChange={(e) => setWeddingForm({ ...weddingForm, date: e.target.value })}
                    className={`mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF] ${
                      isTrialIdentityLocked ? "cursor-not-allowed opacity-55" : ""
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">City</label>
                  <input
                    disabled={isTrialIdentityLocked}
                    value={weddingForm.city}
                    onChange={(e) => setWeddingForm({ ...weddingForm, city: e.target.value })}
                    className={`mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF] ${
                      isTrialIdentityLocked ? "cursor-not-allowed opacity-55" : ""
                    }`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">Family PIN</label>
                  <input
                    maxLength={6}
                    value={weddingForm.familyPin}
                    onChange={(e) => setWeddingForm({ ...weddingForm, familyPin: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-[#FFD54F] outline-none focus:border-[#FFD54F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Album Limit (Optional)</label>
                  <input
                    type="number"
                    placeholder="Unlimited"
                    value={weddingForm.albumLimit}
                    onChange={(e) => setWeddingForm({ ...weddingForm, albumLimit: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-white">Corner Studio Watermark</p>
                  <p className="text-xs text-slate-400">Can be toggled OFF anytime</p>
                </div>
                <input
                  type="checkbox"
                  checked={weddingForm.watermarkEnabled}
                  onChange={(e) =>
                    setWeddingForm({ ...weddingForm, watermarkEnabled: e.target.checked })
                  }
                  className="h-5 w-5 accent-[#FFD54F]"
                />
              </label>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#FFD54F] py-3 text-sm font-extrabold text-[#070B14] transition hover:bg-amber-300"
              >
                {editingWeddingId ? "Save Wedding Changes" : "Create Wedding"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showProUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card relative w-full max-w-md rounded-3xl border border-[#FBBF24]/50 p-6 text-center shadow-2xl sm:p-7">
            <button
              type="button"
              onClick={() => setShowProUpgradeModal(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24]/15 px-3.5 py-1 text-xs font-bold text-[#FBBF24]">
              <Sparkles className="h-3.5 w-3.5" />
              Free Trial Limit Reached (1/1 Wedding)
            </div>
            <h3 className="mt-4 text-2xl font-extrabold text-white">
              Upgrade to Pro Unlimited
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Your first full wedding was 100% free with all Pro features! To create your next
              wedding and unlock unlimited shoots all year, activate Pro Unlimited.
            </p>
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#050816]/80 p-4 text-left text-xs text-slate-200 space-y-2">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-bold text-[#FBBF24]">Pro Unlimited Studio</span>
                <span className="text-lg font-extrabold text-white">₹4,999 / yr</span>
              </div>
              <p>✓ Unlimited weddings & unlimited guests</p>
              <p>✓ 99.8% Cloud Selfie Face Match + Follow/Review Gate</p>
              <p>✓ 1-Click Windows RAW .BAT Sorter + Your Studio Branding</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const msg = encodeURIComponent(
                  `Hi ShadiSnap team! I completed my 1 Free Wedding trial and want to upgrade to Pro Unlimited (₹4,999/yr).\nStudio: ${studio?.name || ""}\nStudio ID: ${studio?.id || ""}`
                );
                window.open(`https://wa.me/919797711207?text=${msg}`, "_blank", "noopener,noreferrer");
              }}
              className="btn-royal mt-6 w-full rounded-full py-3.5 text-sm"
            >
              Upgrade Now on WhatsApp
            </button>
          </div>
        </div>
      )}

            {/* Studio Branding & Logo Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card my-auto w-full max-w-md rounded-3xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Studio Profile & Logo</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveStudio} className="mt-5 space-y-4">
              <div className="flex items-center gap-4 rounded-2xl border border-[#FFD54F]/30 bg-slate-900/80 p-3.5">
                {studioForm.logoUrl ? (
                  <img
                    src={studioForm.logoUrl}
                    alt="Studio Logo"
                    className="h-16 w-16 shrink-0 rounded-full border-2 border-[#FFD54F] object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-600 bg-slate-950 text-xs font-bold text-slate-500">
                    LOGO
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-xs font-bold text-white">Studio Logo</p>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={logoUploading}
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD54F] px-3 py-1.5 text-[11px] font-extrabold text-[#070B14] hover:bg-amber-300"
                    >
                      {logoUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {logoUploading ? "Uploading..." : studioForm.logoUrl ? "Change Logo" : "Upload Logo"}
                    </button>
                    {studioForm.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setStudioForm({ ...studioForm, logoUrl: "" })}
                        className="text-[11px] font-semibold text-rose-400 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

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
                <label className="text-xs font-semibold text-slate-300">WhatsApp (with 91)</label>
                <input
                  value={studioForm.whatsapp || ""}
                  onChange={(e) => setStudioForm({ ...studioForm, whatsapp: e.target.value })}
                  placeholder="919797711207"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Instagram</label>
                <input
                  value={studioForm.instagram || ""}
                  onChange={(e) => setStudioForm({ ...studioForm, instagram: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Google Review Link (for non-Instagram guests)</label>
                <input
                  value={studioForm.googleReviewUrl || ""}
                  onChange={(e) => setStudioForm({ ...studioForm, googleReviewUrl: e.target.value })}
                  placeholder="https://g.page/r/your-studio/review"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3.5 py-2.5">
                <span className="text-xs font-semibold text-slate-200">
                  Require Instagram Follow or Google Review before Selfie Search
                </span>
                <input
                  type="checkbox"
                  checked={studioForm.requireSocialGate !== false}
                  onChange={(e) =>
                    setStudioForm({ ...studioForm, requireSocialGate: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#00E5FF]"
                />
              </label>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-3 text-sm font-bold text-[#070B14] transition hover:bg-cyan-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                Save Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ icon, label, value }) {
  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400">{label}</span>
        <div className="rounded-lg bg-slate-800/80 p-2">{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">{value}</p>
    </div>
  );
}
