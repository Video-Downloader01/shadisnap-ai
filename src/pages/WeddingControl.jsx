import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  QrCode,
  Upload,
  Heart,
  Sparkles,
  Trash2,
  Users,
  Copy,
  Download,
  Printer,
  Check,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  MessageCircle,
  Sun,
  Shield,
  Phone,
  Palette,
  ImageDown,
} from "lucide-react";
import {
  getStudioById,
  getWeddings,
  updateWedding,
  getPhotosByWedding,
  savePhoto,
  updatePhoto,
  hardDeletePhoto,
  clearWeddingPhotosOnly,
  recomputeAllGuestMatches,
  getLeads,
} from "../lib/db";
import { loadFaceModels, extractFaceDescriptors } from "../lib/faceEngine";
import { uploadImageToCloudinary } from "../lib/cloudConfig";
import {
  compressToHD,
  autoEnhancePhoto,
  buildLightroomFilterString,
  downloadWindowsSortBat,
  generateBrandedQR,
  downloadLuxuryStandeePNG,
} from "../lib/imageTools";
import ShadiSnapLoader from "../components/ShadiSnapLoader";

const STANDEE_THEMES = [
  {
    id: "maharaja-maroon",
    label: "Maharaja Maroon",
    cardBg: "bg-gradient-to-b from-[#2A0815] via-[#5B0E24] to-[#1B0510]",
    border: "border-[#FFD54F]",
    studioText: "text-white",
    cityPill: "bg-[#FFD54F] text-[#2A0815]",
    phoneText: "text-[#FFD54F]",
    qrRing: "border-rose-500",
    ribbon: "bg-[#FFF8EB] border-[#F59E0B] text-[#881337]",
    subRibbon: "bg-[#7F1D1D] border-[#FFD54F]/70 text-[#FFF8EB]",
    ctaText: "text-[#FFD54F]",
    footerText: "text-amber-100/70",
  },
  {
    id: "royal-gold",
    label: "Royal Midnight Gold",
    cardBg: "bg-gradient-to-b from-[#050A16] via-[#0E1A35] to-[#070B14]",
    border: "border-[#FFD54F]/80",
    studioText: "text-white",
    cityPill: "bg-[#00E5FF] text-[#050A16]",
    phoneText: "text-[#FFD54F]",
    qrRing: "border-[#FFD54F]",
    ribbon: "bg-slate-900/95 border-[#FFD54F] text-[#FFD54F]",
    subRibbon: "bg-slate-800/90 border-[#00E5FF]/50 text-slate-100",
    ctaText: "text-[#00E5FF]",
    footerText: "text-slate-400",
  },
  {
    id: "ivory-floral",
    label: "Ivory Pearl Floral",
    cardBg: "bg-gradient-to-b from-[#FFFDF7] via-[#FBF3E4] to-[#F5E6CC]",
    border: "border-amber-600",
    studioText: "text-[#450A0A]",
    cityPill: "bg-[#9F1239] text-[#FFFDF7]",
    phoneText: "text-amber-800",
    qrRing: "border-amber-600",
    ribbon: "bg-white border-amber-600 text-[#881337]",
    subRibbon: "bg-[#450A0A] border-amber-500 text-amber-200",
    ctaText: "text-[#881337]",
    footerText: "text-[#450A0A]/65",
  },
];

export default function WeddingControl() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [studio, setStudio] = useState(null);
  const [wedding, setWedding] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [leads, setLeads] = useState([]);
  const [tab, setTab] = useState("qr");
  const [qrUrl, setQrUrl] = useState("");
  const [standeeTheme, setStandeeTheme] = useState("maharaja-maroon");
  const [standeeSubtitle, setStandeeSubtitle] = useState("");
  const [exportingPoster, setExportingPoster] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState("");
  const [uploadState, setUploadState] = useState({
    running: false,
    done: 0,
    total: 0,
    status: "",
  });

  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);

  const guestLink = `${window.location.origin}/e/${id}`;
  const familyLink = `${window.location.origin}/e/${id}?mode=family`;

  async function refresh() {
    const [wList, pList, lList] = await Promise.all([
      getWeddings(),
      getPhotosByWedding(id),
      getLeads(id),
    ]);
    const found = wList.find((w) => w.id === id) || null;
    const st = await getStudioById(found?.studioId);
    setStudio(st);
    setWedding(found);
    setPhotos(pList);
    setLeads(lList);
  }

  useEffect(() => {
    refresh();
  }, [id]);

  useEffect(() => {
    generateBrandedQR(guestLink, 600, studio?.logoUrl || "", studio?.initials || "SS")
      .then(setQrUrl)
      .catch(console.error);
  }, [id, guestLink, studio?.logoUrl, studio?.initials]);

  function flashCopy(label) {
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(""), 2500);
  }

  async function toggleWatermark() {
    if (!wedding) return;
    const updated = await updateWedding(wedding.id, {
      watermarkEnabled: !wedding.watermarkEnabled,
    });
    setWedding(updated);
  }

  async function handleDownloadPoster() {
    if (!qrUrl || !wedding) return;
    setExportingPoster(true);
    try {
      await downloadLuxuryStandeePNG({
        qrUrl,
        studio,
        wedding,
        theme: standeeTheme,
        subtitle: standeeSubtitle,
      });
      flashCopy("HD Royal Standee Poster PNG Downloaded!");
    } catch (err) {
      console.error("Poster export failed", err);
      flashCopy("Poster export failed — try Print A4");
    } finally {
      setExportingPoster(false);
    }
  }

  async function handleBulkUpload(e) {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;

    setUploadState({
      running: true,
      done: 0,
      total: files.length,
      status: "Starting AI Face Engine...",
    });

    await loadFaceModels((msg) =>
      setUploadState((prev) => ({ ...prev, status: msg }))
    );

    const existingNames = new Set(photos.map((p) => (p.fileName || "").toLowerCase()));
    let skipped = 0;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (existingNames.has(file.name.toLowerCase())) {
        skipped++;
        continue;
      }
      setUploadState({
        running: true,
        done: i,
        total: files.length,
        status: `AI Scan + Cloud Upload (${i + 1}/${files.length}): ${file.name}`,
      });
      try {
        const { dataUrl, width, height } = await compressToHD(file);
        const faceDescriptors = await extractFaceDescriptors(dataUrl);
        const finalUrl = await uploadImageToCloudinary(dataUrl, file.name, studio, id);
        await savePhoto({
          id: `ph_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          weddingId: id,
          fileName: file.name,
          dataUrl: finalUrl,
          width,
          height,
          faceDescriptors,
          faceCount: faceDescriptors.length,
          albumSelected: false,
          privateOnly: false,
          deleted: false,
          editTags: [],
          editNote: "",
          createdAt: Date.now() + i,
        });
      } catch (err) {
        console.error("Upload failed for", file.name, err);
      }
    }

    setUploadState((prev) => ({ ...prev, status: "Auto-Matching all registered guest selfies..." }));
    await recomputeAllGuestMatches(id, 0.56);
    setUploadState({
      running: false,
      done: files.length,
      total: files.length,
      status:
        skipped > 0
          ? `Done! (${skipped} duplicates skipped) & All Registered Guests Matched!`
          : "All photos HD Uploaded & All Registered Guests Matched!",
    });
    e.target.value = "";
    refresh();
  }

  async function handleReplaceEdited(e) {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    let replaced = 0;
    for (const file of files) {
      const match = photos.find(
        (p) => p.fileName.toLowerCase() === file.name.toLowerCase()
      );
      if (match) {
        const { dataUrl } = await compressToHD(file, 1800, 0.92);
        const finalUrl = await uploadImageToCloudinary(dataUrl, file.name, studio, id);
        await updatePhoto(match.id, {
          dataUrl: finalUrl,
          editTags: [],
          editNote: "",
          editedFixed: true,
        });
        replaced++;
      }
    }
    e.target.value = "";
    flashCopy(`${replaced} Edited Photo(s) Replaced!`);
    refresh();
  }

  async function handleQuickAutoFix(photo, mode) {
    const fixedUrl = await autoEnhancePhoto(photo.dataUrl, mode);
    const cloudFixedUrl = await uploadImageToCloudinary(fixedUrl, photo.fileName, studio, id);
    await updatePhoto(photo.id, {
      dataUrl: cloudFixedUrl,
      editTags: [],
      editNote: "",
      editedFixed: true,
    });
    flashCopy(`AI Auto-Fix applied to ${photo.fileName}`);
    refresh();
  }

  if (!wedding) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <p className="text-lg font-bold text-white">Wedding not found</p>
        <button
          onClick={() => navigate(studio ? `/s/${studio.id}` : "/studio")}
          className="mt-4 rounded-xl bg-[#00E5FF] px-5 py-2.5 text-sm font-bold text-[#070B14]"
        >
          Back to Studio
        </button>
      </div>
    );
  }

  const activePhotos = photos.filter((p) => !p.deleted);
  const selectedPhotos = photos.filter((p) => !p.deleted && p.albumSelected);
  const editPhotos = photos.filter(
    (p) => !p.deleted && ((p.editTags && p.editTags.length > 0) || p.editNote)
  );
  const deletedPhotos = photos.filter((p) => p.deleted || p.privateOnly);
  const activeTheme = STANDEE_THEMES.find((t) => t.id === standeeTheme) || STANDEE_THEMES[0];
  const phoneClean = (studio?.whatsapp || "").replace(/\D/g, "");

  const tabs = [
    { key: "qr", label: "Royal QR Standee", icon: QrCode },
    { key: "upload", label: `Bulk Upload (${activePhotos.length})`, icon: Upload },
    { key: "album", label: `Album Selected (${selectedPhotos.length})`, icon: Heart },
    { key: "editing", label: `Needs Editing (${editPhotos.length})`, icon: Sparkles },
    { key: "deleted", label: `Deleted / Private (${deletedPhotos.length})`, icon: Trash2 },
    { key: "leads", label: `Guest Leads (${leads.length})`, icon: Users },
  ];

  return (
    <div className="min-h-screen pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(studio ? `/s/${studio.id}` : "/studio")}
              className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-white sm:text-xl">
                <span className="font-royal-script text-3xl text-[#FFD54F]">{wedding.title}</span>{" "}
                <span className="text-xs font-semibold text-slate-400">— Control Center</span>
              </h1>
              <p className="text-xs text-slate-400">
                {wedding.date} • {wedding.city} • Family PIN:{" "}
                <span className="font-mono font-bold text-[#FFD54F]">{wedding.familyPin}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={toggleWatermark}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                wedding.watermarkEnabled
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              <Shield className="h-4 w-4" />
              Watermark: {wedding.watermarkEnabled ? "ON (Protected)" : "OFF (Clean HD)"}
            </button>

            <a
              href={guestLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-3.5 py-2 text-xs font-bold text-[#070B14] transition hover:bg-cyan-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Guest Page
            </a>
          </div>
        </div>

        {/* 6 Horizontal Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "border-[#FFD54F] bg-[#FFD54F]/15 text-[#FFD54F]"
                    : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notification */}
      {copiedMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-slate-900 px-4 py-3 text-sm font-bold text-emerald-300 shadow-2xl">
          <Check className="h-4 w-4" />
          {copiedMsg}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 animate-fade-up">
        {/* TAB 1: ROYAL WEDDING QR STANDEE DESIGNER */}
        {tab === "qr" && (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            {/* Left: Live Royal Standee Preview */}
            <div className="lg:col-span-6 flex justify-center">
              <div
                id="qr-standee-print"
                className={`relative w-full max-w-[440px] overflow-hidden rounded-[2rem] border-4 p-6 text-center shadow-2xl ${activeTheme.cardBg} ${activeTheme.border}`}
              >
                {/* Inner Royal Double Border */}
                <div className="pointer-events-none absolute inset-2.5 rounded-[1.5rem] border border-[#FFD54F]/40" />

                {/* Top Studio Logo + Studio Name + City + Contact No. */}
                <div className="relative z-10 flex flex-col items-center">
                  {studio?.logoUrl && (
                    <img
                      src={studio.logoUrl}
                      alt={studio.name}
                      className="mb-2 h-16 w-16 rounded-full border-2 border-[#FFD54F] bg-white object-cover shadow-lg"
                    />
                  )}
                  <h3 className={`font-royal-serif text-3xl font-extrabold tracking-tight ${activeTheme.studioText}`}>
                    {studio?.name || "Your Photo Studio"}
                  </h3>
                  <span
                    className={`mt-1.5 inline-block rounded-full px-5 py-0.5 text-xs font-extrabold uppercase tracking-wider shadow ${activeTheme.cityPill}`}
                  >
                    {studio?.city || wedding.city}
                  </span>
                  {phoneClean && (
                    <p className={`mt-2 flex items-center justify-center gap-1.5 text-sm font-bold ${activeTheme.phoneText}`}>
                      <Phone className="h-3.5 w-3.5" />
                      Cont. No. +{phoneClean}
                    </p>
                  )}
                </div>

                {/* Center Big Scannable QR with Studio Logo */}
                {qrUrl && (
                  <div className="relative z-10 mx-auto mt-5 inline-block rounded-3xl bg-white p-3.5 shadow-2xl">
                    <div className={`overflow-hidden rounded-2xl border-4 p-1 ${activeTheme.qrRing}`}>
                      <img src={qrUrl} alt="Wedding QR Code" className="h-56 w-56 sm:h-60 sm:w-60" />
                    </div>
                  </div>
                )}

                {/* Royal Calligraphy Couple Name Ribbon */}
                <div
                  className={`relative z-10 mt-6 rounded-full border-2 px-5 py-2.5 shadow-xl ${activeTheme.ribbon}`}
                >
                  <p className="font-royal-script text-4xl leading-tight sm:text-[42px]">
                    ♥ {wedding.title} ♥
                  </p>
                </div>

                {/* Event Subtitle / Date Ribbon */}
                <div
                  className={`relative z-10 mx-auto mt-2.5 inline-block max-w-full rounded-full border px-5 py-1.5 shadow ${activeTheme.subRibbon}`}
                >
                  <p className="font-royal-serif truncate text-xs font-bold tracking-wide sm:text-sm">
                    {standeeSubtitle.trim() || `Wedding Memories • ${wedding.date} • ${wedding.city}`}
                  </p>
                </div>

                {/* Instructions & Footer */}
                <p className={`relative z-10 mt-5 text-xs font-extrabold tracking-wider ${activeTheme.ctaText}`}>
                  SCAN QR • TAKE 1 SELFIE • GET YOUR HD PHOTOS
                </p>
                <p className={`relative z-10 mt-1 text-[10px] font-semibold ${activeTheme.footerText}`}>
                  Powered by ShadiSnap AI
                </p>
              </div>
            </div>

            {/* Right: Standee Controls, Themes & Share Links */}
            <div className="lg:col-span-6 space-y-5">
              {/* Theme & Subtitle Customizer */}
              <div className="glass-card rounded-3xl p-6">
                <div className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-[#FFD54F]" />
                  <h3 className="text-lg font-bold text-white">Royal Standee Designer</h3>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Apna pasandida luxury style chuno, event subtitle daalo aur 1-Click me LED Frame / A4 Print HD Poster download karo!
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {STANDEE_THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setStandeeTheme(t.id)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                        standeeTheme === t.id
                          ? "border-[#FFD54F] bg-[#FFD54F]/15 text-[#FFD54F] shadow-lg"
                          : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="text-xs font-semibold text-slate-300">
                    Event Subtitle Ribbon (Optional — e.g., Sangeet Night / Malkhera Mahotsav)
                  </label>
                  <input
                    value={standeeSubtitle}
                    onChange={(e) => setStandeeSubtitle(e.target.value)}
                    placeholder={`Wedding Memories • ${wedding.date} • ${wedding.city}`}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FFD54F]"
                  />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    disabled={exportingPoster || !qrUrl}
                    onClick={handleDownloadPoster}
                    className="glow-gold flex items-center justify-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-3 text-xs font-extrabold text-[#070B14] transition hover:bg-amber-300 disabled:opacity-60"
                  >
                    <ImageDown className="h-4 w-4" />
                    {exportingPoster ? "Rendering HD Poster..." : "Download HD Poster PNG (LED / A4)"}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#00E5FF]/15 px-4 py-3 text-xs font-extrabold text-[#00E5FF] transition hover:bg-[#00E5FF]/25"
                  >
                    <Printer className="h-4 w-4" />
                    Print / Save A4 PDF
                  </button>
                </div>

                {qrUrl && (
                  <a
                    href={qrUrl}
                    download={`${wedding.id}_Branded_QR.png`}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-300 hover:border-slate-500 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Only Square QR PNG (with {studio?.logoUrl ? "Studio Logo" : "SS Logo"})
                  </a>
                )}
              </div>

              {/* Direct Share Links */}
              <div className="glass-card rounded-3xl p-6 space-y-4">
                <h3 className="text-base font-bold text-white">Direct Share Links</h3>
                <div>
                  <label className="text-xs font-semibold text-slate-400">
                    1. Guest Selfie Link (Sabhi Mehmaanon ke liye)
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      readOnly
                      value={guestLink}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-[#00E5FF]"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(guestLink);
                        flashCopy("Guest Link Copied!");
                      }}
                      className="rounded-xl bg-slate-800 px-3.5 text-xs font-bold text-white hover:bg-slate-700"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#FFD54F]">
                    2. Dulha-Dulhan Family Master Link (PIN: {wedding.familyPin})
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      readOnly
                      value={familyLink}
                      className="w-full rounded-xl border border-[#FFD54F]/40 bg-slate-900 px-3 py-2 text-xs text-[#FFD54F]"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(familyLink);
                        flashCopy("Family PIN Link Copied!");
                      }}
                      className="rounded-xl bg-[#FFD54F] px-3.5 text-xs font-bold text-[#070B14]"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BULK UPLOAD & AI INDEXING */}
        {tab === "upload" && (
          <div className="space-y-6">
            <div className="glass-card rounded-3xl border-2 border-dashed border-[#00E5FF]/40 p-8 text-center">
              {uploadState.running ? (
                <div className="py-2">
                  <ShadiSnapLoader label="ShadiSnap AI" sublabel={uploadState.status} />
                </div>
              ) : (
                <>
                  <Upload className="mx-auto h-10 w-10 text-[#00E5FF]" />
                  <h2 className="mt-3 text-xl font-bold text-white">
                    Bulk Upload Wedding Photos (Auto HD Compress + AI Face Scan)
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Apne PC se 10, 50 ya 500 wedding photos select karein — browser me hi HD compress hokar AI sabhi chehre index kar lega!
                  </p>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleBulkUpload}
                className="hidden"
              />
              <input
                ref={replaceInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleReplaceEdited}
                className="hidden"
              />

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  disabled={uploadState.running}
                  onClick={() => fileInputRef.current?.click()}
                  className="glow-cyan flex items-center gap-2 rounded-xl bg-[#00E5FF] px-6 py-3 text-sm font-extrabold text-[#070B14] transition hover:bg-cyan-300 disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" />
                  {uploadState.running ? "AI Scanning..." : "Select Wedding Photos"}
                </button>
                <button
                  onClick={() => replaceInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl border border-[#FFD54F]/50 bg-[#FFD54F]/10 px-5 py-3 text-sm font-bold text-[#FFD54F] hover:bg-[#FFD54F]/20"
                >
                  <RefreshCw className="h-4 w-4" />
                  Replace Edited Photos (Same Filename)
                </button>
              </div>

              {uploadState.status && !uploadState.running && (
                <p className="mt-4 text-xs font-bold text-emerald-400">{uploadState.status}</p>
              )}

              {uploadState.total > 0 && uploadState.running && (
                <div className="mx-auto mt-4 max-w-xl">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FFD54F] transition-all"
                      style={{
                        width: `${Math.round((uploadState.done / uploadState.total) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Uploaded Photos Grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {activePhotos.map((p) => (
                <div
                  key={p.id}
                  className="glass-card group relative overflow-hidden rounded-2xl"
                >
                  <img
                    src={p.dataUrl}
                    alt={p.fileName}
                    className="aspect-[4/5] w-full object-cover"
                  />
                  <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                    <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#00E5FF] backdrop-blur-md">
                      {p.faceCount || 0} Faces AI
                    </span>
                    {p.albumSelected && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        Album ❤️
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-semibold text-slate-200">{p.fileName}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ALBUM PRINT SELECTED + LIGHTROOM & .BAT EXPORT */}
        {tab === "album" && (
          <div className="space-y-6">
            <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
              <div>
                <h2 className="text-lg font-bold text-white">
                  ❤️ Dulha-Dulhan Album Print Selection ({selectedPhotos.length} /{" "}
                  {wedding.albumLimit > 0 ? wedding.albumLimit : "Unlimited"})
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  1-Click me Lightroom me filter karein ya .BAT file download karke apne PC ke RAW folder me double-click karein!
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  disabled={!selectedPhotos.length}
                  onClick={() => {
                    navigator.clipboard.writeText(buildLightroomFilterString(selectedPhotos));
                    flashCopy(`Lightroom Filter Copied (${selectedPhotos.length} files)!`);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-[#00E5FF] px-4 py-2.5 text-xs font-extrabold text-[#070B14] hover:bg-cyan-300 disabled:opacity-40"
                >
                  <Copy className="h-4 w-4" />
                  Copy Lightroom Filter
                </button>
                <button
                  disabled={!selectedPhotos.length && !editPhotos.length}
                  onClick={() => {
                    downloadWindowsSortBat(wedding.title, selectedPhotos, editPhotos);
                    flashCopy("Windows .BAT Auto-Sorter Downloaded!");
                  }}
                  className="glow-gold flex items-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-2.5 text-xs font-extrabold text-[#070B14] hover:bg-amber-300 disabled:opacity-40"
                >
                  <Download className="h-4 w-4" />
                  Download .BAT Auto-Sort
                </button>
              </div>
            </div>

            {selectedPhotos.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
                Abhi tak Dulha-Dulhan ne koi photo ❤️ select nahi ki hai. Family PIN Link open karke test karein!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {selectedPhotos.map((p) => (
                  <div key={p.id} className="glass-card overflow-hidden rounded-2xl border-rose-500/40">
                    <img src={p.dataUrl} alt={p.fileName} className="aspect-[4/5] w-full object-cover" />
                    <div className="p-3">
                      <p className="truncate text-xs font-bold text-white">{p.fileName}</p>
                      {p.editTags?.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {p.editTags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#FFD54F]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: NEEDS EDITING (DARK/LIGHT FIX + CLIENT NOTES) */}
        {tab === "editing" && (
          <div className="space-y-5">
            <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-6">
              <div>
                <h2 className="text-lg font-bold text-white">
                  🎨 Client Edit Requests ({editPhotos.length})
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Yahan dark/bright photos par 1-Click AI Quick Light Fix karein ya Photoshop me edit karke Replace karein.
                </p>
              </div>
              <button
                onClick={() => replaceInputRef.current?.click()}
                className="flex items-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-2.5 text-xs font-extrabold text-[#070B14]"
              >
                <RefreshCw className="h-4 w-4" />
                Replace Edited Photos
              </button>
            </div>

            {editPhotos.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
                Koi edit request pending nahi hai!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {editPhotos.map((p) => (
                  <div key={p.id} className="glass-card overflow-hidden rounded-2xl border-amber-500/40">
                    <img src={p.dataUrl} alt={p.fileName} className="aspect-[4/3] w-full object-cover" />
                    <div className="p-4">
                      <p className="text-sm font-bold text-white">{p.fileName}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(p.editTags || []).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-[#FFD54F]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      {p.editNote && (
                        <p className="mt-2 rounded-xl bg-slate-900 p-2.5 text-xs text-slate-300">
                          Note: "{p.editNote}"
                        </p>
                      )}
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => handleQuickAutoFix(p, "brighten")}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00E5FF] py-2 text-xs font-bold text-[#070B14]"
                        >
                          <Sun className="h-3.5 w-3.5" />
                          AI Brighten
                        </button>
                        <button
                          onClick={() => handleQuickAutoFix(p, "reduce-light")}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-bold text-white"
                        >
                          Fix Overlight
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: DELETED & PRIVATE PHOTOS */}
        {tab === "deleted" && (
          <div className="space-y-5">
            <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
              <div>
                <h2 className="text-lg font-bold text-white">
                  🗑️ Client Deleted / Storage Cleanup ({deletedPhotos.length})
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Deleted photos mehmaanon se hide hain. Shaadi complete hone ke 30 din baad neeche wale button se saari photos clear karke storage bacha sakte ho (Leads safe rahenge!).
                </p>
              </div>
              {photos.length > 0 && (
                <button
                  onClick={async () => {
                    if (
                      !window.confirm(
                        "Is shaadi ki SAARI photos cloud database se clear karni hain? (Guest WhatsApp Leads safe rahenge)"
                      )
                    )
                      return;
                    await clearWeddingPhotosOnly(wedding.id);
                    flashCopy("All Wedding Photos Cleared! Leads Safe.");
                    refresh();
                  }}
                  className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All Wedding Photos (Keep Leads)
                </button>
              )}
            </div>
            {deletedPhotos.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
                Koi deleted ya private photo nahi hai.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {deletedPhotos.map((p) => (
                  <div key={p.id} className="glass-card overflow-hidden rounded-2xl border-rose-500/30">
                    <img
                      src={p.dataUrl}
                      alt={p.fileName}
                      className="aspect-[4/5] w-full object-cover opacity-65"
                    />
                    <div className="p-3">
                      <p className="truncate text-xs font-bold text-white">{p.fileName}</p>
                      <span className="mt-1 inline-block text-[10px] font-bold text-rose-400">
                        {p.deleted ? "CLIENT DELETED" : "PRIVATE (FAMILY ONLY)"}
                      </span>
                      <div className="mt-2.5 flex gap-2">
                        <button
                          onClick={async () => {
                            await updatePhoto(p.id, { deleted: false, privateOnly: false });
                            refresh();
                          }}
                          className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800 py-1.5 text-[11px] font-bold text-white"
                        >
                          <RotateCcw className="h-3 w-3" /> Restore
                        </button>
                        <button
                          onClick={async () => {
                            await hardDeletePhoto(p.id);
                            flashCopy("Permanently Wiped!");
                            refresh();
                          }}
                          className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-600 py-1.5 text-[11px] font-bold text-white"
                        >
                          <Trash2 className="h-3 w-3" /> Wipe
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: GUEST LEADS & 1-CLICK WHATSAPP NOTIFY (ZERO API COST!) */}
        {tab === "leads" && (
          <div className="glass-card overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-6">
              <div>
                <h2 className="text-lg font-bold text-white">
                  👥 Guest Leads & 1-Click WhatsApp Delivery ({leads.length})
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Bina WhatsApp API ke — har guest ke naam ke aage green button dabate hi ready message ke sath WhatsApp khul jayega!
                </p>
              </div>
              {leads.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={async () => {
                      flashCopy("Matching all saved selfies...");
                      await recomputeAllGuestMatches(wedding.id, 0.56);
                      flashCopy("All Registered Guests Matched!");
                      refresh();
                    }}
                    className="flex items-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-2 text-xs font-extrabold text-[#070B14] hover:bg-amber-300"
                  >
                    <Sparkles className="h-4 w-4" />
                    Auto-Match All Selfies
                  </button>
                  <button
                    onClick={() => {
                      const rows = [
                        ["Name", "WhatsApp", "Matched Photos", "Booking Enquiry", "Date"],
                        ...leads.map((l) => [
                          `"${(l.name || "").replace(/"/g, '""')}"`,
                          l.whatsapp || "",
                          l.matchedCount || 0,
                          l.enquiredBooking ? "YES" : "NO",
                          new Date(l.createdAt).toLocaleString(),
                        ]),
                      ];
                      const csv = rows.map((r) => r.join(",")).join("\n");
                      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                      const a = document.createElement("a");
                      a.href = URL.createObjectURL(blob);
                      a.download = `${wedding.id}_guest_leads.csv`;
                      a.click();
                      flashCopy("Leads CSV Downloaded!");
                    }}
                    className="flex items-center gap-2 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-4 py-2 text-xs font-bold text-[#00E5FF] hover:bg-[#00E5FF]/20"
                  >
                    <Download className="h-4 w-4" />
                    Export Excel / CSV
                  </button>
                </div>
              )}
            </div>
            {leads.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-400">
                Abhi tak kisi guest ne selfie scan nahi ki hai. "Open Guest Page" click karke test karein!
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {leads.map((lead) => {
                  const waNum = (lead.whatsapp || "").replace(/\D/g, "");
                  const personalLink = lead.token ? `${guestLink}?guest=${lead.token}` : guestLink;
                  const waText = encodeURIComponent(
                    `Namaste ${lead.name} ji! ${wedding.title} ki aapki ${lead.matchedCount} HD photos ready hain. Is private link par click karein aur seedha download karein: ${personalLink} — ${studio?.name}`
                  );
                  return (
                    <div
                      key={lead.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-white">{lead.name}</p>
                          {lead.enquiredBooking && (
                            <span className="rounded-full bg-[#FFD54F]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#FFD54F]">
                              BOOKING ENQUIRY ★
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {lead.whatsapp || "No WhatsApp"} • Matched:{" "}
                          <strong className="text-[#00E5FF]">{lead.matchedCount} photos</strong>
                        </p>
                      </div>
                      {waNum && (
                        <a
                          href={`https://wa.me/${waNum.startsWith("91") ? waNum : `91${waNum}`}?text=${waText}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-[#070B14] hover:bg-emerald-400"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Send Photos on WhatsApp
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
