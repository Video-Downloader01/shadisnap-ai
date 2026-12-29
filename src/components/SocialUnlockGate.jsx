import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Instagram,
  Lock,
  ShieldCheck,
} from "lucide-react";

const MIN_AWAY_SECONDS = 5;

export function getValidInstagramUrl(raw) {
  const clean = String(raw || "").trim();
  if (!clean) return "";
  // Full instagram.com URL (with or without www/query params)
  if (/^https?:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._]+/i.test(clean)) {
    return clean;
  }
  // Bare instagram.com/username without https://
  if (/^(www\.)?instagram\.com\/[a-zA-Z0-9._]+/i.test(clean)) {
    return `https://${clean.replace(/^https?:\/\//i, "")}`;
  }
  // Block any other non-Instagram protocol/URL (safety)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(clean) || clean.includes("://")) {
    return "";
  }
  // Plain handle like "@royalstudio" or "royalstudio"
  const handle = clean
    .replace(/^@+/, "")
    .replace(/[^a-zA-Z0-9._]/g, "")
    .replace(/\/+$/, "");
  return handle.length >= 2 ? `https://www.instagram.com/${handle}/` : "";
}

export default function SocialUnlockGate({ studio, weddingId, photoCount = 0, onUnlocked }) {
  const instaUrl = getValidInstagramUrl(studio?.instagram);
  const [visitStartedAt, setVisitStartedAt] = useState(null);
  const [awaySeconds, setAwaySeconds] = useState(0);
  const [autoUnlocking, setAutoUnlocking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const hiddenAtRef = useRef(null);
  const accumulatedAwayRef = useRef(0);
  const unlockedFiredRef = useRef(false);

  const completeUnlock = (elapsedSec) => {
    if (unlockedFiredRef.current) return;
    unlockedFiredRef.current = true;
    setAutoUnlocking(true);
    setErrorMsg("");
    try {
      localStorage.setItem(
        `ss_social_unlock_${weddingId}`,
        JSON.stringify({
          method: "instagram",
          awaySeconds: elapsedSec,
          unlockedAt: Date.now(),
        })
      );
    } catch {
      // ignore storage quota errors
    }
    setTimeout(() => {
      onUnlocked();
    }, 550);
  };

  useEffect(() => {
    if (!visitStartedAt || unlockedFiredRef.current) return;

    const recordHidden = () => {
      if (!hiddenAtRef.current) hiddenAtRef.current = Date.now();
    };

    const recordReturn = () => {
      if (unlockedFiredRef.current) return;
      if (hiddenAtRef.current) {
        const deltaSec = (Date.now() - hiddenAtRef.current) / 1000;
        accumulatedAwayRef.current += deltaSec;
        hiddenAtRef.current = null;
      } else {
        const elapsed = (Date.now() - visitStartedAt) / 1000;
        if (elapsed > accumulatedAwayRef.current) {
          accumulatedAwayRef.current = elapsed;
        }
      }
      const total = Math.floor(accumulatedAwayRef.current);
      setAwaySeconds(total);

      if (total >= MIN_AWAY_SECONDS) {
        completeUnlock(total);
      } else {
        setErrorMsg("Please follow on Instagram first — your HD photos unlock automatically when you return.");
      }
    };

    const onVisibility = () => {
      if (document.hidden) recordHidden();
      else recordReturn();
    };

    window.addEventListener("blur", recordHidden);
    window.addEventListener("focus", recordReturn);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("blur", recordHidden);
      window.removeEventListener("focus", recordReturn);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [visitStartedAt]);

  if (!instaUrl) {
    return null;
  }

  const handleOpenInstagram = () => {
    setErrorMsg("");
    accumulatedAwayRef.current = 0;
    hiddenAtRef.current = Date.now();
    setVisitStartedAt(Date.now());
    window.open(instaUrl, "_blank", "noopener,noreferrer");
  };

  const handleManualFallback = () => {
    if (!visitStartedAt) {
      setErrorMsg("Open Instagram and follow the studio to unlock your photos.");
      return;
    }
    const liveElapsed = Math.max(
      awaySeconds,
      Math.floor((Date.now() - visitStartedAt) / 1000)
    );
    if (liveElapsed < MIN_AWAY_SECONDS) {
      setErrorMsg(`Please complete following on Instagram (${MIN_AWAY_SECONDS - liveElapsed}s).`);
      return;
    }
    completeUnlock(liveElapsed);
  };

  return (
    <div className="mt-4">
      <div className="glass-card relative overflow-hidden rounded-3xl border border-[#38BDF8]/35 p-5 shadow-2xl">
        <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#EC4899]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-[#38BDF8]/15 blur-3xl" />

        <div className="relative text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FBBF24]/40 bg-[#FBBF24]/15 text-[#FBBF24]">
            {autoUnlocking ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            ) : (
              <Lock className="h-6 w-6" />
            )}
          </div>

          <h2 className="mt-3 text-lg font-extrabold text-white">
            {autoUnlocking
              ? "Unlocking Your HD Photos..."
              : photoCount > 0
              ? `${photoCount} HD Photos Ready`
              : "Unlock Your HD Photos"}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            <strong className="text-[#FBBF24]">{studio?.name}</strong> on Instagram to unlock —
            wapas aate hi aapki saari photos open ho jayengi.
          </p>

          {autoUnlocking ? (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3.5 text-xs font-extrabold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Verified! Gallery open ho rahi hai...
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={handleOpenInstagram}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#EC4899] via-[#A855F7] to-[#38BDF8] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-500/20 transition active:scale-[0.98]"
              >
                <Instagram className="h-4 w-4" />
                Follow {studio?.instagram || studio?.name}
                <ExternalLink className="h-3.5 w-3.5" />
              </button>

              {visitStartedAt && (
                <button
                  type="button"
                  onClick={handleManualFallback}
                  className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 py-2.5 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Followed — Show My Photos
                </button>
              )}

              {errorMsg && (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-left text-xs font-semibold text-rose-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
