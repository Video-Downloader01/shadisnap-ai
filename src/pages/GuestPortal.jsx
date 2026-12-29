import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useParams, useSearchParams } from "react-router-dom";
import {
  Camera,
  Upload,
  Download,
  Heart,
  Trash2,
  Lock,
  Sparkles,
  MessageCircle,
  KeyRound,
  X,
  Check,
  Loader2,
  FolderDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
} from "lucide-react";
import {
  getStudioById,
  getWeddings,
  getPhotosByWedding,
  updatePhoto,
  addLead,
  markLeadBookingEnquiry,
  matchPhotosInCloud,
  getLeadByToken,
  submitFamilySelection,
  getFamilySubmission,
  saveLeadSelfieMeta,
  getLeadSelfieMeta,
  markLeadDownloaded,
  cleanupExpiredLeadSelfies,
  getWeddingFolderMeta,
} from "../lib/db";
import ShadiSnapLoader from "../components/ShadiSnapLoader";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import SocialUnlockGate, { getValidInstagramUrl } from "../components/SocialUnlockGate";
import GuidedTour from "../components/GuidedTour";
import { isCloudEnabled, uploadImageToCloudinary } from "../lib/cloudConfig";
import { extractSelfieDescriptor, matchPhotosBySelfie, STRICT_FACE_THRESHOLD, BALANCED_FACE_THRESHOLD } from "../lib/faceEngine";
import { getCloudAIStatus, searchSelfieInAwsRekognition } from "../lib/rekognitionClient";
import { applyStudioWatermark, compressToHD, naturalCompare, sortPhotosByFolderAndSequence, rotatePhotoUrl90 } from "../lib/imageTools";
import {
  verifyPinConstantTime,
  getRemainingLockSeconds,
  recordFailedAttempt,
  clearLockAttempts,
} from "../lib/security";

const EDIT_TAGS = [
  "Dark Face - Brighten",
  "Too Much Light",
  "Skin Retouch",
  "Remove Background",
];

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function shrinkSelfieDataUrl(dataUrl, maxDim = 360, quality = 0.78) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const out = c.toDataURL("image/jpeg", quality);
      c.width = 0;
      c.height = 0;
      resolve(out);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function GuestPortal() {
  const { weddingId } = useParams();
  const [searchParams] = useSearchParams();
  const [studio, setStudio] = useState(null);
  const [wedding, setWedding] = useState(null);
  const [allPhotos, setAllPhotos] = useState([]);

  // Mode: 'guest-selfie' | 'guest-gallery' | 'family-pin' | 'family-album'
  const [mode, setMode] = useState(
    searchParams.get("mode") === "family" ? "family-pin" : "guest-cover"
  );

  // Guest state
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [selfiePreview, setSelfiePreview] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const [matchedPhotos, setMatchedPhotos] = useState([]);
  const [strictMode, setStrictMode] = useState(true);
  const [lastDescriptor, setLastDescriptor] = useState(null);
  const [awsActive, setAwsActive] = useState(false);
  const [socialUnlocked, setSocialUnlocked] = useState(() => {
    try {
      return Boolean(localStorage.getItem(`ss_social_unlock_${weddingId}`));
    } catch {
      return false;
    }
  });
  const [currentLead, setCurrentLead] = useState(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Family Master PIN state
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [activePhoto, setActivePhoto] = useState(null);
  const [lightboxSource, setLightboxSource] = useState("family"); // 'guest' | 'family'
  const [slideDir, setSlideDir] = useState(""); // 'next' | 'prev' | ''
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [heartPopId, setHeartPopId] = useState(null);
  const [quickToast, setQuickToast] = useState("");
  const [rotatingId, setRotatingId] = useState(null);
  const [confirmDeletePhoto, setConfirmDeletePhoto] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [familySubmittedInfo, setFamilySubmittedInfo] = useState(null);
  const [submittingFamily, setSubmittingFamily] = useState(false);
  const [phoneWarning, setPhoneWarning] = useState("");
  const [editModalPhoto, setEditModalPhoto] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customNote, setCustomNote] = useState("");
  const [familyFilter, setFamilyFilter] = useState("all"); // 'all' | 'selected' | 'edit' | 'private'
  const [folderMeta, setFolderMeta] = useState({ folderOrder: [], photoFolders: {} });
  const [familyFolderTab, setFamilyFolderTab] = useState("all");
  const [familyVisibleCount, setFamilyVisibleCount] = useState(60);
  const [savedSelfieUrl, setSavedSelfieUrl] = useState("");
  const [lightboxImgReady, setLightboxImgReady] = useState(false);
  const loadMoreSentinelRef = useRef(null);

  const touchStartRef = useRef({ x: 0, y: 0, active: false });
  const wheelLockRef = useRef(0);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const selfieFileRef = useRef(null);

  async function refresh() {
    setPageLoading(true);
    const [wList, pList, fMeta] = await Promise.all([
      getWeddings(),
      getPhotosByWedding(weddingId),
      getWeddingFolderMeta(weddingId),
    ]);
    const found = wList.find((w) => w.id === weddingId) || null;
    const st = await getStudioById(found?.studioId);
    const aiStatus = await getCloudAIStatus();
    setAwsActive(Boolean(aiStatus.awsEnabled));
    setStudio(st);
    setWedding(found);
    setFolderMeta(fMeta || { folderOrder: [], photoFolders: {} });
    setAllPhotos(sortPhotosByFolderAndSequence(pList, fMeta || {}));

    // Background 7-day post-download selfie storage cleanup
    cleanupExpiredLeadSelfies(weddingId).catch(() => {});

    const guestToken = searchParams.get("guest");
    const isFamilyModeParam = searchParams.get("mode") === "family";
    let cachedLocal = null;
    try {
      const rawCache = localStorage.getItem(`ss_guest_selfie_${weddingId}`);
      if (rawCache) {
        const parsed = JSON.parse(rawCache);
        if (parsed.downloadedAt && Date.now() - parsed.downloadedAt >= SEVEN_DAYS_MS) {
          localStorage.removeItem(`ss_guest_selfie_${weddingId}`);
        } else {
          cachedLocal = parsed;
        }
      }
    } catch {
      // ignore storage errors
    }

    const effectiveToken = guestToken || (!isFamilyModeParam ? cachedLocal?.token : null);
    if (found && (effectiveToken || (!isFamilyModeParam && cachedLocal?.selfieUrl))) {
      const lead = effectiveToken ? await getLeadByToken(effectiveToken) : null;
      const meta = lead ? await getLeadSelfieMeta(lead.id) : null;
      const activeSelfieUrl = (!meta?.expired && meta?.selfieUrl) || cachedLocal?.selfieUrl || "";

      if (lead) {
        setCurrentLead(lead);
        setGuestName(lead.name || cachedLocal?.name || "");
        setGuestPhone(lead.whatsapp || cachedLocal?.phone || "");
      } else if (cachedLocal) {
        setGuestName(cachedLocal.name || "");
        setGuestPhone(cachedLocal.phone || "");
      }

      if (activeSelfieUrl) {
        setSavedSelfieUrl(activeSelfieUrl);
        setSelfiePreview(activeSelfieUrl);
      }

      if (!isFamilyModeParam && (activeSelfieUrl || lead?.selfieDescriptor)) {
        let autoMatches = [];
        if (aiStatus.awsEnabled && activeSelfieUrl) {
          try {
            const awsRes = await searchSelfieInAwsRekognition(weddingId, activeSelfieUrl, 78);
            if (awsRes.ok) {
              const scoreMap = new Map((awsRes.matches || []).map((m) => [m.photoId, m.matchScore]));
              autoMatches = pList
                .filter((p) => !p.deleted && !p.privateOnly && scoreMap.has(p.id))
                .map((p) => ({ ...p, matchScore: scoreMap.get(p.id) }))
                .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
            }
          } catch {
            // fallback below
          }
        }
        if (autoMatches.length === 0 && lead?.selfieDescriptor) {
          autoMatches = isCloudEnabled
            ? (await matchPhotosInCloud(weddingId, lead.selfieDescriptor, STRICT_FACE_THRESHOLD)) || []
            : matchPhotosBySelfie(lead.selfieDescriptor, pList, STRICT_FACE_THRESHOLD);
          setLastDescriptor(lead.selfieDescriptor);
        }
        setMatchedPhotos(autoMatches);
        setMode("guest-gallery");
      }
    }
    try {
      const sub = await getFamilySubmission(weddingId);
      if (sub) setFamilySubmittedInfo(sub);
    } catch {
      // ignore
    }
    setPageLoading(false);
  }

  useEffect(() => {
    refresh();
    return () => stopCamera();
  }, [weddingId]);

  async function startCamera() {
    setScanError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1080 },
          height: { ideal: 1440 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setScanError("Camera permission denied — use 'Upload Selfie' below.");
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }

  function captureSelfieFromCamera() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setScanError("Camera is initializing — please tap again in a second.");
      return;
    }
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const canvas = document.createElement("canvas");
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext("2d");
    // Mirror horizontally so saved selfie matches real front-camera preview
    ctx.translate(vw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, vw, vh);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.93);
    canvas.width = 0;
    canvas.height = 0;
    setScanError("");
    setSelfiePreview(dataUrl);
    stopCamera();
  }

  async function handleSelfieFileUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setScanError("");
    try {
      // Resize 12MP-50MP phone gallery selfies down to clean 960px JPEG (prevents iOS/Android blank canvas!)
      const { dataUrl } = await compressToHD(file, 960, 0.9);
      setSelfiePreview(dataUrl);
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => setSelfiePreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  }

  async function handleFindMyPhotos(e) {
    e.preventDefault();
    setPhoneWarning("");
    const phoneDigits = (guestPhone || "").replace(/\D/g, "");
    if (!guestName.trim()) {
      setScanError("Kripya apna naam likhein.");
      return;
    }
    if (phoneDigits.length < 10) {
      setPhoneWarning(
        "WhatsApp number bharna zaroori hai! Agar aap WhatsApp number nahi bharoge to baad me aapki shaadi ki HD photos aapko nahi mil payengi."
      );
      return;
    }
    if (!selfiePreview) {
      setScanError("Please capture or upload a clear front-facing selfie.");
      return;
    }
    setScanning(true);
    setScanError("");
    try {
      let matches = [];
      let savedDescriptor = null;

      // PRIMARY ENGINE: AWS Rekognition (99.8% accuracy, 0.2s cloud search!)
      if (awsActive) {
        const awsRes = await searchSelfieInAwsRekognition(weddingId, selfiePreview, 78);
        if (awsRes.ok) {
          const scoreMap = new Map((awsRes.matches || []).map((m) => [m.photoId, m.matchScore]));
          matches = allPhotos
            .filter((p) => !p.deleted && !p.privateOnly && scoreMap.has(p.id))
            .map((p) => ({ ...p, matchScore: scoreMap.get(p.id) }))
            .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
        } else if (!awsRes.fallback) {
          setScanning(false);
          setScanError(awsRes.error || "No face detected — please take a clear front-facing selfie.");
          return;
        }
      }

      // BACKUP / FALLBACK ENGINE: Browser AI when AWS is not enabled
      if (!awsActive) {
        const res = await extractSelfieDescriptor(selfiePreview);
        if (!res.ok) {
          setScanning(false);
          setScanError(res.error);
          return;
        }
        savedDescriptor = res.descriptor;
        if (isCloudEnabled) {
          matches = (await matchPhotosInCloud(weddingId, res.descriptor, STRICT_FACE_THRESHOLD)) || [];
        } else {
          matches = matchPhotosBySelfie(res.descriptor, allPhotos, STRICT_FACE_THRESHOLD);
        }
      }

      const lead = await addLead({
        weddingId,
        studioId: wedding?.studioId || "",
        name: guestName.trim(),
        whatsapp: guestPhone.trim(),
        matchedCount: matches.length,
        selfieDescriptor: savedDescriptor,
      });
      // Save lightweight compressed selfie (~15KB) so guest NEVER has to take selfie again
      let persistedSelfieUrl = "";
      try {
        const smallSelfie = await shrinkSelfieDataUrl(selfiePreview, 360, 0.78);
        persistedSelfieUrl = await uploadImageToCloudinary(
          smallSelfie,
          `selfie_${lead.token || Date.now()}.jpg`,
          studio,
          `${weddingId}/guest-selfies`,
          { timeoutMs: 12000, maxRetries: 1 }
        ).catch(() => smallSelfie);
        await saveLeadSelfieMeta(lead.id, weddingId, wedding?.studioId || "", lead.token, persistedSelfieUrl);
        setSavedSelfieUrl(persistedSelfieUrl);
        try {
          localStorage.setItem(
            `ss_guest_selfie_${weddingId}`,
            JSON.stringify({
              leadId: lead.id,
              token: lead.token,
              name: guestName.trim(),
              phone: guestPhone.trim(),
              selfieUrl: persistedSelfieUrl,
              downloadedAt: null,
              savedAt: Date.now(),
            })
          );
        } catch {
          // ignore localStorage full
        }
      } catch (saveSelfieErr) {
        console.warn("Selfie persistence skipped:", saveSelfieErr);
      }

      setCurrentLead(lead);
      setLastDescriptor(savedDescriptor);
      setMatchedPhotos(matches);
      setMode("guest-gallery");
    } catch (err) {
      console.error("Selfie match error:", err);
      setScanError("Temporary scan error — please try again.");
    } finally {
      setScanning(false);
    }
  }

  async function toggleMatchPrecision(nextStrict) {
    setStrictMode(nextStrict);
    const activeSelfie = selfiePreview || savedSelfieUrl;
    if (awsActive && activeSelfie) {
      const awsRes = await searchSelfieInAwsRekognition(weddingId, activeSelfie, nextStrict ? 82 : 72);
      if (awsRes.ok) {
        const scoreMap = new Map((awsRes.matches || []).map((m) => [m.photoId, m.matchScore]));
        const matches = allPhotos
          .filter((p) => !p.deleted && !p.privateOnly && scoreMap.has(p.id))
          .map((p) => ({ ...p, matchScore: scoreMap.get(p.id) }))
          .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
        setMatchedPhotos(matches);
      }
      return;
    }
    if (!lastDescriptor) return;
    const th = nextStrict ? STRICT_FACE_THRESHOLD : BALANCED_FACE_THRESHOLD;
    const matches = isCloudEnabled
      ? (await matchPhotosInCloud(weddingId, lastDescriptor, th)) || []
      : matchPhotosBySelfie(lastDescriptor, allPhotos, th);
    setMatchedPhotos(matches);
  }

  async function downloadSinglePhoto(photo) {
    try {
      const outUrl = wedding?.watermarkEnabled
        ? await applyStudioWatermark(photo.dataUrl, studio?.name || "ShadiSnap", studio?.logoUrl || "")
        : photo.dataUrl;
      const resp = await fetch(outUrl);
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = photo.fileName || "ShadiSnap_HD.jpg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    } catch {
      window.open(photo.dataUrl, "_blank");
    }
    // Start 7-day auto-cleanup timer once guest downloads their photo
    if (currentLead?.id) {
      markLeadDownloaded(currentLead.id).catch(() => {});
    }
    try {
      const rawCache = localStorage.getItem(`ss_guest_selfie_${weddingId}`);
      if (rawCache) {
        const parsed = JSON.parse(rawCache);
        if (!parsed.downloadedAt) {
          parsed.downloadedAt = Date.now();
          localStorage.setItem(`ss_guest_selfie_${weddingId}`, JSON.stringify(parsed));
        }
      }
    } catch {
      // ignore
    }
  }

  async function downloadAllHD(list) {
    if (!list.length) return;
    setDownloadingAll(true);
    for (let i = 0; i < list.length; i++) {
      await downloadSinglePhoto(list[i]);
      await new Promise((r) => setTimeout(r, 450));
    }
    setDownloadingAll(false);
  }

  async function handleBookStudioClick() {
    if (currentLead) {
      await markLeadBookingEnquiry(currentLead.id);
    }
    const waNum = (studio?.whatsapp || "919797711207").replace(/\D/g, "");
    const msg = encodeURIComponent(
      `Namaste ${studio?.name}! Maine ${wedding?.title} me aapki ShadiSnap AI photo gallery dekhi — bahut pasand aayi! Mujhe apne upcoming event ki booking details chahiye.`
    );
    window.open(`https://wa.me/${waNum}?text=${msg}`, "_blank");
  }

  function handlePinSubmit(digit) {
    const scope = `family_${wedding?.id || "ev"}`;
    const lockSec = getRemainingLockSeconds(scope);
    if (lockSec > 0) {
      setPinError(`Locked for ${Math.ceil(lockSec / 60)} min after 5 wrong tries.`);
      return;
    }
    const next = (pinInput + digit).slice(0, 6);
    setPinInput(next);
    setPinError("");
    if (verifyPinConstantTime(next, wedding?.familyPin)) {
      clearLockAttempts(scope);
      setMode("family-album");
      setPinInput("");
    } else if (next.length >= (wedding?.familyPin?.length || 4)) {
      const res = recordFailedAttempt(scope);
      setPinError(
        res.locked
          ? "Security Lock: 5 wrong attempts. Try again in 5 min."
          : `Galat Family PIN (${res.remainingAttempts} tries left)`
      );
      setTimeout(() => setPinInput(""), 650);
    }
  }

  function flashQuickToast(msg) {
    setQuickToast(msg);
    setTimeout(() => {
      setQuickToast((prev) => (prev === msg ? "" : prev));
    }, 1800);
  }

  function openPhotoLightbox(photo, source = "family") {
    setLightboxSource(source);
    setSlideDir("");
    setDragOffsetX(0);
    setLightboxImgReady(false);
    setActivePhoto(photo);
  }

  function toggleAlbumHeart(photo) {
    if (!photo) return;
    const nextVal = !photo.albumSelected;
    // Check album limit only when adding
    if (nextVal && wedding?.albumLimit > 0) {
      const currentSelected = allPhotos.filter((p) => !p.deleted && p.albumSelected).length;
      if (currentSelected >= wedding.albumLimit) {
        flashQuickToast(`Album limit (${wedding.albumLimit} photos) full!`);
        return;
      }
    }
    // 0ms Optimistic instant update — ZERO loading flash!
    setHeartPopId(photo.id);
    setTimeout(() => setHeartPopId((cur) => (cur === photo.id ? null : cur)), 360);
    setAllPhotos((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, albumSelected: nextVal } : p))
    );
    setActivePhoto((prev) =>
      prev?.id === photo.id ? { ...prev, albumSelected: nextVal } : prev
    );
    flashQuickToast(nextVal ? "❤️ Album me add ho gaya!" : "Album se remove kiya");

    updatePhoto(photo.id, { albumSelected: nextVal }).catch((err) => {
      console.error("Album heart sync failed", err);
      setAllPhotos((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, albumSelected: !nextVal } : p))
      );
      setActivePhoto((prev) =>
        prev?.id === photo.id ? { ...prev, albumSelected: !nextVal } : prev
      );
      flashQuickToast("Sync failed — please try again");
    });
  }

  function requestClientDelete(photo) {
    if (!photo) return;
    setConfirmDeletePhoto(photo);
  }

  function confirmExecuteDelete() {
    const photo = confirmDeletePhoto;
    if (!photo) return;
    setConfirmDeletePhoto(null);

    const currentList = filteredFamilyPhotos.length > 0 ? filteredFamilyPhotos : visibleFamilyPhotos;
    const idx = currentList.findIndex((p) => p.id === photo.id);
    const remaining = currentList.filter((p) => p.id !== photo.id);
    const nextPhoto = remaining.length > 0 ? remaining[Math.min(Math.max(idx, 0), remaining.length - 1)] : null;

    // 0ms Instant optimistic delete — zero loader!
    setAllPhotos((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, deleted: true, albumSelected: false } : p))
    );
    setActivePhoto(nextPhoto);
    flashQuickToast("Photo removed from gallery");

    updatePhoto(photo.id, { deleted: true, albumSelected: false }).catch((err) => {
      console.error("Delete sync failed", err);
    });
  }

  async function handleFamilyFinalSubmit() {
    if (!wedding) return;
    setSubmittingFamily(true);
    try {
      const albumCount = allPhotos.filter((p) => !p.deleted && p.albumSelected).length;
      const editCount = allPhotos.filter((p) => !p.deleted && (p.editTags?.length > 0 || p.editNote)).length;
      const deletedCount = allPhotos.filter((p) => p.deleted).length;
      const info = await submitFamilySelection(wedding.id, wedding.studioId, {
        albumCount,
        editCount,
        deletedCount,
      });
      setFamilySubmittedInfo(info);
      setShowSubmitModal(false);
      flashQuickToast("Final selection submitted to studio ✓");
    } catch (err) {
      console.error("Family submit error:", err);
      flashQuickToast("Submission failed — please try again");
    } finally {
      setSubmittingFamily(false);
    }
  }

  async function handleFamilyRotatePhoto(photo) {
    if (!photo || rotatingId) return;
    setRotatingId(photo.id);
    try {
      const nextUrl = await rotatePhotoUrl90(photo.dataUrl || photo.url);
      if (nextUrl && nextUrl !== (photo.dataUrl || photo.url)) {
        setAllPhotos((prev) =>
          prev.map((p) => (p.id === photo.id ? { ...p, dataUrl: nextUrl } : p))
        );
        setActivePhoto((prev) =>
          prev?.id === photo.id ? { ...prev, dataUrl: nextUrl } : prev
        );
        flashQuickToast("Photo rotated 90° ✓");
        updatePhoto(photo.id, { dataUrl: nextUrl }).catch((err) => {
          console.error("Rotate sync failed", err);
        });
      }
    } finally {
      setRotatingId(null);
    }
  }

  function togglePrivateOnly(photo) {
    if (!photo) return;
    const nextVal = !photo.privateOnly;
    setAllPhotos((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, privateOnly: nextVal } : p))
    );
    setActivePhoto((prev) =>
      prev?.id === photo.id ? { ...prev, privateOnly: nextVal } : prev
    );
    flashQuickToast(nextVal ? "🔒 Private Only ON" : "🔓 Public Guest Match ON");

    updatePhoto(photo.id, { privateOnly: nextVal }).catch((err) => {
      console.error("Private toggle sync failed", err);
      setAllPhotos((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, privateOnly: !nextVal } : p))
      );
    });
  }

  function saveEditRequest() {
    if (!editModalPhoto) return;
    const targetId = editModalPhoto.id;
    const nextTags = [...selectedTags];
    const nextNote = customNote.trim();

    setAllPhotos((prev) =>
      prev.map((p) =>
        p.id === targetId ? { ...p, editTags: nextTags, editNote: nextNote } : p
      )
    );
    setActivePhoto((prev) =>
      prev?.id === targetId ? { ...prev, editTags: nextTags, editNote: nextNote } : prev
    );
    setEditModalPhoto(null);
    setSelectedTags([]);
    setCustomNote("");
    flashQuickToast("Edit request sent to studio ✓");

    updatePhoto(targetId, { editTags: nextTags, editNote: nextNote, editStatus: nextTags.length || nextNote ? "pending" : "none" }).catch((err) => {
      console.error("Edit request sync failed", err);
    });
  }

  const visibleFamilyPhotos = sortPhotosByFolderAndSequence(
    allPhotos.filter((p) => !p.deleted),
    folderMeta
  );
  const familyFolderCounts = {};
  for (const p of visibleFamilyPhotos) {
    const fn = folderMeta?.photoFolders?.[p.id] || "";
    if (fn) familyFolderCounts[fn] = (familyFolderCounts[fn] || 0) + 1;
  }
  const familyFolders = [
    ...(folderMeta?.folderOrder || []).filter((f) => familyFolderCounts[f] > 0),
    ...Object.keys(familyFolderCounts)
      .filter((f) => !(folderMeta?.folderOrder || []).includes(f))
      .sort(naturalCompare),
  ];
  const folderScopedFamilyPhotos =
    familyFolderTab === "all" || !familyFolderCounts[familyFolderTab]
      ? visibleFamilyPhotos
      : visibleFamilyPhotos.filter((p) => (folderMeta?.photoFolders?.[p.id] || "") === familyFolderTab);

  const selectedAlbumCount = visibleFamilyPhotos.filter((p) => p.albumSelected).length;
  const editRequestedCount = visibleFamilyPhotos.filter((p) => p.editTags?.length > 0 || p.editNote).length;
  const privateOnlyCount = visibleFamilyPhotos.filter((p) => p.privateOnly).length;
  const filteredFamilyPhotos = folderScopedFamilyPhotos.filter((p) => {
    if (familyFilter === "selected") return p.albumSelected;
    if (familyFilter === "edit") return p.editTags?.length > 0 || Boolean(p.editNote);
    if (familyFilter === "private") return p.privateOnly;
    return true;
  });
  const paginatedFamilyPhotos = filteredFamilyPhotos.slice(0, familyVisibleCount);

  useEffect(() => {
    setFamilyVisibleCount(60);
  }, [familyFilter, familyFolderTab]);

  useEffect(() => {
    if (mode !== "family-album") return;
    const node = loadMoreSentinelRef.current;
    if (!node || filteredFamilyPhotos.length <= familyVisibleCount) return;
    if (typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFamilyVisibleCount((c) => c + 60);
        }
      },
      { rootMargin: "320px" }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [mode, filteredFamilyPhotos.length, familyVisibleCount]);
  const lightboxList = lightboxSource === "guest" ? matchedPhotos : filteredFamilyPhotos;
  const activeIndex = activePhoto
    ? lightboxList.findIndex((p) => p.id === activePhoto.id)
    : -1;

  function stepLightbox(delta) {
    if (!activePhoto || lightboxList.length <= 1 || activeIndex < 0) return;
    const nextIdx = (activeIndex + delta + lightboxList.length) % lightboxList.length;
    setSlideDir(delta > 0 ? "next" : "prev");
    setDragOffsetX(0);
    setLightboxImgReady(false);
    setActivePhoto(lightboxList[nextIdx]);
  }

  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e) => {
      if (editModalPhoto) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === "Escape") {
        setActivePhoto(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activePhoto, activeIndex, lightboxList, editModalPhoto]);

  useEffect(() => {
    if (!activePhoto || lightboxList.length <= 1 || activeIndex < 0) return;
    // Preload next & previous image for zero-lag sliding
    const nextP = lightboxList[(activeIndex + 1) % lightboxList.length];
    const prevP = lightboxList[(activeIndex - 1 + lightboxList.length) % lightboxList.length];
    [nextP, prevP].forEach((item) => {
      if (item?.dataUrl) {
        const pre = new Image();
        pre.src = item.dataUrl;
      }
    });
  }, [activePhoto?.id, activeIndex, lightboxList]);

  if (pageLoading) {
    return <ShadiSnapLoader fullScreen label="ShadiSnap AI" sublabel="Loading Royal Wedding Gallery..." />;
  }
  if (!wedding) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-slate-300">
        Wedding event not found.
      </div>
    );
  }

  function handleLightboxTouchStart(e) {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      active: true,
    };
  }

  function handleLightboxTouchMove(e) {
    if (!touchStartRef.current.active || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartRef.current.x;
    const dy = e.touches[0].clientY - touchStartRef.current.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      setDragOffsetX(Math.max(-180, Math.min(180, dx)));
    }
  }

  function handleLightboxTouchEnd(e) {
    if (!touchStartRef.current.active) return;
    touchStartRef.current.active = false;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartRef.current.x;
    const endY = e.changedTouches?.[0]?.clientY ?? touchStartRef.current.y;
    const dx = endX - touchStartRef.current.x;
    const dy = endY - touchStartRef.current.y;
    setDragOffsetX(0);

    // Horizontal swipe OR vertical swipe triggers smooth next/prev
    if (Math.abs(dx) > 38 && Math.abs(dx) >= Math.abs(dy)) {
      stepLightbox(dx < 0 ? 1 : -1);
    } else if (Math.abs(dy) > 65 && Math.abs(dy) > Math.abs(dx)) {
      stepLightbox(dy < 0 ? 1 : -1);
    }
  }

  function handleLightboxWheel(e) {
    if (editModalPhoto || lightboxList.length <= 1) return;
    const now = Date.now();
    if (now - wheelLockRef.current < 260) return;
    const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dominant) < 18) return;
    wheelLockRef.current = now;
    stepLightbox(dominant > 0 ? 1 : -1);
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-[#070B14] pb-28">
      {/* Studio Branded Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-amber-500/15 bg-[#070B14]/90 px-4 py-3.5 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          {studio?.logoUrl ? (
            <img
              src={studio.logoUrl}
              alt={studio.name}
              className="h-10 w-10 rounded-full border border-[#FFD54F]/60 bg-slate-900 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FFD54F] to-amber-500 text-xs font-extrabold text-[#070B14]">
              {studio?.initials || "SS"}
            </div>
          )}
          <div>
            <p className="font-royal-serif text-sm font-extrabold tracking-tight text-white">
              {studio?.name}
            </p>
            <p className="text-[11px] text-[#FFD54F]">{wedding.title}</p>
          </div>
        </div>

        <button
          onClick={() =>
            setMode(mode === "family-album" || mode === "family-pin" ? "guest-selfie" : "family-pin")
          }
          className="flex items-center gap-1.5 rounded-full border border-[#FFD54F]/40 bg-[#FFD54F]/10 px-3 py-1.5 text-[11px] font-bold text-[#FFD54F]"
        >
          <KeyRound className="h-3.5 w-3.5" />
          {mode === "family-album" ? "Guest Mode" : "Family PIN"}
        </button>
      </header>

      {/* VIEW 0: CINEMATIC ROYAL WEDDING COVER WELCOME (Camtom-Beating Entry) */}
      {mode === "guest-cover" && (
        <div className="px-5 pt-10 pb-8 text-center animate-fade-up">
          <div className="relative overflow-hidden rounded-[2.2rem] border-2 border-[#FFD54F]/50 bg-gradient-to-b from-[#2A0815] via-[#4A0E22] to-[#0B0E1A] px-6 py-10 shadow-2xl">
            <div className="pointer-events-none absolute inset-2.5 rounded-[1.7rem] border border-[#FFD54F]/30" />

            <div className="relative z-10 flex flex-col items-center">
              {studio?.logoUrl ? (
                <img
                  src={studio.logoUrl}
                  alt={studio.name}
                  className="h-16 w-16 rounded-full border-2 border-[#FFD54F] bg-white object-cover shadow-xl"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFD54F] bg-[#070B14] text-base font-black text-[#FFD54F]">
                  {studio?.initials || "SS"}
                </div>
              )}

              <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#FFD54F]">
                {studio?.name || "Royal Photo Studio"} Presents
              </p>

              <h1 className="font-royal-script text-shimmer-gold mt-4 text-5xl leading-tight">
                ♥ {wedding.title} ♥
              </h1>

              <p className="mt-2 rounded-full border border-white/15 bg-black/30 px-4 py-1 text-xs font-semibold text-amber-100/90">
                {wedding.date} • {wedding.city}
              </p>

              <p className="mt-6 max-w-xs text-xs leading-relaxed text-slate-200/90">
                Welcome! Take 1 quick selfie to instantly unlock all your HD photos from this celebration — zero scrolling.
              </p>

              <button
                onClick={() => setMode("guest-selfie")}
                className="glow-gold mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD54F] via-amber-300 to-[#F59E0B] py-4 text-sm font-black text-[#070B14] transition hover:scale-[1.02]"
              >
                <Camera className="h-4 w-4" />
                Find My Photos with 1 Selfie
              </button>

              <p className="mt-4 text-[10px] text-amber-100/65">
                🔒 Privacy First: Your selfie is only used to match your photos.
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 opacity-75">
            <ShadiSnapLogo size={20} />
            <span className="text-[11px] font-semibold text-slate-400">
              Powered by ShadiSnap AI
            </span>
          </div>
        </div>
      )}

      {/* VIEW 1: GUEST SELFIE SCANNER */}
      {mode === "guest-selfie" && (
        <div className="px-4 pt-6 animate-fade-up">
          <div className="text-center">
            <span className="rounded-full border border-[#FFD54F]/30 bg-[#FFD54F]/10 px-3 py-1 text-[10px] font-bold tracking-widest text-[#FFD54F]">
              ROYAL AI PHOTO FINDER
            </span>
            <h1 className="font-royal-script text-shimmer-gold mt-3 text-5xl leading-tight">
              ♥ {wedding.title} ♥
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Ek clear selfie lein — 2 second me sirf aapki saari HD photos mil jayengi!
            </p>
          </div>

          <form onSubmit={handleFindMyPhotos} className="mt-6 space-y-4">
            {/* Real Native-Style Portrait Selfie Camera */}
            <div data-tour="guest-selfie-box" className="glass-card flex flex-col items-center rounded-3xl border border-[#38BDF8]/30 p-4">
              <div className="relative aspect-[3/4] w-full max-w-[270px] overflow-hidden rounded-[28px] border-2 border-[#38BDF8]/70 bg-black shadow-2xl shadow-sky-950/60">
                {cameraOpen ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{ transform: "scaleX(-1)" }}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <div className="h-48 w-36 rounded-[999px] border-2 border-dashed border-[#FBBF24]/80 shadow-[0_0_0_9999px_rgba(3,6,18,0.28)]" />
                      <span className="mt-3 rounded-full bg-black/70 px-3 py-1 text-[10px] font-bold text-[#FDE68A] backdrop-blur-md">
                        Chehra circle ke andar rakhein
                      </span>
                    </div>
                    <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-emerald-300 backdrop-blur-md">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                      LIVE CAMERA
                    </span>
                  </>
                ) : selfiePreview ? (
                  <>
                    <img
                      src={selfiePreview}
                      alt="Your Selfie"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-2.5 py-1 text-[10px] font-extrabold text-[#050816] shadow">
                      ✓ Selfie Ready
                    </span>
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-5 text-center text-slate-400">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10">
                      <Camera className="h-8 w-8 text-[#38BDF8]" />
                    </div>
                    <p className="mt-3 text-xs font-bold text-white">Real Selfie Camera</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Open camera or upload a clear front-facing selfie
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={selfieFileRef}
                type="file"
                accept="image/*"
                onChange={handleSelfieFileUpload}
                className="hidden"
              />

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                {cameraOpen ? (
                  <button
                    type="button"
                    onClick={captureSelfieFromCamera}
                    className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-extrabold text-[#050816] shadow-xl ring-4 ring-[#38BDF8]/40 transition active:scale-95"
                  >
                    <span className="h-3.5 w-3.5 rounded-full bg-rose-500" />
                    Click Selfie
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="btn-royal flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs"
                  >
                    <Camera className="h-4 w-4" />
                    {selfiePreview ? "Retake Camera Selfie" : "Open Camera"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => selfieFileRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-[#38BDF8]"
                >
                  <Upload className="h-4 w-4 text-[#FBBF24]" />
                  Gallery Se Lein
                </button>
              </div>
            </div>

            <div data-tour="guest-details-box" className="space-y-3">
              <div>
                <label className="ml-1 text-[11px] font-bold text-slate-300">Aapka Naam *</label>
                <input
                  required
                  placeholder="e.g., Priya Sharma"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="ml-1 flex items-center justify-between text-[11px] font-bold text-slate-300">
                  <span>WhatsApp Number *</span>
                  <span className="text-[10px] font-bold text-[#FBBF24]">Zaroori Hai</span>
                </label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  placeholder="10-digit WhatsApp Number (e.g., 9876543210)"
                  value={guestPhone}
                  onChange={(e) => {
                    setGuestPhone(e.target.value);
                    if (phoneWarning) setPhoneWarning("");
                  }}
                  className={`mt-1 w-full rounded-2xl border bg-slate-900 px-4 py-3 text-sm text-white outline-none ${
                    phoneWarning
                      ? "border-rose-500 ring-2 ring-rose-500/30"
                      : "border-slate-700 focus:border-[#38BDF8]"
                  }`}
                />
              </div>

              {phoneWarning && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/50 bg-rose-500/15 p-3.5 text-xs font-bold text-rose-200 animate-fade-up">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{phoneWarning}</span>
                </div>
              )}
            </div>

            {scanError && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-center text-xs font-semibold text-rose-300">
                {scanError}
              </p>
            )}

            <button
              type="submit"
              disabled={scanning}
              className="glow-cyan flex w-full items-center justify-center gap-2 rounded-2xl bg-[#00E5FF] py-3.5 text-sm font-extrabold text-[#070B14] transition hover:bg-cyan-300 disabled:opacity-60"
            >
              {scanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI Matching Your Face...
                </>
              ) : (
                "Find My HD Photos"
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-2 opacity-70">
            <ShadiSnapLogo size={22} />
            <span className="text-[11px] font-semibold text-slate-400">Powered by ShadiSnap AI</span>
          </div>
        </div>
      )}

      {/* VIEW 2: PRIVATE MATCHED GUEST GALLERY */}
      {mode === "guest-gallery" && (
        <div className="px-4 pt-5 animate-fade-up">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-white">Hi {guestName},</h2>
              <p className="text-xs text-[#00E5FF]">
                {matchedPhotos.length} HD Photos Matched • {wedding.title}
              </p>

            </div>
            {matchedPhotos.length > 0 && (socialUnlocked || studio?.requireSocialGate === false || !getValidInstagramUrl(studio?.instagram)) && (
              <button
                disabled={downloadingAll}
                onClick={() => downloadAllHD(matchedPhotos)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-white"
              >
                <FolderDown className="h-4 w-4 text-[#00E5FF]" />
                {downloadingAll ? "Saving HD..." : "Download All HD"}
              </button>
            )}
          </div>

          {matchedPhotos.length > 0 &&
          !socialUnlocked &&
          studio?.requireSocialGate !== false &&
          Boolean(getValidInstagramUrl(studio?.instagram)) ? (
            <div className="mt-4 pb-28">
              <SocialUnlockGate
                studio={studio}
                weddingId={weddingId}
                photoCount={matchedPhotos.length}
                onUnlocked={() => setSocialUnlocked(true)}
              />
              <div className="mt-4 grid grid-cols-3 gap-2 opacity-45 blur-[5px] pointer-events-none select-none">
                {matchedPhotos.slice(0, 3).map((p) => (
                  <div key={p.id} className="aspect-square overflow-hidden rounded-xl bg-slate-900">
                    <img src={p.dataUrl || p.url} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          ) : matchedPhotos.length === 0 ? (
            <div className="glass-card mt-6 rounded-3xl p-8 text-center">
              <p className="text-sm font-bold text-white">Your Selfie Is Saved ✓</p>
              <p className="mt-1.5 text-xs text-slate-400">
                As soon as {studio?.name} uploads wedding photos, our AI will automatically match your HD photos and send your private link on WhatsApp.
              </p>
              <button
                onClick={() => setMode("guest-selfie")}
                className="mt-4 rounded-xl bg-[#00E5FF] px-5 py-2.5 text-xs font-extrabold text-[#070B14]"
              >
                Retake Selfie
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {matchedPhotos.map((p) => (
                <div
                  key={p.id}
                  onClick={() => openPhotoLightbox(p, "guest")}
                  className="glass-card group relative cursor-pointer overflow-hidden rounded-2xl transition active:scale-[0.98]"
                >
                  <img
                    src={p.dataUrl}
                    alt={p.fileName}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  {wedding.watermarkEnabled && (
                    <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1 rounded-full border border-[#FFD54F]/50 bg-[#070B14]/70 px-2 py-0.5 backdrop-blur-md">
                      {studio?.logoUrl && (
                        <img src={studio.logoUrl} alt="" className="h-3.5 w-3.5 rounded-full object-cover" />
                      )}
                      <span className="font-royal-serif text-[9px] font-bold text-[#FFF8E1]">
                        {studio?.name}
                      </span>
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#00E5FF]">
                    {p.matchScore || 95}% Match
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadSinglePhoto(p);
                    }}
                    className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg bg-black/80 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md"
                  >
                    <Download className="h-3.5 w-3.5 text-[#FFD54F]" /> HD
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Fixed Bottom "Hamein Book Kijiye" Lead Machine CTA */}
          <div className="fixed bottom-0 left-0 right-0 z-30 mx-auto max-w-md border-t border-slate-800 bg-[#070B14]/95 p-3.5 backdrop-blur-xl">
            <button
              onClick={handleBookStudioClick}
              className="glow-gold flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FFD54F] py-3.5 text-sm font-extrabold text-[#070B14]"
            >
              <MessageCircle className="h-4 w-4" />
              Hamein Book Kijiye ({studio?.name})
            </button>
          </div>
        </div>
      )}

      {/* VIEW 3: FAMILY MASTER PIN PAD */}
      {mode === "family-pin" && (
        <div className="px-6 pt-10 text-center animate-fade-up">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFD54F]/15 text-[#FFD54F]">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="font-royal-serif mt-4 text-2xl font-extrabold text-white">Family Master PIN</h2>
          <p className="mt-1 text-xs text-slate-400">
            Dulha-Dulhan Unlimited Album Selection, Delete & Edit Requests
          </p>

          <div className="mt-6 flex justify-center gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-xl font-bold ${
                  pinInput.length > idx
                    ? "border-[#FFD54F] bg-[#FFD54F]/15 text-[#FFD54F]"
                    : "border-slate-700 bg-slate-900 text-slate-600"
                }`}
              >
                {pinInput.length > idx ? "•" : ""}
              </div>
            ))}
          </div>

          {pinError && <p className="mt-3 text-xs font-bold text-rose-400">{pinError}</p>}

          <div className="mx-auto mt-8 grid max-w-[260px] grid-cols-3 gap-4">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"].map((k) => (
              <button
                key={k}
                onClick={() => {
                  if (k === "C") setPinInput("");
                  else if (k === "⌫") setPinInput((p) => p.slice(0, -1));
                  else handlePinSubmit(k);
                }}
                className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-xl font-bold text-white transition active:scale-95 active:border-[#FFD54F]"
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 4: DULHA-DULHAN OWNER FULL ALBUM CONTROLS */}
      {mode === "family-album" && (
        <div className="px-4 pt-5 animate-fade-up">
          <div className="glass-card rounded-2xl border-[#FFD54F]/30 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#FFD54F]">OWNER ACCESS UNLOCKED</p>
                <p className="text-xs text-slate-300">
                  Album Selected: <b className="text-white">{selectedAlbumCount}</b> /{" "}
                  {wedding.albumLimit > 0 ? wedding.albumLimit : "Unlimited"}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                wedding.albumLimit > 0 && selectedAlbumCount >= wedding.albumLimit
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-rose-500/20 text-rose-300"
              }`}>
                ❤️ {selectedAlbumCount}{wedding.albumLimit > 0 ? ` / ${wedding.albumLimit}` : ""}
              </span>
            </div>
            {wedding.albumLimit > 0 && (
              <div className="space-y-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${
                      selectedAlbumCount > wedding.albumLimit
                        ? "bg-amber-400"
                        : selectedAlbumCount === wedding.albumLimit
                        ? "bg-emerald-400"
                        : "bg-gradient-to-r from-rose-500 to-[#FFD54F]"
                    }`}
                    style={{
                      width: `${Math.min(100, Math.round((selectedAlbumCount / wedding.albumLimit) * 100))}%`,
                    }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-slate-400">
                  {selectedAlbumCount < wedding.albumLimit
                    ? `${wedding.albumLimit - selectedAlbumCount} more photos remaining in target`
                    : selectedAlbumCount === wedding.albumLimit
                    ? "Album target reached — tap Submit below ✓"
                    : `${selectedAlbumCount - wedding.albumLimit} photos above target limit`}
                </p>
              </div>
            )}
          </div>

          {/* Multi-Folder Tabs (Only shown when Cameraman uploaded 2+ folders; exact 1st -> 2nd -> 3rd sequence!) */}
          {familyFolders.length >= 2 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setFamilyFolderTab("all")}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-extrabold transition ${
                  familyFolderTab === "all"
                    ? "border-[#00E5FF] bg-[#00E5FF] text-[#050816]"
                    : "border-white/10 bg-slate-900/80 text-slate-300 hover:border-white/25"
                }`}
              >
                All Photos ({visibleFamilyPhotos.length})
              </button>
              {familyFolders.map((fname) => (
                <button
                  key={fname}
                  type="button"
                  onClick={() => setFamilyFolderTab(fname)}
                  className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                    familyFolderTab === fname
                      ? "border-[#00E5FF] bg-[#00E5FF] text-[#050816]"
                      : "border-white/10 bg-slate-900/80 text-slate-300 hover:border-white/25"
                  }`}
                >
                  📁 {fname} ({familyFolderCounts[fname] || 0})
                </button>
              ))}
            </div>
          )}

          {familySubmittedInfo && (
            <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Final Selection Submitted! ({familySubmittedInfo.albumCount || selectedAlbumCount} Album Photos sent to {studio?.name})
              </span>
            </div>
          )}

          {/* Quick Family Filter Pills */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: "all", label: `All (${visibleFamilyPhotos.length})` },
              { id: "selected", label: `❤️ Album (${selectedAlbumCount})` },
              { id: "edit", label: `✨ Edit (${editRequestedCount})` },
              { id: "private", label: `🔒 Private (${privateOnlyCount})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFamilyFilter(f.id)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${
                  familyFilter === f.id
                    ? "border-[#FFD54F] bg-[#FFD54F] text-[#050816]"
                    : "border-white/10 bg-slate-900/80 text-slate-300 hover:border-white/25"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredFamilyPhotos.length === 0 ? (
            <div className="glass-card mt-5 rounded-3xl border border-white/10 p-8 text-center">
              <p className="text-sm font-bold text-white">
                {visibleFamilyPhotos.length === 0
                  ? "No photos uploaded yet"
                  : "No photos match this filter"}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {visibleFamilyPhotos.length === 0
                  ? `HD wedding photos will appear here as soon as ${studio?.name || "the studio"} uploads them.`
                  : "Tap All to view the full gallery."}
              </p>
            </div>
          ) : (
          <div data-tour="family-grid" className="mt-4 grid grid-cols-2 gap-3">
            {paginatedFamilyPhotos.map((p) => (
              <div
                key={p.id}
                onClick={() => openPhotoLightbox(p, "family")}
                className={`glass-card group relative cursor-pointer overflow-hidden rounded-2xl border-2 bg-slate-900 transition active:scale-[0.98] ${
                  p.albumSelected ? "border-rose-500 shadow-lg shadow-rose-500/20" : "border-slate-800"
                }`}
              >
                <img
                  src={p.dataUrl || p.url}
                  alt={p.fileName}
                  loading="lazy"
                  className="block aspect-[4/5] w-full bg-slate-900 object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute right-2 top-2 flex items-center gap-1.5">
                  {p.privateOnly && (
                    <span className="rounded-full bg-amber-500 p-1.5 text-[#070B14] shadow">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAlbumHeart(p);
                    }}
                    title="Instant Album Select"
                    className={`rounded-full p-1.5 shadow-lg transition active:scale-90 ${
                      heartPopId === p.id ? "animate-heart-pop" : ""
                    } ${
                      p.albumSelected
                        ? "bg-rose-500 text-white"
                        : "bg-black/60 text-white/85 backdrop-blur-md hover:bg-rose-500/80"
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${p.albumSelected ? "fill-white" : ""}`} />
                  </button>
                </div>
                {p.editTags?.length > 0 ? (
                  <span className="absolute bottom-2 left-2 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[10px] font-bold text-[#070B14] shadow">
                    Edit Requested
                  </span>
                ) : p.editStatus === "fixed" ? (
                  <span className="absolute bottom-2 left-2 rounded-full bg-emerald-500/95 px-2.5 py-0.5 text-[10px] font-extrabold text-[#050816] shadow">
                    ✓ Edited & Ready
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          )}

          {filteredFamilyPhotos.length > familyVisibleCount && (
            <div ref={loadMoreSentinelRef} className="mt-5 flex flex-col items-center gap-2 pb-4">
              <p className="text-[11px] font-semibold text-slate-400">
                Showing {paginatedFamilyPhotos.length} of {filteredFamilyPhotos.length} photos
              </p>
              <button
                type="button"
                onClick={() => setFamilyVisibleCount((c) => c + 60)}
                className="rounded-xl border border-[#FFD54F]/40 bg-[#FFD54F]/15 px-5 py-2 text-xs font-extrabold text-[#FFD54F] hover:bg-[#FFD54F]/25"
              >
                Load Next 60 Photos
              </button>
            </div>
          )}

          {visibleFamilyPhotos.length > 0 && (
            <div className="fixed bottom-0 left-0 right-0 z-30 mx-auto max-w-md border-t border-white/10 bg-[#050816]/95 p-3.5 backdrop-blur-xl">
              <button
                type="button"
                data-tour="family-submit-btn"
                onClick={() => setShowSubmitModal(true)}
                className="btn-royal flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm shadow-xl"
              >
                <CheckCircle2 className="h-4 w-4" />
                {familySubmittedInfo
                  ? `Update & Re-Submit Selection (${selectedAlbumCount} ❤️)`
                  : `Submit Final Selection to Studio (${selectedAlbumCount} ❤️)`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ALL OVERLAYS PORTALED DIRECTLY TO document.body (GUARANTEED ON-SCREEN ON EVERY PHONE!) */}
      {typeof document !== "undefined" &&
        createPortal(
          <>
      {/* FLOATING INSTANT TOAST (ZERO LOADER) */}
      {quickToast && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-[70] -translate-x-1/2 rounded-full border border-white/15 bg-[#0B1228]/95 px-4 py-2 text-xs font-bold text-white shadow-2xl backdrop-blur-xl animate-fade-up">
          {quickToast}
        </div>
      )}

      {/* PRO SWIPE / SCROLL / KEYBOARD ANIMATED LIGHTBOX (GUEST + FAMILY) */}
      {activePhoto && (
        <div
          onWheel={handleLightboxWheel}
          className="fixed inset-0 z-[80] flex h-[100dvh] w-screen flex-col bg-[#030612] select-none"
        >
          {/* Top Bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#050A18] px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              {lightboxList.length > 0 && activeIndex >= 0 && (
                <span className="shrink-0 rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/15 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#7DD3FC]">
                  {activeIndex + 1} / {lightboxList.length}
                </span>
              )}
              <p className="truncate text-xs font-semibold text-slate-300">
                {activePhoto.fileName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {lightboxSource === "family" && (
                <button
                  type="button"
                  disabled={rotatingId === activePhoto.id}
                  onClick={() => handleFamilyRotatePhoto(activePhoto)}
                  title="Rotate 90°"
                  className="flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1.5 text-[11px] font-bold text-[#FBBF24] transition hover:bg-amber-400/25 disabled:opacity-50"
                >
                  <RotateCw className={`h-3.5 w-3.5 ${rotatingId === activePhoto.id ? "animate-spin" : ""}`} />
                  Rotate
                </button>
              )}
              <button
                type="button"
                onClick={() => downloadSinglePhoto(activePhoto)}
                title="Download HD"
                className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20"
              >
                <Download className="h-3.5 w-3.5 text-[#FBBF24]" /> HD
              </button>
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Interactive Swipe / Scroll Stage */}
          <div
            onTouchStart={handleLightboxTouchStart}
            onTouchMove={handleLightboxTouchMove}
            onTouchEnd={handleLightboxTouchEnd}
            className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden bg-[#030612] px-3 py-3 touch-none"
          >
            {lightboxList.length > 1 && (
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Previous Photo"
                className="absolute left-2.5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/80 active:scale-95 sm:left-5"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <div
              key={activePhoto.id}
              style={{
                transform: dragOffsetX ? `translate3d(${dragOffsetX}px, 0, 0) scale(${1 - Math.min(0.06, Math.abs(dragOffsetX) / 1600)})` : undefined,
                transition: dragOffsetX ? "none" : "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`relative flex max-h-full max-w-full items-center justify-center ${
                slideDir === "next"
                  ? "animate-slide-next"
                  : slideDir === "prev"
                  ? "animate-slide-prev"
                  : ""
              }`}
            >
              {!lightboxImgReady && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
                </div>
              )}
              <img
                src={activePhoto.dataUrl || activePhoto.url}
                alt={activePhoto.fileName}
                draggable={false}
                onLoad={() => setLightboxImgReady(true)}
                onError={() => setLightboxImgReady(true)}
                className="block max-h-[calc(100dvh-185px)] max-w-[92vw] rounded-2xl bg-slate-950 object-contain shadow-2xl ring-1 ring-white/15"
              />
              {lightboxSource === "guest" && activePhoto.matchScore && (
                <span className="absolute left-3 top-3 rounded-full border border-[#38BDF8]/40 bg-black/70 px-3 py-1 text-[11px] font-bold text-[#7DD3FC] backdrop-blur-md">
                  {activePhoto.matchScore}% Face Match
                </span>
              )}
              {lightboxSource === "family" && activePhoto.albumSelected && (
                <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-rose-500 px-3 py-1 text-[11px] font-extrabold text-white shadow-lg">
                  <Heart className="h-3.5 w-3.5 fill-white" /> Selected
                </span>
              )}
              {lightboxSource === "family" && activePhoto.editStatus === "fixed" && !(activePhoto.editTags?.length > 0) && (
                <span className="absolute left-3 top-3 rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-extrabold text-[#050816] shadow-lg">
                  ✓ Edited & Updated
                </span>
              )}
            </div>

            {lightboxList.length > 1 && (
              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Next Photo"
                className="absolute right-2.5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/80 active:scale-95 sm:right-5"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            {lightboxList.length > 1 && (
              <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-[10px] font-semibold text-slate-300 backdrop-blur-md">
                Swipe left or right for next photo
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          {lightboxSource === "family" ? (
            <div className="grid shrink-0 grid-cols-4 gap-2 border-t border-white/10 bg-[#060B1A] px-3 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => toggleAlbumHeart(activePhoto)}
                className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-[11px] font-bold transition active:scale-95 ${
                  heartPopId === activePhoto.id ? "animate-heart-pop" : ""
                } ${
                  activePhoto.albumSelected
                    ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                    : "bg-slate-900/90 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Heart className={`h-5 w-5 ${activePhoto.albumSelected ? "fill-white" : ""}`} />
                {activePhoto.albumSelected ? "Selected ✓" : "Album Select"}
              </button>
              <button
                type="button"
                onClick={() => requestClientDelete(activePhoto)}
                className="flex flex-col items-center gap-1 rounded-2xl bg-slate-900/90 py-3 text-[11px] font-bold text-rose-400 transition hover:bg-slate-800 active:scale-95"
              >
                <Trash2 className="h-5 w-5" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => togglePrivateOnly(activePhoto)}
                className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-[11px] font-bold transition active:scale-95 ${
                  activePhoto.privateOnly
                    ? "bg-[#FBBF24] text-[#050816]"
                    : "bg-slate-900/90 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Lock className="h-5 w-5" />
                Private Only
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditModalPhoto(activePhoto);
                  setSelectedTags(activePhoto.editTags || []);
                  setCustomNote(activePhoto.editNote || "");
                }}
                className="flex flex-col items-center gap-1 rounded-2xl bg-slate-900/90 py-3 text-[11px] font-bold text-[#38BDF8] transition hover:bg-slate-800 active:scale-95"
              >
                <Sparkles className="h-5 w-5" />
                Request Edit
              </button>
            </div>
          ) : (
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#060B1A] px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                disabled={lightboxList.length <= 1}
                className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => downloadSinglePhoto(activePhoto)}
                className="btn-royal flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs"
              >
                <Download className="h-4 w-4" /> Download HD Photo
              </button>
              <button
                type="button"
                onClick={() => stepLightbox(1)}
                disabled={lightboxList.length <= 1}
                className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-200 disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* REQUEST EDIT BOTTOM SHEET (Mobile-First, Always Above Lightbox) */}
      {editModalPhoto && (
        <div
          onClick={() => setEditModalPhoto(null)}
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-3xl border border-[#FFD54F]/45 bg-[#0A1228] p-5 shadow-2xl pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">Request Photo Editing</h3>
              <button
                type="button"
                onClick={() => setEditModalPhoto(null)}
                className="rounded-full bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Select the edits you want — your note goes straight to the studio.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {EDIT_TAGS.map((tag) => {
                const on = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setSelectedTags((prev) =>
                        on ? prev.filter((x) => x !== tag) : [...prev, tag]
                      )
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                      on
                        ? "border-[#FFD54F] bg-[#FFD54F] text-[#070B14]"
                        : "border-slate-700 bg-slate-900 text-slate-300"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={2}
              placeholder="Optional note (e.g., Left side wale uncle ko hata dena)"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-white outline-none focus:border-[#00E5FF]"
            />
            <button
              onClick={saveEditRequest}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-3 text-sm font-extrabold text-[#070B14]"
            >
              <Check className="h-4 w-4" />
              Send Edit Request to Studio
            </button>
          </div>
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION POPUP */}
      {confirmDeletePhoto && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4">
          <div className="glass-card w-full max-w-sm rounded-3xl border border-rose-500/45 p-6 text-center shadow-2xl animate-fade-up">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-white">Photo Delete Karein?</h3>
            <p className="mt-1.5 text-xs text-slate-300">
              Ye photo sabhi mehmaanon se turant hide ho jayegi aur photographer ko delete list me dikh jayegi.
            </p>
            <div className="mx-auto mt-4 h-24 w-24 overflow-hidden rounded-2xl border border-white/15">
              <img
                src={confirmDeletePhoto.dataUrl}
                alt={confirmDeletePhoto.fileName}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeletePhoto(null)}
                className="rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmExecuteDelete}
                className="rounded-xl bg-rose-500 py-2.5 text-xs font-extrabold text-white hover:bg-rose-400"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAMILY FINAL SUBMIT CONFIRMATION POPUP */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4">
          <div className="glass-card w-full max-w-sm rounded-3xl border border-[#FBBF24]/50 p-6 text-center shadow-2xl animate-fade-up">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FBBF24]/20 text-[#FBBF24]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-xl font-extrabold text-white">Final Selection Submit Karein?</h3>
            <p className="mt-1.5 text-xs text-slate-300">
              Submit karte hi {studio?.name || "Photographer"} ke dashboard par instant popup notification chala jayega!
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#050816]/80 p-3 text-center">
              <div>
                <p className="text-lg font-extrabold text-rose-400">{selectedAlbumCount}</p>
                <p className="text-[10px] text-slate-400">Album ❤️</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#38BDF8]">
                  {visibleFamilyPhotos.filter((p) => p.editTags?.length > 0 || p.editNote).length}
                </p>
                <p className="text-[10px] text-slate-400">Edit Notes</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-amber-400">
                  {allPhotos.filter((p) => p.deleted).length}
                </p>
                <p className="text-[10px] text-slate-400">Deleted</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl border border-slate-700 bg-slate-900 py-3 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                Abhi Ruko
              </button>
              <button
                type="button"
                disabled={submittingFamily}
                onClick={handleFamilyFinalSubmit}
                className="btn-royal rounded-xl py-3 text-xs disabled:opacity-60"
              >
                {submittingFamily ? "Sending..." : "Confirm & Submit ✓"}
              </button>
            </div>
          </div>
        </div>
      )}

          </>,
          document.body
        )}

      {/* SIMPLE HINGLISH INTERACTIVE GUIDE */}
      <GuidedTour
        tourKey={`guest_portal_${mode}_v6`}
        title="Photo Gallery Guide"
        steps={
          mode === "family-album"
            ? [
                {
                  selector: '[data-tour="family-grid"]',
                  title: "Step 1: Photo Open Karein & Side Swipe Karein",
                  desc: "Kisi bhi photo par click karein — niche Album Select ❤️, Delete, Private aur Request Edit buttons milenge. Side swipe ya scroll karke next photo dekh sakte hain bina kisi loading ke!",
                },
                {
                  selector: '[data-tour="family-submit-btn"]',
                  title: "Step 2: Sab Hone Ke Baad Final Submit Karein",
                  desc: "Jab saari pasand ki photos select ho jayein, is button par click karke Studio ko final list bhej dein.",
                },
              ]
            : [
                {
                  selector: '[data-tour="guest-selfie-box"]',
                  title: "Step 1: Apni 1 Clear Selfie Lein",
                  desc: "Open Camera dabayein, chehra circle ke andar rakhein aur Click Selfie par tap karein (ya Gallery se apni photo chunein).",
                },
                {
                  selector: '[data-tour="guest-details-box"]',
                  title: "Step 2: Naam Aur WhatsApp Number Bharein",
                  desc: "Apna naam aur 10-digit WhatsApp number zaroor bharein taaki aapki shaadi ki sabhi HD photos aapko turant aur baad me bhi mil sakein.",
                },
              ]
        }
      />
    </div>
  );
}
