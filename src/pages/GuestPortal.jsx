import React, { useEffect, useState, useRef } from "react";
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
} from "../lib/db";
import ShadiSnapLoader from "../components/ShadiSnapLoader";
import ShadiSnapLogo from "../components/ShadiSnapLogo";
import SocialUnlockGate from "../components/SocialUnlockGate";
import { isCloudEnabled } from "../lib/cloudConfig";
import { extractSelfieDescriptor, matchPhotosBySelfie, STRICT_FACE_THRESHOLD, BALANCED_FACE_THRESHOLD } from "../lib/faceEngine";
import { getCloudAIStatus, searchSelfieInAwsRekognition } from "../lib/rekognitionClient";
import { applyStudioWatermark, compressToHD } from "../lib/imageTools";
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
  const [editModalPhoto, setEditModalPhoto] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customNote, setCustomNote] = useState("");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const selfieFileRef = useRef(null);

  async function refresh() {
    setPageLoading(true);
    const [wList, pList] = await Promise.all([
      getWeddings(),
      getPhotosByWedding(weddingId),
    ]);
    const found = wList.find((w) => w.id === weddingId) || null;
    const st = await getStudioById(found?.studioId);
    const aiStatus = await getCloudAIStatus();
    setAwsActive(Boolean(aiStatus.awsEnabled));
    setStudio(st);
    setWedding(found);
    setAllPhotos(pList);

    const guestToken = searchParams.get("guest");
    if (guestToken && found) {
      const lead = await getLeadByToken(guestToken);
      if (lead) {
        setCurrentLead(lead);
        setGuestName(lead.name || "");
        setGuestPhone(lead.whatsapp || "");
        if (lead.selfieDescriptor) {
          const matches = isCloudEnabled
            ? (await matchPhotosInCloud(weddingId, lead.selfieDescriptor, STRICT_FACE_THRESHOLD)) || []
            : matchPhotosBySelfie(lead.selfieDescriptor, pList, STRICT_FACE_THRESHOLD);
          setLastDescriptor(lead.selfieDescriptor);
          setMatchedPhotos(matches);
          setMode("guest-gallery");
        }
      }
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
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 960 } },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setScanError("Camera permission nahi mili — neeche 'Upload Selfie' button use karein.");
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
      setScanError("Camera ready ho raha hai — 1 second baad dubara click karein.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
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
    if (!guestName.trim() || !selfiePreview) {
      setScanError("Kripya apna naam aur 1 clear selfie add karein.");
      return;
    }
    setScanning(true);
    setScanError("");
    try {
      let matches = [];
      let savedDescriptor = null;

      // PRIMARY ENGINE: AWS Rekognition (99.8% accuracy, 0.2s cloud search!)
      if (awsActive) {
        const awsRes = await searchSelfieInAwsRekognition(weddingId, selfiePreview, strictMode ? 82 : 72);
        if (awsRes.ok) {
          const scoreMap = new Map((awsRes.matches || []).map((m) => [m.photoId, m.matchScore]));
          matches = allPhotos
            .filter((p) => !p.deleted && !p.privateOnly && scoreMap.has(p.id))
            .map((p) => ({ ...p, matchScore: scoreMap.get(p.id) }))
            .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
        } else if (!awsRes.fallback) {
          setScanning(false);
          setScanError(awsRes.error || "Chehra detect nahi hua — kripya clear selfie lein.");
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
      setCurrentLead(lead);
      setLastDescriptor(savedDescriptor);
      setMatchedPhotos(matches);
      setMode("guest-gallery");
    } catch (err) {
      console.error("Selfie match error:", err);
      setScanError("Scan me temporary error aaya — kripya dubara try karein.");
    } finally {
      setScanning(false);
    }
  }

  async function toggleMatchPrecision(nextStrict) {
    setStrictMode(nextStrict);
    if (awsActive && selfiePreview) {
      const awsRes = await searchSelfieInAwsRekognition(weddingId, selfiePreview, nextStrict ? 82 : 72);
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

  async function toggleAlbumHeart(photo) {
    await updatePhoto(photo.id, { albumSelected: !photo.albumSelected });
    refresh();
    if (activePhoto?.id === photo.id) {
      setActivePhoto({ ...activePhoto, albumSelected: !photo.albumSelected });
    }
  }

  async function markClientDelete(photo) {
    if (
      !window.confirm(
        "Ye photo sabhi mehmaanon se turant hide aur permanent delete ke liye mark ho jayegi. Confirm?"
      )
    )
      return;
    await updatePhoto(photo.id, { deleted: true, albumSelected: false });
    setActivePhoto(null);
    refresh();
  }

  async function togglePrivateOnly(photo) {
    await updatePhoto(photo.id, { privateOnly: !photo.privateOnly });
    refresh();
    if (activePhoto?.id === photo.id) {
      setActivePhoto({ ...activePhoto, privateOnly: !photo.privateOnly });
    }
  }

  async function saveEditRequest() {
    if (!editModalPhoto) return;
    await updatePhoto(editModalPhoto.id, {
      editTags: selectedTags,
      editNote: customNote.trim(),
    });
    setEditModalPhoto(null);
    setSelectedTags([]);
    setCustomNote("");
    refresh();
  }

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

  const visibleFamilyPhotos = allPhotos.filter((p) => !p.deleted);
  const selectedAlbumCount = visibleFamilyPhotos.filter((p) => p.albumSelected).length;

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
              {awsActive ? "AWS 99.8% AI Powered • ShadiSnap" : "Powered by ShadiSnap AI"}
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
            {/* Selfie Oval Scanner */}
            <div className="glass-card flex flex-col items-center rounded-3xl border border-[#FFD54F]/25 p-5">
              <div className="relative flex h-56 w-48 items-center justify-center overflow-hidden rounded-[999px] border-4 border-[#00E5FF] bg-slate-900 shadow-lg shadow-cyan-500/20">
                {cameraOpen ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : selfiePreview ? (
                  <img
                    src={selfiePreview}
                    alt="Your Selfie"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center text-slate-500">
                    <Camera className="mx-auto h-10 w-10 text-[#00E5FF]/70" />
                    <p className="mt-2 text-[11px]">Align your face inside oval</p>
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

              <div className="mt-4 flex gap-2.5">
                {cameraOpen ? (
                  <button
                    type="button"
                    onClick={captureSelfieFromCamera}
                    className="rounded-xl bg-[#00E5FF] px-5 py-2.5 text-xs font-extrabold text-[#070B14]"
                  >
                    Capture Selfie
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700"
                  >
                    <Camera className="h-4 w-4 text-[#00E5FF]" />
                    Open Camera
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => selfieFileRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200"
                >
                  <Upload className="h-4 w-4 text-[#FFD54F]" />
                  Upload Selfie
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <input
                required
                placeholder="Aapka Naam (e.g., Priya Sharma)"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-[#00E5FF]"
              />
              <input
                placeholder="WhatsApp Number (Photo ready hone par link ke liye)"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-[#00E5FF]"
              />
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
              <div className="mt-2 inline-flex rounded-xl border border-slate-800 bg-slate-900/80 p-0.5 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => toggleMatchPrecision(true)}
                  className={`rounded-lg px-2.5 py-1 transition ${strictMode ? "bg-[#00E5FF] text-[#070B14]" : "text-slate-400"}`}
                >
                  99% Exact Match
                </button>
                <button
                  type="button"
                  onClick={() => toggleMatchPrecision(false)}
                  className={`rounded-lg px-2.5 py-1 transition ${!strictMode ? "bg-[#FFD54F] text-[#070B14]" : "text-slate-400"}`}
                >
                  + Side / Far Shots
                </button>
              </div>
              <p className="hidden">
              </p>
            </div>
            {matchedPhotos.length > 0 && (socialUnlocked || studio?.requireSocialGate === false || (!studio?.instagram?.trim() && !studio?.googleReviewUrl?.trim())) && (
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
          (studio?.instagram?.trim() || studio?.googleReviewUrl?.trim()) ? (
            <div className="mt-5">
              <div className="grid grid-cols-3 gap-2 opacity-55 blur-[5px] pointer-events-none select-none">
                {matchedPhotos.slice(0, 6).map((p) => (
                  <div key={p.id} className="aspect-square overflow-hidden rounded-xl bg-slate-900">
                    <img src={p.url} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
              <SocialUnlockGate
                studio={studio}
                weddingId={weddingId}
                onUnlocked={(info) => {
                  setSocialUnlocked(true);
                  if (info?.reviewerName && !guestName) setGuestName(info.reviewerName);
                }}
              />
            </div>
          ) : matchedPhotos.length === 0 ? (
            <div className="glass-card mt-6 rounded-3xl p-8 text-center">
              <p className="text-sm font-bold text-white">Aapki Selfie Save Ho Gayi Hai! ✓</p>
              <p className="mt-1.5 text-xs text-slate-400">
                Jaise hi {studio?.name} wedding photos upload karega, AI aapki saari HD photos automatically match karke WhatsApp par personal link bhej dega.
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
                  className="glass-card relative overflow-hidden rounded-2xl"
                >
                  <img
                    src={p.dataUrl}
                    alt={p.fileName}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover"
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
                    onClick={() => downloadSinglePhoto(p)}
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
          <div className="glass-card flex items-center justify-between rounded-2xl border-[#FFD54F]/30 p-3.5">
            <div>
              <p className="text-xs font-bold text-[#FFD54F]">OWNER ACCESS UNLOCKED</p>
              <p className="text-xs text-slate-300">
                Album Selected: <b className="text-white">{selectedAlbumCount}</b> /{" "}
                {wedding.albumLimit > 0 ? wedding.albumLimit : "Unlimited"}
              </p>
            </div>
            <span className="rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">
              ❤️ {selectedAlbumCount}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {visibleFamilyPhotos.map((p) => (
              <div
                key={p.id}
                onClick={() => setActivePhoto(p)}
                className={`glass-card relative cursor-pointer overflow-hidden rounded-2xl border-2 ${
                  p.albumSelected ? "border-rose-500" : "border-slate-800"
                }`}
              >
                <img
                  src={p.dataUrl}
                  alt={p.fileName}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover"
                />
                <div className="absolute right-2 top-2 flex gap-1">
                  {p.privateOnly && (
                    <span className="rounded-full bg-amber-500 p-1 text-[#070B14]">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}
                  {p.albumSelected && (
                    <span className="rounded-full bg-rose-500 p-1 text-white">
                      <Heart className="h-3 w-3 fill-white" />
                    </span>
                  )}
                </div>
                {p.editTags?.length > 0 && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-[#070B14]">
                    Edit Requested
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FULL-SCREEN OWNER PHOTO REVIEW MODAL */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95">
          <div className="flex items-center justify-between p-4">
            <p className="truncate text-xs font-bold text-slate-300">{activePhoto.fileName}</p>
            <button
              onClick={() => setActivePhoto(null)}
              className="rounded-full bg-slate-800 p-2 text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center p-4">
            <img
              src={activePhoto.dataUrl}
              alt={activePhoto.fileName}
              className="max-h-[65vh] rounded-2xl object-contain"
            />
          </div>
          <div className="grid grid-cols-4 gap-2 border-t border-slate-800 bg-slate-950 p-4">
            <button
              onClick={() => toggleAlbumHeart(activePhoto)}
              className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-[11px] font-bold ${
                activePhoto.albumSelected
                  ? "bg-rose-500 text-white"
                  : "bg-slate-900 text-slate-300"
              }`}
            >
              <Heart className={`h-5 w-5 ${activePhoto.albumSelected ? "fill-white" : ""}`} />
              Album Select
            </button>
            <button
              onClick={() => markClientDelete(activePhoto)}
              className="flex flex-col items-center gap-1 rounded-2xl bg-slate-900 py-3 text-[11px] font-bold text-rose-400"
            >
              <Trash2 className="h-5 w-5" />
              Delete
            </button>
            <button
              onClick={() => togglePrivateOnly(activePhoto)}
              className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-[11px] font-bold ${
                activePhoto.privateOnly
                  ? "bg-[#FFD54F] text-[#070B14]"
                  : "bg-slate-900 text-slate-300"
              }`}
            >
              <Lock className="h-5 w-5" />
              Private Only
            </button>
            <button
              onClick={() => {
                setEditModalPhoto(activePhoto);
                setSelectedTags(activePhoto.editTags || []);
                setCustomNote(activePhoto.editNote || "");
              }}
              className="flex flex-col items-center gap-1 rounded-2xl bg-slate-900 py-3 text-[11px] font-bold text-[#00E5FF]"
            >
              <Sparkles className="h-5 w-5" />
              Request Edit
            </button>
          </div>
        </div>
      )}

      {/* REQUEST EDIT BOTTOM SHEET */}
      {editModalPhoto && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-3xl border border-[#FFD54F]/40 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Request Photo Editing</h3>
              <button onClick={() => setEditModalPhoto(null)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Select kya fix karna hai — photographer ke dashboard me direct note chala jayega:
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
    </div>
  );
}
