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
  Edit3,
  X,
  FolderOpen,
  Link2,
  Type,
  Zap,
  StopCircle,
  ScanFace,
  CheckCircle2,
  Bell,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Folder,
} from "lucide-react";
import {
  getStudioById,
  getWeddings,
  updateWedding,
  getPhotosByWedding,
  savePhoto,
  savePhotosBatch,
  savePhotoFaces,
  updatePhoto,
  hardDeletePhoto,
  clearWeddingPhotosOnly,
  recomputeAllGuestMatches,
  getLeads,
  deleteLead,
  getFamilySubmission,
  cleanupExpiredLeadSelfies,
  getWeddingFolderMeta,
  saveWeddingFolderMeta,
  mergeWeddingFolderMeta,
} from "../lib/db";
import { loadFaceModels, extractFaceDescriptors } from "../lib/faceEngine";
import { getCloudAIStatus, indexPhotoInAwsRekognition, deleteWeddingAwsCollection } from "../lib/rekognitionClient";
import { uploadImageToCloudinary } from "../lib/cloudConfig";
import {
  COUPLE_FONTS,
  normalizeInstagramHandle,
  compressToHDBlob,
  autoEnhancePhoto,
  buildLightroomFilterString,
  downloadWindowsSortBat,
  generateBrandedQR,
  downloadLuxuryStandeePNG,
  naturalCompare,
  extractFolderNameFromFile,
  sortPhotosByFolderAndSequence,
  rotatePhotoUrl90,
} from "../lib/imageTools";
import ShadiSnapLoader from "../components/ShadiSnapLoader";
import GuidedTour from "../components/GuidedTour";
import ConfirmModal from "../components/ConfirmModal";
import { isTimedSessionValid } from "../lib/security";

const STANDEE_THEMES = [
  {
    id: "maharaja-maroon",
    label: "Maharaja Maroon",
    swatch: "#5B0E24",
    qrInk: "#2A0815",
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
    label: "Midnight Sapphire",
    swatch: "#0E1A35",
    qrInk: "#070B14",
    cardBg: "bg-gradient-to-b from-[#050A16] via-[#0E1A35] to-[#070B14]",
    border: "border-[#FBBF24]/85",
    studioText: "text-white",
    cityPill: "bg-[#38BDF8] text-[#050A16]",
    phoneText: "text-[#FBBF24]",
    qrRing: "border-[#FBBF24]",
    ribbon: "bg-slate-900/95 border-[#FBBF24] text-[#FBBF24]",
    subRibbon: "bg-slate-800/90 border-[#38BDF8]/50 text-slate-100",
    ctaText: "text-[#38BDF8]",
    footerText: "text-slate-400",
  },
  {
    id: "ivory-floral",
    label: "Ivory Pearl",
    swatch: "#F5E6CC",
    qrInk: "#450A0A",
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
  {
    id: "emerald-rajwada",
    label: "Emerald Rajwada",
    swatch: "#064E3B",
    qrInk: "#022C22",
    cardBg: "bg-gradient-to-b from-[#031A15] via-[#064E3B] to-[#021410]",
    border: "border-[#FCD34D]",
    studioText: "text-emerald-50",
    cityPill: "bg-[#FCD34D] text-[#031A15]",
    phoneText: "text-[#FCD34D]",
    qrRing: "border-amber-400",
    ribbon: "bg-[#FFFBEB] border-amber-500 text-emerald-900",
    subRibbon: "bg-emerald-900/95 border-amber-400/70 text-amber-100",
    ctaText: "text-[#FCD34D]",
    footerText: "text-emerald-100/70",
  },
  {
    id: "rose-velvet",
    label: "Rose Velvet",
    swatch: "#6D1B44",
    qrInk: "#3B0722",
    cardBg: "bg-gradient-to-b from-[#290B1A] via-[#6D1B44] to-[#1C0712]",
    border: "border-pink-300",
    studioText: "text-rose-50",
    cityPill: "bg-pink-400 text-[#290B1A]",
    phoneText: "text-pink-200",
    qrRing: "border-pink-400",
    ribbon: "bg-rose-50 border-pink-400 text-pink-950",
    subRibbon: "bg-pink-950/90 border-pink-300/60 text-pink-100",
    ctaText: "text-pink-200",
    footerText: "text-pink-100/70",
  },
  {
    id: "peacock-teal",
    label: "Peacock Teal",
    swatch: "#0B4F6C",
    qrInk: "#042433",
    cardBg: "bg-gradient-to-b from-[#041B26] via-[#0B4F6C] to-[#03121A]",
    border: "border-amber-200",
    studioText: "text-teal-50",
    cityPill: "bg-teal-300 text-teal-950",
    phoneText: "text-amber-200",
    qrRing: "border-teal-400",
    ribbon: "bg-teal-50 border-teal-500 text-teal-950",
    subRibbon: "bg-teal-950/90 border-teal-300/60 text-teal-100",
    ctaText: "text-amber-200",
    footerText: "text-teal-100/70",
  },
  {
    id: "obsidian-noir",
    label: "Obsidian Noir",
    swatch: "#18181B",
    qrInk: "#09090B",
    cardBg: "bg-gradient-to-b from-[#09090B] via-[#18181B] to-[#050507]",
    border: "border-zinc-300/80",
    studioText: "text-zinc-50",
    cityPill: "bg-zinc-100 text-zinc-950",
    phoneText: "text-zinc-300",
    qrRing: "border-zinc-300",
    ribbon: "bg-zinc-900 border-zinc-400 text-white",
    subRibbon: "bg-zinc-800 border-zinc-500 text-zinc-200",
    ctaText: "text-zinc-200",
    footerText: "text-zinc-400",
  },
  {
    id: "saffron-haldi",
    label: "Saffron Haldi",
    swatch: "#B45309",
    qrInk: "#451A03",
    cardBg: "bg-gradient-to-b from-[#451A03] via-[#B45309] to-[#451A03]",
    border: "border-yellow-200",
    studioText: "text-amber-50",
    cityPill: "bg-[#7C2D12] text-amber-100",
    phoneText: "text-yellow-200",
    qrRing: "border-yellow-400",
    ribbon: "bg-amber-50 border-amber-500 text-amber-950",
    subRibbon: "bg-amber-950/90 border-yellow-300/70 text-yellow-200",
    ctaText: "text-yellow-200",
    footerText: "text-amber-100/75",
  },
  {
    id: "lavender-dream",
    label: "Royal Lavender",
    swatch: "#4C1D95",
    qrInk: "#1E1038",
    cardBg: "bg-gradient-to-b from-[#1E1038] via-[#4C1D95] to-[#150A2B]",
    border: "border-violet-300",
    studioText: "text-violet-50",
    cityPill: "bg-violet-300 text-violet-950",
    phoneText: "text-violet-200",
    qrRing: "border-purple-400",
    ribbon: "bg-violet-50 border-violet-400 text-violet-950",
    subRibbon: "bg-purple-950/90 border-violet-300/60 text-violet-100",
    ctaText: "text-violet-200",
    footerText: "text-violet-100/75",
  },
];

const STANDEE_FRAMES = [
  { id: "royal-double", label: "Royal Double", cardRadius: "rounded-[2rem]", innerClass: "rounded-[1.5rem] border border-[#FFD54F]/45" },
  { id: "arch-crest", label: "Palace Arch", cardRadius: "rounded-t-[10rem] rounded-b-[2rem]", innerClass: "rounded-t-[9.2rem] rounded-b-[1.5rem] border-2 border-[#FFD54F]/50" },
  { id: "minimal-editorial", label: "Minimal Luxury", cardRadius: "rounded-2xl", innerClass: "rounded-xl border border-white/25" },
  { id: "diamond-corners", label: "Diamond Crest", cardRadius: "rounded-3xl", innerClass: "rounded-2xl border-2 border-dashed border-[#FFD54F]/45" },
  { id: "velvet-glow", label: "Velvet Halo", cardRadius: "rounded-[2.8rem]", innerClass: "rounded-[2.3rem] border-2 border-dotted border-white/40" },
];

function isMobileDevice() {
  return (
    typeof window !== "undefined" &&
    (window.innerWidth < 768 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent))
  );
}

function formatEtaText(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "Calculating time...";
  const s = Math.ceil(seconds);
  if (s < 60) return `~${s} sec bache hain`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins < 60) return rem > 0 ? `~${mins} min ${rem} sec bache hain` : `~${mins} min bache hain`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `~${hrs} hr ${remMins} min bache hain`;
}

export default function WeddingControl() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [studio, setStudio] = useState(null);
  const [wedding, setWedding] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photos, setPhotos] = useState([]);
  const [leads, setLeads] = useState([]);
  const [tab, setTab] = useState("qr");
  const [qrUrl, setQrUrl] = useState("");
  const [qrLogoMode, setQrLogoMode] = useState("studio-logo");
  const [standeeTheme, setStandeeTheme] = useState("maharaja-maroon");
  const [standeeFrame, setStandeeFrame] = useState("royal-double");
  const [coupleFontId, setCoupleFontId] = useState("royal-script");
  const [showInstagramBadge, setShowInstagramBadge] = useState(true);
  const [standeeSubtitle, setStandeeSubtitle] = useState("");
  const [exportingPoster, setExportingPoster] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [driveStatus, setDriveStatus] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [familySubmission, setFamilySubmission] = useState(null);
  const [showFamilySubmitPopup, setShowFamilySubmitPopup] = useState(false);
  const [scanningPhotoId, setScanningPhotoId] = useState(null);
  const [rotatingPhotoId, setRotatingPhotoId] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [folderMeta, setFolderMeta] = useState({ folderOrder: [], photoFolders: {} });
  const [activeFolderTab, setActiveFolderTab] = useState("all");
  const [visibleGalleryCount, setVisibleGalleryCount] = useState(60);
  const [failedUploadFiles, setFailedUploadFiles] = useState([]);
  const [albumLimitInput, setAlbumLimitInput] = useState("");
  const [savingAlbumLimit, setSavingAlbumLimit] = useState(false);

  // Upload mode: "turbo-only" (fastest for 500-900 photos, scan after) | "upload-and-ai" (instant scan during upload)
  const [uploadMode, setUploadMode] = useState("turbo-only");
  const [awsActive, setAwsActive] = useState(false);
  const [uploadState, setUploadState] = useState({
    running: false,
    done: 0,
    total: 0,
    failed: 0,
    percent: 0,
    etaText: "",
    status: "",
  });

  const cancelUploadRef = useRef(false);
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const replaceFolderInputRef = useRef(null);

  const guestLink = `${window.location.origin}/e/${id}`;
  const familyLink = `${window.location.origin}/e/${id}?mode=family`;

  async function refresh() {
    try {
      const [wList, pList, lList, fMeta] = await Promise.all([
        getWeddings(),
        getPhotosByWedding(id),
        getLeads(id),
        getWeddingFolderMeta(id),
      ]);
      const found = wList.find((w) => w.id === id) || null;
      if (found) {
        const hasAuth =
          isTimedSessionValid("super_admin") || isTimedSessionValid(`studio_${found.studioId}`);
        if (!hasAuth) {
          navigate(`/s/${found.studioId}`, { replace: true });
          return;
        }
      }
      const st = found ? await getStudioById(found.studioId) : null;
      const aiStatus = await getCloudAIStatus();
      setAwsActive(Boolean(aiStatus.awsEnabled));
      setStudio(st);
      setWedding(found);
      setAlbumLimitInput(found?.albumLimit > 0 ? String(found.albumLimit) : "");
      setPhotos(pList);
      setLeads(lList);
      setFolderMeta(fMeta || { folderOrder: [], photoFolders: {} });
      if (found) {
        try {
          cleanupExpiredLeadSelfies(found.id).catch(() => {});
          const sub = await getFamilySubmission(found.id);
          setFamilySubmission(sub);
          if (sub && sub.submittedAt) {
            const seenKey = `ss_seen_fam_sub_${found.id}`;
            const lastSeen = localStorage.getItem(seenKey);
            if (String(lastSeen) !== String(sub.submittedAt)) {
              setShowFamilySubmitPopup(true);
            }
          }
        } catch {
          // ignore
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [id]);

  // Screen Wake Lock + Accidental Tab-Close Protection while upload is running
  useEffect(() => {
    if (!uploadState.running) return;
    let wakeLock = null;
    const requestWakeLock = async () => {
      try {
        if ("wakeLock" in navigator) {
          wakeLock = await navigator.wakeLock.request("screen");
        }
      } catch {
        // ignore unsupported browsers
      }
    };
    requestWakeLock();
    const onVisibility = () => {
      if (document.visibilityState === "visible") requestWakeLock();
    };
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "Photos upload chal rahi hain. Page band karne se upload ruk jayega.";
      return e.returnValue;
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeunload", onBeforeUnload);
      if (wakeLock) wakeLock.release().catch(() => {});
    };
  }, [uploadState.running]);

  useEffect(() => {
    const themeObj = STANDEE_THEMES.find((t) => t.id === standeeTheme) || STANDEE_THEMES[0];
    generateBrandedQR(guestLink, 600, {
      mode: qrLogoMode,
      logoUrl: studio?.logoUrl || "",
      studioInitials: studio?.initials || "ST",
      qrDarkColor: themeObj.qrInk || "#070B14",
    })
      .then(setQrUrl)
      .catch(console.error);
  }, [id, guestLink, qrLogoMode, standeeTheme, studio?.logoUrl, studio?.initials]);

  function flashCopy(label) {
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(""), 2500);
  }

  function openEditModal() {
    if (!wedding) return;
    setEditForm({
      title: wedding.title || "",
      date: wedding.date || "",
      city: wedding.city || "",
      familyPin: wedding.familyPin || "4582",
      albumLimit: wedding.albumLimit > 0 ? String(wedding.albumLimit) : "",
      watermarkEnabled: wedding.watermarkEnabled !== false,
    });
    setShowEditModal(true);
  }

  const isProStudio = /pro|unlimited|paid|enterprise/i.test(studio?.plan || "");
  const isTrialIdentityLocked = !isProStudio && !isTimedSessionValid("super_admin");

  async function handleSaveEditWedding(e) {
    e.preventDefault();
    if (!wedding || !editForm.title.trim()) return;
    const updated = await updateWedding(wedding.id, {
      title: isTrialIdentityLocked ? wedding.title : editForm.title.trim(),
      date: isTrialIdentityLocked ? wedding.date : editForm.date,
      city: isTrialIdentityLocked ? wedding.city : editForm.city.trim(),
      familyPin: editForm.familyPin.trim(),
      albumLimit: Number(editForm.albumLimit) || 0,
      watermarkEnabled: editForm.watermarkEnabled,
    });
    setWedding(updated);
    setShowEditModal(false);
    flashCopy("Wedding Updated!");
  }

  async function toggleWatermark() {
    if (!wedding) return;
    const updated = await updateWedding(wedding.id, {
      watermarkEnabled: !wedding.watermarkEnabled,
    });
    setWedding(updated);
    flashCopy(updated.watermarkEnabled ? "Watermark ON" : "Watermark OFF (Clean HD)");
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
        frameStyle: standeeFrame,
        subtitle: standeeSubtitle,
        fontId: coupleFontId,
        showInstagramBadge,
      });
      flashCopy("HD Royal Standee PNG Downloaded!");
    } catch (err) {
      console.error("Poster export failed", err);
      flashCopy("Export failed — use Print A4");
    } finally {
      setExportingPoster(false);
    }
  }

  // TURBO CONCURRENT UPLOADER v8.2 (Folder-Aware + Exact PC Sequence Lock + Auto-Retry + Chrome ETA!)
  async function processFilesList(files) {
    const imageFiles = files.filter(
      (f) => f.type?.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(f.name)
    );
    if (!imageFiles.length) return;

    const mobile = isMobileDevice();
    const runAI = uploadMode === "upload-and-ai";
    const concurrency = mobile ? (runAI ? 2 : 4) : runAI ? 4 : 8;
    const maxWidth = runAI ? (mobile ? 1080 : 1280) : 1080;
    const quality = runAI ? 0.80 : 0.75;

    // 1. Pre-sort selected files strictly by Folder Name + Windows Natural Numeric Filename BEFORE uploading!
    const sortedFiles = [...imageFiles].sort((a, b) => {
      const fa = extractFolderNameFromFile(a);
      const fb = extractFolderNameFromFile(b);
      if (fa !== fb) return naturalCompare(fa, fb);
      return naturalCompare(a.name, b.name);
    });

    // 2. Smart Duplicate Skip (checks folder + filename so Haldi/IMG_001.JPG & Barat/IMG_001.JPG don't collide!)
    const existingKeys = new Set(
      photos.map((p) => {
        const f = (folderMeta?.photoFolders?.[p.id] || "").toLowerCase();
        return `${f}::${(p.fileName || "").toLowerCase()}`;
      })
    );
    const existingFlatNames = new Set(photos.map((p) => (p.fileName || "").toLowerCase()));

    const queue = [];
    let skipped = 0;
    const detectedFoldersSet = new Set();
    for (const f of sortedFiles) {
      const folderName = extractFolderNameFromFile(f);
      if (folderName) detectedFoldersSet.add(folderName);
      const key = `${folderName.toLowerCase()}::${f.name.toLowerCase()}`;
      const isDup = folderName ? existingKeys.has(key) : existingFlatNames.has(f.name.toLowerCase());
      if (isDup) {
        skipped++;
      } else {
        queue.push({ file: f, folderName });
      }
    }

    if (queue.length === 0) {
      flashCopy(`All ${skipped} photos already uploaded!`);
      return;
    }

    cancelUploadRef.current = false;
    setFailedUploadFiles([]);
    const startTime = Date.now();
    // Fixed base timestamp locked BEFORE parallel workers run so sequence 1..N is 100% preserved!
    const uploadBaseTime = startTime;
    let completed = 0;
    let failed = 0;
    let cursor = 0;
    const pendingBatch = [];
    const uploadedFolderMap = {};
    const failedFilesList = [];
    const detectedFolders = Array.from(detectedFoldersSet).sort(naturalCompare);

    const flushBatch = async () => {
      if (!pendingBatch.length) return;
      const chunk = pendingBatch.splice(0, pendingBatch.length);
      try {
        await savePhotosBatch(chunk);
      } catch (e) {
        console.error("Batch save err", e);
      }
    };

    setUploadState({
      running: true,
      done: 0,
      total: queue.length,
      failed: 0,
      percent: 0,
      etaText: "Calculating time...",
      status: runAI
        ? "Loading Pro Group-Face AI Engine..."
        : `Uploading ${queue.length} photos in exact folder sequence...`,
    });

    if (runAI && !awsActive) {
      await loadFaceModels((msg) => setUploadState((prev) => ({ ...prev, status: msg })));
    }

    let aiLock = Promise.resolve();
    const runAISafe = (blob) => {
      const next = aiLock.then(() => extractFaceDescriptors(blob, { fastMode: mobile }));
      aiLock = next.catch(() => []);
      return next;
    };

    async function uploadSingleWithRetry(file, idx, folderName) {
      let lastErr = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        if (cancelUploadRef.current) throw new Error("Cancelled");
        try {
          const { blob, width, height } = await compressToHDBlob(file, maxWidth, quality);
          const photoId = `ph_${uploadBaseTime}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
          let finalUrl = "";
          let faceDescriptors = [];
          let awsFaceCount = 0;

          if (runAI && awsActive) {
            finalUrl = await uploadImageToCloudinary(blob, file.name, studio, id);
            try {
              const out = await indexPhotoInAwsRekognition(id, photoId, finalUrl);
              if (out.ok) awsFaceCount = out.faceCount || 0;
            } catch (e) {
              console.warn("AWS upload-time index skipped:", e);
            }
          } else {
            [finalUrl, faceDescriptors] = await Promise.all([
              uploadImageToCloudinary(blob, file.name, studio, id),
              runAI ? runAISafe(blob) : Promise.resolve([]),
            ]);
          }

          if (folderName) {
            uploadedFolderMap[photoId] = folderName;
          }

          pendingBatch.push({
            id: photoId,
            weddingId: id,
            fileName: file.name,
            dataUrl: finalUrl,
            width,
            height,
            faceDescriptors,
            faceCount: awsActive && runAI ? awsFaceCount : faceDescriptors.length,
            albumSelected: false,
            privateOnly: false,
            deleted: false,
            editTags: [],
            editNote: "",
            createdAt: uploadBaseTime + idx,
          });
          if (pendingBatch.length >= 15) {
            await flushBatch();
          }
          return true;
        } catch (err) {
          lastErr = err;
          if (attempt < 3 && !cancelUploadRef.current) {
            await new Promise((r) => setTimeout(r, attempt * 1300));
          }
        }
      }
      throw lastErr || new Error("Upload failed");
    }

    async function worker() {
      while (cursor < queue.length && !cancelUploadRef.current) {
        const idx = cursor++;
        const { file, folderName } = queue[idx];
        try {
          await uploadSingleWithRetry(file, idx, folderName);
        } catch (err) {
          if (!cancelUploadRef.current) {
            failed++;
            failedFilesList.push(file);
            console.error("Upload failed after retries for", file.name, err);
          }
        } finally {
          completed++;
          const elapsedSec = (Date.now() - startTime) / 1000;
          const remainingCount = Math.max(0, queue.length - completed);
          const avgSecPerPhoto = completed >= 2 ? elapsedSec / completed : 0;
          const etaSec = avgSecPerPhoto > 0 ? avgSecPerPhoto * remainingCount : 0;
          const percent = Math.min(100, Math.round((completed / queue.length) * 100));
          setUploadState({
            running: true,
            done: completed,
            total: queue.length,
            failed,
            percent,
            etaText: remainingCount === 0 ? "Finalizing..." : formatEtaText(etaSec),
            status: `${folderName ? `[${folderName}] ` : ""}${file.name}`,
          });
          if (mobile) {
            await new Promise((r) => setTimeout(r, 40));
          }
        }
      }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, () => worker()));
    await flushBatch();

    if (Object.keys(uploadedFolderMap).length > 0) {
      const updatedMeta = await mergeWeddingFolderMeta(id, uploadedFolderMap, detectedFolders);
      setFolderMeta(updatedMeta);
    }

    setFailedUploadFiles(failedFilesList);

    const wasCancelled = cancelUploadRef.current;
    if (runAI && completed > 0) {
      setUploadState((prev) => ({ ...prev, status: "Auto-Matching saved guest selfies..." }));
      await recomputeAllGuestMatches(id, 0.44);
    }

    const parts = [];
    if (wasCancelled) parts.push(`Paused at ${completed}/${queue.length} (re-select folder to resume)`);
    else parts.push(`${completed - failed} Photos Uploaded in exact sequence!`);
    if (skipped > 0) parts.push(`${skipped} duplicates skipped`);
    if (failed > 0) parts.push(`${failed} failed — click 'Retry Failed Photos' below`);

    setUploadState({
      running: false,
      done: completed,
      total: queue.length,
      failed,
      percent: 100,
      etaText: "",
      status: parts.join(" • "),
    });
    refresh();
  }

  // 1-CLICK MANUAL 90° ROTATE (Fixes sideways photos where camera Auto-Rotate was OFF)
  async function handleRotatePhoto(photo) {
    if (!photo || rotatingPhotoId) return;
    setRotatingPhotoId(photo.id);
    try {
      const nextUrl = await rotatePhotoUrl90(photo.dataUrl);
      if (nextUrl && nextUrl !== photo.dataUrl) {
        setPhotos((prev) =>
          prev.map((p) => (p.id === photo.id ? { ...p, dataUrl: nextUrl } : p))
        );
        await updatePhoto(photo.id, { dataUrl: nextUrl });
        flashCopy(`Rotated ${photo.fileName} 90° ✓`);
      }
    } catch (err) {
      console.error("Rotate failed:", err);
      flashCopy("Rotate failed — dubara try karein");
    } finally {
      setRotatingPhotoId(null);
    }
  }

  // REORDER FOLDERS (1st -> 2nd -> 3rd) — Syncs live to Photographer Gallery & Family Album!
  async function handleMoveFolder(folderName, delta) {
    const currentList = [...availableFolders];
    const idx = currentList.indexOf(folderName);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= currentList.length) return;
    [currentList[idx], currentList[target]] = [currentList[target], currentList[idx]];
    const nextMeta = {
      folderOrder: currentList,
      photoFolders: folderMeta.photoFolders || {},
    };
    setFolderMeta(nextMeta);
    await saveWeddingFolderMeta(id, nextMeta);
    flashCopy(`Folder order updated: ${currentList.map((f, i) => `${i + 1}. ${f}`).join(" → ")}`);
  }

  // SAVE OPTIONAL ALBUM TARGET LIMIT (e.g. 200 photos)
  async function handleSaveAlbumLimit(e) {
    if (e) e.preventDefault();
    if (!wedding) return;
    const num = Math.max(0, parseInt(albumLimitInput, 10) || 0);
    setSavingAlbumLimit(true);
    try {
      const updated = await updateWedding(wedding.id, { albumLimit: num });
      if (updated) setWedding(updated);
      flashCopy(num > 0 ? `Album Target set: ${num} Photos ✓` : "Album Target set to Unlimited ✓");
    } finally {
      setSavingAlbumLimit(false);
    }
  }

  // SINGLE PHOTO MANUAL AI FACE SCAN
  async function handleScanSinglePhoto(photo) {
    if (!photo || scanningPhotoId) return;
    setScanningPhotoId(photo.id);
    try {
      let faceCount = 0;
      if (awsActive) {
        const res = await indexPhotoInAwsRekognition(id, photo.id, photo.dataUrl);
        if (res.ok) {
          faceCount = res.faceCount || 0;
          await updatePhoto(photo.id, { faceCount });
        }
      } else {
        await loadFaceModels();
        const descriptors = await extractFaceDescriptors(photo.dataUrl, true);
        faceCount = descriptors.length;
        await savePhotoFaces(photo.id, id, descriptors);
      }
      setPhotos((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, faceCount } : p))
      );
      flashCopy(`${photo.fileName}: ${faceCount} face(s) scanned ✓`);
    } catch (err) {
      console.error("Single photo scan failed:", err);
      flashCopy("Scan failed — dubara try karein");
    } finally {
      setScanningPhotoId(null);
    }
  }

  function handleDeleteLead(lead) {
    if (!lead) return;
    setConfirmDialog({
      title: "Delete Guest Contact?",
      message: `"${lead.name || "Guest"}" (${lead.whatsapp || "No number"}) ko leads list se permanently remove karein?`,
      confirmLabel: "Yes, Delete",
      variant: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        setLeads((prev) => prev.filter((l) => l.id !== lead.id));
        await deleteLead(lead.id);
        flashCopy("Contact deleted!");
      },
    });
  }

  function dismissFamilySubmitPopup() {
    setShowFamilySubmitPopup(false);
    if (wedding?.id && familySubmission?.submittedAt) {
      try {
        localStorage.setItem(`ss_seen_fam_sub_${wedding.id}`, String(familySubmission.submittedAt));
      } catch {
        // ignore
      }
    }
  }

  // 1-CLICK AI SCAN FOR UNSCANNED (0-FACE) PHOTOS OR FULL GROUP-PHOTO RE-SCAN!
  async function handleRunAIScanOnExisting(scanAll = false) {
    const targets = photos.filter((p) => !p.deleted && (scanAll || (p.faceCount || 0) === 0));
    if (!targets.length) {
      flashCopy("All photos already scanned!");
      return;
    }

    cancelUploadRef.current = false;
    const startTime = Date.now();
    let done = 0;
    let totalFacesFound = 0;

    setUploadState({
      running: true,
      done: 0,
      total: targets.length,
      failed: 0,
      percent: 0,
      etaText: "Calculating time...",
      status: "Starting Pro Group-Photo AI Scan...",
    });

    if (awsActive) {
      let idxCursor = 0;
      const runAwsWorker = async () => {
        while (idxCursor < targets.length && !cancelUploadRef.current) {
          const p = targets[idxCursor++];
          try {
            const out = await indexPhotoInAwsRekognition(id, p.id, p.dataUrl);
            if (out.ok) {
              totalFacesFound += out.faceCount || 0;
              await updatePhoto(p.id, { faceCount: out.faceCount || 0 });
            }
          } catch (err) {
            console.error("AWS index failed for", p.fileName, err);
          } finally {
            done++;
            const elapsedSec = (Date.now() - startTime) / 1000;
            const rem = Math.max(0, targets.length - done);
            const etaSec = done >= 2 ? (elapsedSec / done) * rem : 0;
            const percent = Math.min(100, Math.round((done / targets.length) * 100));
            setUploadState({
              running: true,
              done,
              total: targets.length,
              failed: 0,
              percent,
              etaText: rem === 0 ? "Finalizing..." : formatEtaText(etaSec),
              status: `AWS Cloud Scan • ${totalFacesFound} faces found • ${p.fileName}`,
            });
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(6, targets.length) }, () => runAwsWorker()));
    } else {
      await loadFaceModels((msg) => setUploadState((prev) => ({ ...prev, status: msg })));
      for (const p of targets) {
        if (cancelUploadRef.current) break;
        try {
          const descriptors = await extractFaceDescriptors(p.dataUrl, { fastMode: false });
          await savePhotoFaces(p.id, id, descriptors);
          totalFacesFound += descriptors.length;
        } catch (err) {
          console.error("AI re-scan failed for", p.fileName, err);
        } finally {
          done++;
          const elapsedSec = (Date.now() - startTime) / 1000;
          const rem = Math.max(0, targets.length - done);
          const etaSec = done >= 2 ? (elapsedSec / done) * rem : 0;
          const percent = Math.min(100, Math.round((done / targets.length) * 100));
          setUploadState({
            running: true,
            done,
            total: targets.length,
            failed: 0,
            percent,
            etaText: rem === 0 ? "Finalizing..." : formatEtaText(etaSec),
            status: `Group AI Scan • ${totalFacesFound} faces found • ${p.fileName}`,
          });
          await new Promise((r) => setTimeout(r, 25));
        }
      }
    }

    setUploadState((prev) => ({ ...prev, status: "Auto-Matching saved guest selfies..." }));
    await recomputeAllGuestMatches(id, 0.44);

    setUploadState({
      running: false,
      done,
      total: targets.length,
      failed: 0,
      percent: 100,
      etaText: "", 
      status: cancelUploadRef.current
        ? `AI Scan Paused (${done}/${targets.length}) • ${totalFacesFound} faces indexed`
        : `AI Scan Complete! ${totalFacesFound} faces indexed across ${done} photos • Guests Matched!`,
    });
    refresh();
  }

  async function handleBulkUpload(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    await processFilesList(files);
  }

  async function handleDriveImport(e) {
    e.preventDefault();
    const raw = driveUrl.trim();
    if (!raw) return;
    const match = raw.match(/folders\/([a-zA-Z0-9_-]+)/) || raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (!match) {
      setDriveStatus("Invalid Google Drive folder link. Paste a Drive folder URL.");
      return;
    }
    const folderId = match[1];
    const apiKey = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;
    if (!apiKey) {
      setDriveStatus(
        "Direct Drive API key not connected yet — use 'Select Entire Folder' button above (works with Google Drive for Desktop!) or add VITE_GOOGLE_DRIVE_API_KEY in Vercel."
      );
      return;
    }
    setDriveStatus("Fetching public images from Google Drive folder...");
    try {
      const listRes = await fetch(
        `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+mimeType+contains+'image/'&fields=files(id,name,mimeType)&pageSize=500&key=${apiKey}`
      );
      const json = await listRes.json();
      const driveFiles = json.files || [];
      if (!driveFiles.length) {
        setDriveStatus("No public images found. Make sure folder is set to 'Anyone with the link'.");
        return;
      }
      setDriveStatus(`Downloading ${driveFiles.length} images from Drive...`);
      const fetchedFiles = [];
      for (const df of driveFiles) {
        try {
          const r = await fetch(
            `https://www.googleapis.com/drive/v3/files/${df.id}?alt=media&key=${apiKey}`
          );
          if (!r.ok) continue;
          const blob = await r.blob();
          fetchedFiles.push(new File([blob], df.name, { type: df.mimeType || "image/jpeg" }));
        } catch {
          // skip unreadable file
        }
      }
      setDriveStatus("");
      setDriveUrl("");
      await processFilesList(fetchedFiles);
    } catch {
      setDriveStatus("Could not fetch Drive folder. Check sharing ('Anyone with link').");
    }
  }

  function normalizePhotoKey(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .replace(/([_-]?(edited|edit|final|retouched|fixed))+$/i, "")
      .replace(/\s*\(\d+\)$/, "")
      .trim();
  }

  async function handleReplaceEdited(e) {
    const files = Array.from(e.target.files || []).filter(
      (f) => f.type?.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(f.name)
    );
    if (!files.length) return;
    let replaced = 0;
    for (const file of files) {
      const exactKey = file.name.toLowerCase();
      const baseKey = normalizePhotoKey(file.name);
      const match =
        photos.find((p) => (p.fileName || "").toLowerCase() === exactKey) ||
        photos.find((p) => normalizePhotoKey(p.fileName) === baseKey);
      if (match) {
        const { blob } = await compressToHDBlob(file, 1800, 0.92);
        const finalUrl = await uploadImageToCloudinary(blob, file.name, studio, id);
        await updatePhoto(match.id, {
          dataUrl: finalUrl,
          editTags: [],
          editNote: "",
          editStatus: "fixed",
        });
        replaced++;
      }
    }
    e.target.value = "";
    flashCopy(
      replaced > 0
        ? `✅ ${replaced} Edited Photo(s) Updated Live for Family!`
        : "No matching filenames found — keep original filenames when exporting."
    );
    refresh();
  }

  async function handleQuickAutoFix(photo, mode) {
    const fixedUrl = await autoEnhancePhoto(photo.dataUrl, mode);
    const cloudFixedUrl = await uploadImageToCloudinary(fixedUrl, photo.fileName, studio, id);
    await updatePhoto(photo.id, {
      dataUrl: cloudFixedUrl,
      editTags: [],
      editNote: "",
      editStatus: "fixed",
    });
    flashCopy(`AI Light Fix applied to ${photo.fileName}`);
    refresh();
  }

  if (loading) {
    return <ShadiSnapLoader fullScreen label="ShadiSnap AI" sublabel="Loading Wedding..." />;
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

  const activePhotos = sortPhotosByFolderAndSequence(
    photos.filter((p) => !p.deleted),
    folderMeta
  );
  const folderCounts = {};
  for (const p of activePhotos) {
    const fn = folderMeta?.photoFolders?.[p.id] || "";
    if (fn) folderCounts[fn] = (folderCounts[fn] || 0) + 1;
  }
  const detectedActiveFolders = Object.keys(folderCounts);
  const availableFolders = [
    ...(folderMeta?.folderOrder || []).filter((f) => folderCounts[f] > 0),
    ...detectedActiveFolders
      .filter((f) => !(folderMeta?.folderOrder || []).includes(f))
      .sort(naturalCompare),
  ];
  const filteredGalleryPhotos =
    activeFolderTab === "all" || !folderCounts[activeFolderTab]
      ? activePhotos
      : activePhotos.filter((p) => (folderMeta?.photoFolders?.[p.id] || "") === activeFolderTab);
  const visibleGalleryPhotos = filteredGalleryPhotos.slice(0, visibleGalleryCount);

  const unscannedCount = activePhotos.filter((p) => (p.faceCount || 0) === 0).length;
  const selectedPhotos = activePhotos.filter((p) => p.albumSelected);
  const editPhotos = activePhotos.filter(
    (p) => (p.editTags && p.editTags.length > 0) || p.editNote
  );
  const deletedPhotos = photos.filter((p) => p.deleted || p.privateOnly);
  const activeTheme = STANDEE_THEMES.find((t) => t.id === standeeTheme) || STANDEE_THEMES[0];
  const activeFont = COUPLE_FONTS.find((f) => f.id === coupleFontId) || COUPLE_FONTS[0];
  const phoneClean = (studio?.whatsapp || "").replace(/\D/g, "");

  const tabs = [
    { key: "qr", label: "Royal QR Standee", icon: QrCode },
    { key: "upload", label: `Upload (${activePhotos.length})`, icon: Upload },
    { key: "album", label: `Album (${selectedPhotos.length})`, icon: Heart },
    { key: "editing", label: `Editing (${editPhotos.length})`, icon: Sparkles },
    { key: "deleted", label: `Cleanup (${deletedPhotos.length})`, icon: Trash2 },
    { key: "leads", label: `Leads (${leads.length})`, icon: Users },
  ];

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#050811]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(studio ? `/s/${studio.id}` : "/studio")}
              className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-royal-script text-3xl text-[#FFD54F]">{wedding.title}</h1>
                <button
                  onClick={openEditModal}
                  title="Edit Wedding Details"
                  className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-[#00E5FF] hover:text-[#00E5FF]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-400">
                {wedding.date} • {wedding.city} • Family PIN:{" "}
                <span className="font-mono font-bold text-[#FFD54F]">{wedding.familyPin}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleWatermark}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                wedding.watermarkEnabled
                  ? "border-amber-500/40 bg-amber-500/10 text-[#FFD54F]"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Watermark: {wedding.watermarkEnabled ? "ON" : "OFF (Clean HD)"}
            </button>

            <a
              href={guestLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-3.5 py-2 text-xs font-bold text-[#070B14] transition hover:bg-cyan-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Guest Page
            </a>
          </div>
        </div>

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

      {copiedMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-slate-900 px-4 py-3 text-sm font-bold text-emerald-300 shadow-2xl">
          <Check className="h-4 w-4" />
          {copiedMsg}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 animate-fade-up">
        {/* TAB 1: ROYAL WEDDING QR STANDEE DESIGNER */}
        {tab === "qr" && (() => {
          const activeFrame = STANDEE_FRAMES.find((fr) => fr.id === standeeFrame) || STANDEE_FRAMES[0];
          const instaHandle = normalizeInstagramHandle(studio?.instagram);
          return (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            <div className="lg:col-span-6 flex justify-center">
              <div
                id="qr-standee-print"
                className={`relative w-full max-w-[440px] overflow-hidden border-4 p-6 text-center shadow-2xl transition-all duration-300 ${activeFrame.cardRadius} ${activeTheme.cardBg} ${activeTheme.border}`}
              >
                <div className={`pointer-events-none absolute inset-2.5 ${activeFrame.innerClass}`} />

                <div className="relative z-10 flex flex-col items-center">
                  {studio?.logoUrl && (
                    <img
                      src={studio.logoUrl}
                      alt={studio.name}
                      className="mb-2 h-16 w-16 rounded-full border-2 border-[#FFD54F] bg-white object-cover shadow-lg"
                    />
                  )}
                  <h3 className={`font-royal-serif text-3xl font-extrabold tracking-tight ${activeTheme.studioText}`}>
                    {studio?.name || "Your Studio"}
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

                {qrUrl && (
                  <div className="relative z-10 mx-auto mt-5 inline-block rounded-3xl bg-white p-3.5 shadow-2xl">
                    <div className={`overflow-hidden rounded-2xl border-4 p-1 ${activeTheme.qrRing}`}>
                      <img src={qrUrl} alt="Wedding QR Code" className="h-56 w-56 sm:h-60 sm:w-60" />
                    </div>
                  </div>
                )}

                {showInstagramBadge && instaHandle && (
                  <div className="relative z-10 mt-3.5 flex justify-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-pink-400/60 bg-slate-950/75 px-4 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md">
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full"
                        style={{ background: "linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)" }}
                      >
                        <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="2.4">
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
                        </svg>
                      </span>
                      Follow {instaHandle}
                    </span>
                  </div>
                )}

                <div
                  className={`relative z-10 mt-5 rounded-full border-2 px-5 py-2.5 shadow-xl ${activeTheme.ribbon}`}
                >
                  <p className={`${activeFont.cssClass} text-3xl leading-tight sm:text-4xl`}>
                    ♥ {wedding.title} ♥
                  </p>
                </div>

                <div
                  className={`relative z-10 mx-auto mt-2.5 inline-block max-w-full rounded-full border px-5 py-1.5 shadow ${activeTheme.subRibbon}`}
                >
                  <p className="font-royal-serif truncate text-xs font-bold tracking-wide sm:text-sm">
                    {standeeSubtitle.trim() || `Wedding Memories • ${wedding.date} • ${wedding.city}`}
                  </p>
                </div>

                <p className={`relative z-10 mt-5 text-xs font-extrabold tracking-wider ${activeTheme.ctaText}`}>
                  SCAN QR • 1 SELFIE • GET YOUR HD PHOTOS
                </p>
                <p className={`relative z-10 mt-1 text-[10px] font-semibold ${activeTheme.footerText}`}>
                  Powered by ShadiSnap AI
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="glass-card rounded-3xl p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Palette className="h-5 w-5 text-[#FFD54F]" />
                    <h3 className="text-lg font-bold text-white">Royal Standee Studio</h3>
                  </div>
                  <span className="rounded-full bg-[#FBBF24]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#FBBF24]">
                    9 Themes · 5 Frames · 10 Fonts
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400">Standee Color Theme (9 Luxury Palettes)</label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {STANDEE_THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setStandeeTheme(t.id)}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                          standeeTheme === t.id
                            ? "border-[#FFD54F] bg-[#FFD54F]/15 text-[#FFD54F]"
                            : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                          style={{ backgroundColor: t.swatch }}
                        />
                        <span className="truncate">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400">Card Design & Frame Style (5 Styles)</label>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {STANDEE_FRAMES.map((fr) => (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => setStandeeFrame(fr.id)}
                        className={`rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                          standeeFrame === fr.id
                            ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#7DD3FC]"
                            : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        {fr.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-400">QR Center Logo</label>
                    {instaHandle && (
                      <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-pink-300">
                        <input
                          type="checkbox"
                          checked={showInstagramBadge}
                          onChange={(e) => setShowInstagramBadge(e.target.checked)}
                          className="h-3.5 w-3.5 accent-pink-500"
                        />
                        Show {instaHandle} badge
                      </label>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      { id: "studio-logo", label: "Studio Logo" },
                      { id: "instagram", label: instaHandle ? "Instagram Logo" : "Instagram Icon" },
                      { id: "studio-initials", label: `Studio (${studio?.initials || "ST"})` },
                      { id: "shadisnap", label: "ShadiSnap (SS)" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setQrLogoMode(opt.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition ${
                          qrLogoMode === opt.id
                            ? opt.id === "instagram"
                              ? "border-pink-400 bg-pink-500/20 text-pink-200"
                              : "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                            : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        {opt.id === "instagram" && (
                          <span
                            className="inline-block h-3 w-3 rounded-full"
                            style={{ background: "linear-gradient(45deg,#FEDA75,#D62976,#4F5BD5)" }}
                          />
                        )}
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <Type className="h-3.5 w-3.5 text-[#FFD54F]" /> Couple Name Style (10 Luxury Fonts)
                  </label>
                  <div className="mt-2 grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                    {COUPLE_FONTS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCoupleFontId(f.id)}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          coupleFontId === f.id
                            ? "border-[#FFD54F] bg-[#FFD54F]/15 text-[#FFD54F]"
                            : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        <p className={`${f.cssClass} truncate text-lg leading-none`}>{wedding?.title || "Rahul & Anjali"}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{f.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400">
                    Event Subtitle Ribbon (Optional)
                  </label>
                  <input
                    value={standeeSubtitle}
                    onChange={(e) => setStandeeSubtitle(e.target.value)}
                    placeholder={`Wedding Memories • ${wedding.date} • ${wedding.city}`}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FFD54F]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    disabled={exportingPoster || !qrUrl}
                    onClick={handleDownloadPoster}
                    className="glow-gold flex items-center justify-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-3 text-xs font-extrabold text-[#070B14] transition hover:bg-amber-300 disabled:opacity-60"
                  >
                    <ImageDown className="h-4 w-4" />
                    {exportingPoster ? "Rendering HD..." : "Download HD Poster PNG"}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#00E5FF]/15 px-4 py-3 text-xs font-extrabold text-[#00E5FF] transition hover:bg-[#00E5FF]/25"
                  >
                    <Printer className="h-4 w-4" />
                    Print A4 Standee
                  </button>
                </div>

                {qrUrl && (
                  <a
                    href={qrUrl}
                    download={`${wedding.id}_QR.png`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-300 hover:border-slate-500 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Square QR Only
                  </a>
                )}
              </div>

              <div className="glass-card rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">Share Links</h3>
                  <button
                    onClick={() => {
                      const reviewLine = studio?.googleReviewUrl?.trim()
                        ? `\n\n⭐ Hamara kaam pasand aaya ho to ek Google Review zaroor dein:\n${studio.googleReviewUrl.trim()}`
                        : "";
                      const invite = `Namaste! 🙏 *${wedding.title}* ki sabhi HD Wedding Photos ab live hain!\n\nApni saari photos 2 second me paane ke liye link open karein:\n${guestLink}${reviewLine}\n\n— *${studio?.name || "ShadiSnap Studio"}*`;
                      navigator.clipboard.writeText(invite);
                      flashCopy("WhatsApp Invite Message Copied!");
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Copy WhatsApp Invite
                  </button>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400">Guest Selfie Link</label>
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
                    Family Master Link (PIN: {wedding.familyPin})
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
                        flashCopy("Family Link Copied!");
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
          );
        })()}

        {/* TAB 2: TURBO PARALLEL BULK UPLOAD + GROUP AI SCAN */}
        {tab === "upload" && (
          <div className="space-y-6">
            <div className="glass-card rounded-3xl border-2 border-dashed border-[#00E5FF]/40 p-6 sm:p-7 text-center">
              {uploadState.running ? (
                <div className="py-2 space-y-4">
                  <ShadiSnapLoader label="ShadiSnap Turbo AI" sublabel={uploadState.status} />
                  {uploadState.total > 0 && (
                    <div className="mx-auto max-w-xl space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-200">
                        <span>
                          {uploadState.percent || Math.round((uploadState.done / uploadState.total) * 100)}% Uploaded • {uploadState.done} / {uploadState.total} Photos
                        </span>
                        <span className="text-[#FFD54F]">
                          {uploadState.etaText || "Calculating time..."}
                        </span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FFD54F] transition-all duration-300"
                          style={{
                            width: `${uploadState.percent || Math.round((uploadState.done / uploadState.total) * 100)}%`,
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Screen sleep lock active hai — upload poora hone tak tab band na karein.
                      </p>
                      <button
                        onClick={() => {
                          cancelUploadRef.current = true;
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        <StopCircle className="h-4 w-4" />
                        Pause / Stop (Resume Safe)
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Upload className="mx-auto h-9 w-9 text-[#38BDF8]" />
                  <h2 className="mt-3 text-xl font-extrabold text-white">
                    Pro Fast Photo Upload
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Folder select karein ya Google Drive link paste karein — 8x Turbo Speed active hai!
                  </p>
                  <div className="mt-2.5 flex justify-center">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${awsActive ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300" : "border-amber-400/40 bg-amber-400/10 text-[#FBBF24]"}`}>
                      <Zap className="h-3.5 w-3.5" />
                      {awsActive ? "Turbo 8x Upload + AWS 99.8% Cloud AI Ready" : "Turbo 8x Upload Ready"}
                    </span>
                  </div>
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
                ref={folderInputRef}
                type="file"
                multiple
                webkitdirectory=""
                directory=""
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
              <input
                ref={replaceFolderInputRef}
                type="file"
                multiple
                webkitdirectory=""
                directory=""
                onChange={handleReplaceEdited}
                className="hidden"
              />

              <div data-tour="wc-upload-btns" className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  disabled={uploadState.running}
                  onClick={() => folderInputRef.current?.click()}
                  className="btn-royal flex items-center gap-2 rounded-xl px-6 py-3 text-xs sm:text-sm disabled:opacity-50"
                >
                  <FolderOpen className="h-4 w-4" />
                  Select Folder (Pro Fast)
                </button>
                <button
                  type="button"
                  disabled={uploadState.running}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl border border-[#38BDF8]/50 bg-[#38BDF8]/15 px-5 py-3 text-xs font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/25 disabled:opacity-50 sm:text-sm"
                >
                  <Upload className="h-4 w-4" />
                  Select Photos
                </button>
              </div>

              {/* 1-Click AI Face Index & Group Photo Boost Controls */}
              {activePhotos.length > 0 && !uploadState.running && (
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  {unscannedCount > 0 && (
                    <button
                      onClick={() => handleRunAIScanOnExisting(false)}
                      className="glow-gold flex items-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-2.5 text-xs font-extrabold text-[#070B14] hover:bg-amber-300"
                    >
                      <ScanFace className="h-4 w-4" />
                      Run AI Face Scan on {unscannedCount} Unscanned Photos
                    </button>
                  )}
                  <button
                    onClick={() => handleRunAIScanOnExisting(true)}
                    className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-[#00E5FF] hover:text-[#00E5FF]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#00E5FF]" />
                    Re-Scan All Group Photos (2x2 High-Accuracy)
                  </button>
                </div>
              )}

              {/* Google Drive Folder Link Importer */}
              <form
                onSubmit={handleDriveImport}
                className="mx-auto mt-6 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    value={driveUrl}
                    onChange={(e) => setDriveUrl(e.target.value)}
                    placeholder="Paste Public Google Drive Folder Link..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-xs text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploadState.running}
                  className="rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#00E5FF] hover:text-[#070B14]"
                >
                  Import Drive Folder
                </button>
              </form>
              {driveStatus && <p className="mt-2 text-xs text-amber-300">{driveStatus}</p>}

              {uploadState.status && !uploadState.running && (
                <div className="mt-4 flex flex-col items-center gap-2.5">
                  <p className="text-xs font-bold text-emerald-400">{uploadState.status}</p>
                  {failedUploadFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => processFilesList(failedUploadFiles)}
                      className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2 text-xs font-extrabold text-[#FFD54F] hover:bg-amber-500/25"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry {failedUploadFiles.length} Failed Photo(s)
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Multi-Folder Tabs + 1st -> 2nd -> 3rd Order Control (Only when 2+ folders exist) */}
            {availableFolders.length >= 2 && (
              <div className="glass-card rounded-2xl border border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Folder className="h-4 w-4 text-[#FFD54F]" />
                    <span className="text-xs font-extrabold text-white">
                      Folders ({availableFolders.length}) • Family ko bhi yahi sequence dikhega
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    ◀ / ▶ dabakar 1st, 2nd, 3rd order set karein
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFolderTab("all");
                      setVisibleGalleryCount(60);
                    }}
                    className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                      activeFolderTab === "all"
                        ? "border-[#FFD54F] bg-[#FFD54F] text-[#070B14]"
                        : "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"
                    }`}
                  >
                    All Photos ({activePhotos.length})
                  </button>
                  {availableFolders.map((fname, idx) => (
                    <div
                      key={fname}
                      className={`inline-flex items-center overflow-hidden rounded-xl border transition ${
                        activeFolderTab === fname
                          ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                          : "border-slate-700 bg-slate-900 text-slate-200"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveFolder(fname, -1)}
                        title="Move Earlier"
                        className="px-1.5 py-1.5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-25"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveFolderTab(fname);
                          setVisibleGalleryCount(60);
                        }}
                        className="px-2 py-1.5 text-xs font-bold"
                      >
                        <span className="mr-1 text-[10px] opacity-70">{idx + 1}.</span>
                        {fname} ({folderCounts[fname] || 0})
                      </button>
                      <button
                        type="button"
                        disabled={idx === availableFolders.length - 1}
                        onClick={() => handleMoveFolder(fname, 1)}
                        title="Move Later"
                        className="px-1.5 py-1.5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-25"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {visibleGalleryPhotos.map((p) => {
                const pFolder = folderMeta?.photoFolders?.[p.id] || "";
                return (
                <div key={p.id} className="glass-card group relative overflow-hidden rounded-2xl">
                  <img
                    src={p.dataUrl}
                    alt={p.fileName}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover"
                  />
                  <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                    <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#00E5FF] backdrop-blur-md">
                      {p.faceCount || 0} Faces
                    </span>
                    {pFolder && availableFolders.length >= 2 && (
                      <span className="rounded-full bg-slate-900/85 px-2 py-0.5 text-[10px] font-bold text-[#FFD54F] backdrop-blur-md">
                        {pFolder}
                      </span>
                    )}
                    {p.albumSelected && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        Album ❤️
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 p-2">
                    <p className="truncate text-[11px] font-semibold text-slate-200">{p.fileName}</p>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={rotatingPhotoId === p.id || uploadState.running}
                        onClick={() => handleRotatePhoto(p)}
                        title="Rotate 90° Sidha Karein"
                        className="flex items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/15 p-1 text-[#FFD54F] transition hover:bg-[#FFD54F] hover:text-[#050816] disabled:opacity-50"
                      >
                        <RotateCw className={`h-3 w-3 ${rotatingPhotoId === p.id ? "animate-spin" : ""}`} />
                      </button>
                      <button
                        type="button"
                        disabled={scanningPhotoId === p.id || uploadState.running}
                        onClick={() => handleScanSinglePhoto(p)}
                        title="Manual AI Face Scan (Single Photo)"
                        className="flex items-center gap-1 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-2 py-1 text-[10px] font-bold text-[#7DD3FC] transition hover:bg-[#38BDF8] hover:text-[#050816] disabled:opacity-50"
                      >
                        <ScanFace className={`h-3 w-3 ${scanningPhotoId === p.id ? "animate-spin" : ""}`} />
                        {scanningPhotoId === p.id ? "..." : "Scan"}
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>

            {filteredGalleryPhotos.length > visibleGalleryCount && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-xs text-slate-400">
                  Showing {visibleGalleryPhotos.length} of {filteredGalleryPhotos.length} photos
                </p>
                <button
                  type="button"
                  onClick={() => setVisibleGalleryCount((c) => c + 60)}
                  className="rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/15 px-6 py-2.5 text-xs font-extrabold text-[#00E5FF] hover:bg-[#00E5FF]/25"
                >
                  Load Next 60 Photos
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ALBUM PRINT SELECTED */}
        {tab === "album" && (
          <div className="space-y-6">
            <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-white">
                  Album Selection ({selectedPhotos.length} /{" "}
                  {wedding.albumLimit > 0 ? wedding.albumLimit : "Unlimited"})
                </h2>
                <form onSubmit={handleSaveAlbumLimit} className="flex flex-wrap items-center gap-2">
                  <label className="text-[11px] font-semibold text-slate-400">
                    Family Album Target:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5000"
                    value={albumLimitInput}
                    onChange={(e) => setAlbumLimitInput(e.target.value)}
                    placeholder="Unlimited (e.g. 200)"
                    className="w-36 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white outline-none focus:border-[#FFD54F]"
                  />
                  <button
                    type="submit"
                    disabled={savingAlbumLimit}
                    className="rounded-lg bg-slate-800 px-3 py-1 text-[11px] font-bold text-[#FFD54F] hover:bg-slate-700 disabled:opacity-50"
                  >
                    {savingAlbumLimit ? "..." : "Set Limit"}
                  </button>
                </form>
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
                    downloadWindowsSortBat(wedding.title, selectedPhotos, editPhotos, folderMeta?.photoFolders || {});
                    flashCopy("Windows .BAT Sorter Downloaded!");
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
                No album photos selected yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {selectedPhotos.map((p) => (
                  <div key={p.id} className="glass-card overflow-hidden rounded-2xl border-rose-500/40">
                    <img src={p.dataUrl} alt={p.fileName} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                    <div className="p-3">
                      <p className="truncate text-xs font-bold text-white">{p.fileName}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: NEEDS EDITING */}
        {tab === "editing" && (
          <div className="space-y-5">
            <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-6">
              <h2 className="text-lg font-bold text-white">Edit Requests ({editPhotos.length})</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => replaceFolderInputRef.current?.click()}
                  className="glow-gold flex items-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-2.5 text-xs font-extrabold text-[#070B14]"
                >
                  <FolderOpen className="h-4 w-4" />
                  Replace Edited Folder
                </button>
                <button
                  onClick={() => replaceInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-slate-200 hover:border-[#FFD54F]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Select Files
                </button>
              </div>
            </div>

            {editPhotos.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
                No pending edit requests.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {editPhotos.map((p) => (
                  <div key={p.id} className="glass-card overflow-hidden rounded-2xl border-amber-500/40">
                    <img src={p.dataUrl} alt={p.fileName} loading="lazy" className="aspect-[4/3] w-full object-cover" />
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
                          "{p.editNote}"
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

        {/* TAB 5: CLEANUP */}
        {tab === "deleted" && (
          <div className="space-y-5">
            <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
              <h2 className="text-lg font-bold text-white">
                Deleted & Private ({deletedPhotos.length})
              </h2>
              {photos.length > 0 && (
                <button
                  onClick={() => {
                    setConfirmDialog({
                      title: "Clear All Wedding Photos?",
                      message: "Is wedding ki saari cloud photos delete ho jayengi. Guest leads safe rahenge.",
                      confirmLabel: "Clear Storage",
                      variant: "danger",
                      onConfirm: async () => {
                        setConfirmDialog(null);
                        await Promise.all([clearWeddingPhotosOnly(wedding.id), deleteWeddingAwsCollection(wedding.id)]);
                        flashCopy("Photos Cleared! Leads Safe.");
                        refresh();
                      },
                    });
                  }}
                  className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All Photos (Keep Leads)
                </button>
              )}
            </div>
            {deletedPhotos.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
                No deleted or private photos.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {deletedPhotos.map((p) => (
                  <div key={p.id} className="glass-card overflow-hidden rounded-2xl border-rose-500/30">
                    <img
                      src={p.dataUrl}
                      alt={p.fileName}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover opacity-65"
                    />
                    <div className="p-3">
                      <p className="truncate text-xs font-bold text-white">{p.fileName}</p>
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
                            flashCopy("Wiped!");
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

        {/* TAB 6: GUEST LEADS */}
        {tab === "leads" && (
          <div className="glass-card overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-6">
              <div>
                <h2 className="text-lg font-bold text-white">Guest Leads ({leads.length})</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Saved selfies download ke 7 din baad storage bachane ke liye auto-clean ho jaati hain.
                </p>
              </div>
              {leads.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={async () => {
                      flashCopy("Matching all saved selfies...");
                      await recomputeAllGuestMatches(wedding.id, 0.44);
                      flashCopy("All Guests Matched!");
                      refresh();
                    }}
                    className="flex items-center gap-2 rounded-xl bg-[#FFD54F] px-4 py-2 text-xs font-extrabold text-[#070B14] hover:bg-amber-300"
                  >
                    <Sparkles className="h-4 w-4" />
                    Auto-Match All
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
                      a.download = `${wedding.id}_leads.csv`;
                      a.click();
                      flashCopy("CSV Exported!");
                    }}
                    className="flex items-center gap-2 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-4 py-2 text-xs font-bold text-[#00E5FF] hover:bg-[#00E5FF]/20"
                  >
                    <Download className="h-4 w-4" />
                    Export CSV
                  </button>
                </div>
              )}
            </div>
            {leads.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-400">No guest selfies yet.</div>
            ) : (
              <div className="divide-y divide-slate-800">
                {leads.map((lead) => {
                  const waNum = (lead.whatsapp || "").replace(/\D/g, "");
                  const personalLink = lead.token ? `${guestLink}?guest=${lead.token}` : guestLink;
                  const reviewSuffix = studio?.googleReviewUrl?.trim()
                    ? `\n\n⭐ Hamara kaam pasand aaya ho to ek Google Review zaroor dein: ${studio.googleReviewUrl.trim()}`
                    : "";
                  const waText = encodeURIComponent(
                    `Namaste ${lead.name} ji! ${wedding.title} ki aapki ${lead.matchedCount} HD photos ready hain (dobara selfie lene ki zaroorat nahi, seedha photos khul jayengi):\n${personalLink}${reviewSuffix}\n\n— ${studio?.name}`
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
                              BOOKING ★
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {lead.whatsapp || "No WhatsApp"} •{" "}
                          <strong className="text-[#00E5FF]">{lead.matchedCount} photos</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {waNum && (
                          <a
                            href={`https://wa.me/${waNum.startsWith("91") ? waNum : `91${waNum}`}?text=${waText}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-[#070B14] hover:bg-emerald-400"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Send WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead)}
                          title="Delete Contact"
                          className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-2 text-rose-400 transition hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FAMILY SUBMITTED NOTIFICATION POPUP */}
      {showFamilySubmitPopup && familySubmission && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="glass-card relative w-full max-w-md rounded-3xl border border-emerald-400/50 p-6 text-center shadow-2xl animate-fade-up">
            <button
              type="button"
              onClick={dismissFamilySubmitPopup}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <Bell className="h-7 w-7" />
            </div>
            <span className="mt-3 inline-block rounded-full bg-emerald-500/15 px-3 py-0.5 text-[11px] font-extrabold text-emerald-300">
              FAMILY UPDATE LIVE
            </span>
            <h3 className="mt-2 text-2xl font-extrabold text-white">
              Family Ne Selection Submit Kar Diya! 🎉
            </h3>
            <p className="mt-1.5 text-xs text-slate-300">
              <strong>{wedding?.title}</strong> ki family ne saari photos check karke apni final list bhej di hai.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#050816]/80 p-3">
              <div>
                <p className="text-xl font-extrabold text-rose-400">{familySubmission.albumCount ?? selectedPhotos.length}</p>
                <p className="text-[10px] text-slate-400">Album ❤️</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#38BDF8]">{familySubmission.editCount ?? editPhotos.length}</p>
                <p className="text-[10px] text-slate-400">Edit Notes</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-amber-400">{familySubmission.deletedCount ?? deletedPhotos.length}</p>
                <p className="text-[10px] text-slate-400">Deleted</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  dismissFamilySubmitPopup();
                  setTab("album");
                }}
                className="btn-royal rounded-xl py-3 text-xs"
              >
                Open Album Print ❤️
              </button>
              <button
                type="button"
                onClick={() => {
                  dismissFamilySubmitPopup();
                  setTab("editing");
                }}
                className="rounded-xl border border-[#38BDF8]/50 bg-[#38BDF8]/15 py-3 text-xs font-extrabold text-[#7DD3FC] hover:bg-[#38BDF8]/25"
              >
                Check Edit Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SIMPLE HINGLISH INTERACTIVE GUIDE */}
      <GuidedTour
        tourKey="wedding_control_v6"
        title="Wedding Control Guide"
        steps={[
          {
            title: "Step 1: QR Standee & Links Share Karein",
            desc: "QR Standee tab me 9 color themes, 5 designs, 10 fonts aur Instagram center logo choose karke HD poster download karein aur WhatsApp invite share karein.",
          },
          {
            title: "Step 2: Pro Fast Upload & Manual AI Scan",
            desc: "Upload tab me 'Select Folder (Pro Fast)' se poora folder 1 click me upload karein ya Google Drive link paste karein. Aap saari photos ek sath ya kisi 1 photo ko manually 'Scan' button se scan kar sakte hain.",
          },
          {
            title: "Step 3: Family Selection & 1-Click RAW Sort",
            desc: "Jaise hi family photos choose karke Final Submit karegi, aapko turant screen par popup aayega! Phir Album tab se .BAT file download karke 1 click me saari RAW files alag folder me copy kar lein.",
          },
          {
            title: "Step 4: Guest Leads Manage Karein",
            desc: "Guest Leads tab me har mehmaan ka WhatsApp number aur photo link milega — aap seedha WhatsApp bhej sakte hain ya kisi bhi contact ko Delete kar sakte hain.",
          },
        ]}
      />

      <ConfirmModal
        open={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        variant={confirmDialog?.variant || "danger"}
        onConfirm={() => confirmDialog?.onConfirm?.()}
        onCancel={() => setConfirmDialog(null)}
      />

      {/* Edit Wedding Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit Wedding Details</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditWedding} className="mt-5 space-y-4">
              {isTrialIdentityLocked && (
                <div className="rounded-2xl border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-3.5 py-2.5 text-[11px] font-semibold text-[#FDE68A]">
                  Free Trial Security: Couple Name, Date & City lock hain. Pro Unlimited activate hone ke baad edit kar sakte hain.
                </div>
              )}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>Couple Name *</span>
                  {isTrialIdentityLocked && <span className="text-[10px] text-[#FBBF24]">Locked</span>}
                </label>
                <input
                  required
                  disabled={isTrialIdentityLocked}
                  value={editForm.title || ""}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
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
                    value={editForm.date || ""}
                    onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                    className={`mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none ${
                      isTrialIdentityLocked ? "cursor-not-allowed opacity-55" : ""
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">City</label>
                  <input
                    disabled={isTrialIdentityLocked}
                    value={editForm.city || ""}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className={`mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none ${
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
                    value={editForm.familyPin || ""}
                    onChange={(e) => setEditForm({ ...editForm, familyPin: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-[#FFD54F] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Album Limit (Optional)</label>
                  <input
                    type="number"
                    placeholder="Unlimited"
                    value={editForm.albumLimit || ""}
                    onChange={(e) => setEditForm({ ...editForm, albumLimit: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#FFD54F] py-3 text-sm font-extrabold text-[#070B14] transition hover:bg-amber-300"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
