import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Instagram,
  Lock,
  ShieldCheck,
  Star,
} from "lucide-react";

const MIN_AWAY_SECONDS = 5; // Anti-cheat away-time so instant back-button doesn't bypass follow/review

function buildInstagramUrl(raw) {
  const clean = (raw || "").trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  const handle = clean.replace(/^@+/, "").replace(/^instagram\.com\//i, "").replace(/\/+$/, "");
  return `https://www.instagram.com/${handle}/`;
}

export default function SocialUnlockGate({ studio, weddingId, onUnlocked }) {
  const instaUrl = buildInstagramUrl(studio?.instagram);
  const googleUrl = (studio?.googleReviewUrl || "").trim();

  const defaultTab = instaUrl ? "instagram" : "google";
  const [choice, setChoice] = useState(defaultTab); // "instagram" | "google"
  const [visitStartedAt, setVisitStartedAt] = useState(null);
  const [awaySeconds, setAwaySeconds] = useState(0);
  const [autoUnlocking, setAutoUnlocking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const hiddenAtRef = useRef(null);
  const accumulatedAwayRef = useRef(0);
  const unlockedFiredRef = useRef(false);

  const completeUnlock = (method, elapsedSec) => {
    if (unlockedFiredRef.current) return;
    unlockedFiredRef.current = true;
    setAutoUnlocking(true);
    setErrorMsg("");
    try {
      localStorage.setItem(
        `ss_social_unlock_${weddingId}`,
        JSON.stringify({
          method,
          awaySeconds: elapsedSec,
          unlockedAt: Date.now(),
        })
      );
    } catch {
      // ignore storage quota errors
    }
    setTimeout(() => {
      onUnlocked();
    }, 650);
  };

  // Automatic visibility & focus return tracker — ZERO username typing!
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
        completeUnlock(choice, total);
      } else {
        setErrorMsg(
          choice === "instagram"
            ? `Aap ${total} sec me hi wapas aa gaye! Pehle Instagram par Follow button dabaiye, phir wapas aate hi aapki HD photos apne aap khul jayengi.`
            : `Aap ${total} sec me hi wapas aa gaye! Pehle Google par review submit kijiye, phir wapas aate hi photos apne aap khul jayengi.`
        );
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
  }, [visitStartedAt, choice]);

  const handleOpenExternal = () => {
    const targetUrl = choice === "instagram" ? instaUrl : googleUrl;
    if (!targetUrl) return;
    setErrorMsg("");
    accumulatedAwayRef.current = 0;
    hiddenAtRef.current = Date.now();
    setVisitStartedAt(Date.now());
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleManualCheckFallback = () => {
    if (!visitStartedAt) {
      setErrorMsg(
        choice === "instagram"
          ? "Pehle upar wale button se Instagram open karke studio ko Follow kijiye."
          : "Pehle upar wale button se Google Review page open karke review dijiye."
      );
      return;
    }
    const liveElapsed = Math.max(
      awaySeconds,
      Math.floor((Date.now() - visitStartedAt) / 1000)
    );
    if (liveElapsed < MIN_AWAY_SECONDS) {
      setErrorMsg(
        choice === "instagram"
          ? `Pehle Instagram par Follow complete kijiye (${MIN_AWAY_SECONDS - liveElapsed}s baaki), phir photos turant khul jayengi.`
          : `Pehle Google Review complete kijiye (${MIN_AWAY_SECONDS - liveElapsed}s baaki), phir photos turant khul jayengi.`
      );
      return;
    }
    completeUnlock(choice, liveElapsed);
  };

  // If studio has neither Instagram nor Google Review URL configured, skip gate cleanly
  if (!instaUrl && !googleUrl) {
    return null;
  }

  return (
    <div className="px-4 pt-5 animate-fade-up">
      <div className="glass-card relative overflow-hidden rounded-[2rem] border-[#38BDF8]/30 p-5 shadow-2xl">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#38BDF8]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-[#FBBF24]/15 blur-3xl" />

        <div className="relative">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FBBF24]/40 bg-[#FBBF24]/15 text-[#FBBF24]">
            {autoUnlocking ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            ) : (
              <Lock className="h-6 w-6" />
            )}
          </div>

          <h2 className="mt-3 text-center text-xl font-extrabold text-white">
            {autoUnlocking ? "Follow Verified! Unlocking Photos..." : "HD Photos Unlock Karein"}
          </h2>
          <p className="mt-1.5 text-center text-xs leading-relaxed text-slate-300">
            <strong className="text-[#FBBF24]">{studio?.name || "Studio"}</strong> ko Instagram par
            Follow karein — wapas aate hi aapki saari HD photos{" "}
            <strong className="text-emerald-300">automatically khul jayengi</strong> (koi username
            likhne ki zaroorat nahi!).
          </p>

          {autoUnlocking ? (
            <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-4 text-sm font-extrabold text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              Thank you! Aapki HD Gallery open ho rahi hai...
            </div>
          ) : (
            <>
              {/* Switch between Instagram & Google Review when both are configured */}
              {instaUrl && googleUrl && (
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#050816]/80 p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setChoice("instagram");
                      setVisitStartedAt(null);
                      setAwaySeconds(0);
                      setErrorMsg("");
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                      choice === "instagram"
                        ? "bg-gradient-to-r from-[#EC4899] via-[#A855F7] to-[#38BDF8] text-white shadow-lg"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    Instagram Follow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChoice("google");
                      setVisitStartedAt(null);
                      setAwaySeconds(0);
                      setErrorMsg("");
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                      choice === "google"
                        ? "bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-[#050816] shadow-lg"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" />
                    Google Review
                  </button>
                </div>
              )}

              {/* 1-Tap Action Button */}
              <div className="mt-4 rounded-2xl border border-white/10 bg-[#070D20]/80 p-4">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[#38BDF8]">1-CLICK AUTO UNLOCK</span>
                  {visitStartedAt && (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Auto-Detect Active
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleOpenExternal}
                  className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold transition active:scale-[0.98] ${
                    choice === "instagram"
                      ? "bg-gradient-to-r from-[#EC4899] via-[#A855F7] to-[#38BDF8] text-white shadow-lg shadow-pink-500/20"
                      : "bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-[#050816] shadow-lg shadow-amber-500/20"
                  }`}
                >
                  {choice === "instagram" ? (
                    <>
                      <Instagram className="h-4 w-4" />
                      Follow {studio?.instagram || studio?.name} on Instagram
                    </>
                  ) : (
                    <>
                      <Star className="h-4 w-4" />
                      Write 5-Star Google Review
                    </>
                  )}
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>

                <p className="mt-2.5 text-center text-[11px] leading-relaxed text-slate-400">
                  {choice === "instagram"
                    ? "Button dabaiye → Instagram par Follow karein → Back aate hi photos seedha khul jayengi!"
                    : "Button dabaiye → Google par review post karein → Back aate hi photos seedha khul jayengi!"}
                </p>

                {visitStartedAt && (
                  <button
                    type="button"
                    onClick={handleManualCheckFallback}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2.5 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Follow Kar Liya — Show My HD Photos
                  </button>
                )}
              </div>

              {errorMsg && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-semibold text-rose-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>Auto-Verify Active • Zero Typing Needed</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
