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

const MIN_AWAY_SECONDS = 6; // Real anti-cheat minimum away-time on Instagram / Google Review

function buildInstagramUrl(raw) {
  const clean = (raw || "").trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  const handle = clean.replace(/^@+/, "").replace(/^instagram\.com\//i, "");
  return `https://www.instagram.com/${handle}/`;
}

export default function SocialUnlockGate({ studio, weddingId, onUnlocked }) {
  const instaUrl = buildInstagramUrl(studio?.instagram);
  const googleUrl = (studio?.googleReviewUrl || "").trim();

  const defaultTab = instaUrl ? "instagram" : "google";
  const [choice, setChoice] = useState(defaultTab); // "instagram" | "google"
  const [visitStartedAt, setVisitStartedAt] = useState(null);
  const [awaySeconds, setAwaySeconds] = useState(0);
  const [hasReturnedValid, setHasReturnedValid] = useState(false);
  const [proofInput, setProofInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const hiddenAtRef = useRef(null);
  const accumulatedAwayRef = useRef(0);

  // Real visibility & focus away-time tracker (catches instant back-button / fake clicks!)
  useEffect(() => {
    if (!visitStartedAt) return;

    const recordHidden = () => {
      if (!hiddenAtRef.current) hiddenAtRef.current = Date.now();
    };

    const recordReturn = () => {
      if (hiddenAtRef.current) {
        const deltaSec = (Date.now() - hiddenAtRef.current) / 1000;
        accumulatedAwayRef.current += deltaSec;
        hiddenAtRef.current = null;
      } else {
        // Fallback for browsers where new tab opens without hiding current tab completely
        const elapsed = (Date.now() - visitStartedAt) / 1000;
        if (elapsed > accumulatedAwayRef.current) {
          accumulatedAwayRef.current = elapsed;
        }
      }
      const total = Math.floor(accumulatedAwayRef.current);
      setAwaySeconds(total);

      if (total >= MIN_AWAY_SECONDS) {
        setHasReturnedValid(true);
        setErrorMsg("");
      } else {
        setHasReturnedValid(false);
        setErrorMsg(
          choice === "instagram"
            ? `Aap ${total} sec me hi wapas aa gaye! Pehle Instagram par Follow button dabaiye, fir wapas aakar Verify karein.`
            : `Aap ${total} sec me hi wapas aa gaye! Pehle Google par review submit kijiye, fir wapas aakar Verify karein.`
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

  const handleVerifyUnlock = (e) => {
    e.preventDefault();
    setErrorMsg("");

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

    if (!hasReturnedValid && liveElapsed < MIN_AWAY_SECONDS) {
      setErrorMsg(
        choice === "instagram"
          ? `Verification failed! Pehle Instagram par Follow complete kijiye (${MIN_AWAY_SECONDS - liveElapsed}s wait), bina follow kiye unlock nahi hoga.`
          : `Verification failed! Pehle Google Review complete kijiye (${MIN_AWAY_SECONDS - liveElapsed}s wait), bina review ke unlock nahi hoga.`
      );
      return;
    }

    const val = proofInput.trim();
    if (choice === "instagram") {
      const cleanHandle = val.replace(/^@+/, "");
      if (!/^[a-zA-Z0-9._]{3,30}$/.test(cleanHandle)) {
        setErrorMsg("Apna sahi Instagram @username likhiye (kam se kam 3 letters, bina space ke).");
        return;
      }
      const payload = {
        method: "instagram",
        handle: `@${cleanHandle}`,
        verifiedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(`ss_social_unlock_${weddingId}`, JSON.stringify(payload));
      } catch {
        // ignore storage quota
      }
      onUnlocked(payload);
    } else {
      if (val.length < 2) {
        setErrorMsg("Apna naam likhiye jis naam se Google Review diya hai.");
        return;
      }
      const payload = {
        method: "google_review",
        reviewerName: val,
        verifiedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(`ss_social_unlock_${weddingId}`, JSON.stringify(payload));
      } catch {
        // ignore storage quota
      }
      onUnlocked(payload);
    }
  };

  return (
    <div className="glass-card mx-auto mt-6 max-w-md rounded-3xl border border-[#38BDF8]/30 p-5 text-left shadow-2xl sm:p-6">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
        <Lock className="h-4 w-4" />
        Step 1 · Unlock Selfie Photo Finder
      </div>

      <h2 className="mt-2.5 text-xl font-extrabold text-white">
        Support {studio?.name || "the Studio"} to see your photos
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">
        Apni saari HD wedding photos unlock karne ke liye pehle studio ko{" "}
        <b className="text-white">Instagram par Follow</b> karein — ya agar Instagram nahi hai to{" "}
        <b className="text-white">Google par Review</b> dein.
      </p>

      {/* Switcher between Instagram Follow & Google Review */}
      {instaUrl && googleUrl && (
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-900/90 p-1">
          <button
            type="button"
            onClick={() => {
              setChoice("instagram");
              setErrorMsg("");
              setVisitStartedAt(null);
              setHasReturnedValid(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
              choice === "instagram"
                ? "bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow"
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
              setErrorMsg("");
              setVisitStartedAt(null);
              setHasReturnedValid(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
              choice === "google"
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Star className="h-3.5 w-3.5 fill-current" />
            Google Review
          </button>
        </div>
      )}

      {/* Action Button: Opens Real Instagram / Google Review */}
      <div className="mt-5">
        <button
          type="button"
          onClick={handleOpenExternal}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold shadow-lg transition active:scale-[0.99] ${
            choice === "instagram"
              ? "bg-gradient-to-r from-[#F472B6] via-[#C084FC] to-[#38BDF8] text-[#050816]"
              : "bg-gradient-to-r from-[#FDE68A] to-[#F59E0B] text-[#050816]"
          }`}
        >
          {choice === "instagram" ? (
            <>
              <Instagram className="h-4 w-4" />
              1. Open Instagram & Follow Studio
              <ExternalLink className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              <Star className="h-4 w-4 fill-current" />
              1. Open Google & Leave Review
              <ExternalLink className="h-3.5 w-3.5" />
            </>
          )}
        </button>

        {visitStartedAt && (
          <div className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold">
            {hasReturnedValid ? (
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Visit verified! Ab apna {choice === "instagram" ? "@username" : "naam"} daal kar
                unlock karein.
              </span>
            ) : (
              <span className="text-amber-300">
                Follow / Review complete karke wapas is page par aayein...
              </span>
            )}
          </div>
        )}
      </div>

      {/* Step 2: Proof Input + Verification Check */}
      <form onSubmit={handleVerifyUnlock} className="mt-4 space-y-3">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-300">
            {choice === "instagram"
              ? "2. Apna Instagram @username dalein (Follow check ke liye)"
              : "2. Apna naam dalein (jis naam se Google Review diya)"}
          </label>
          <input
            type="text"
            value={proofInput}
            onChange={(e) => setProofInput(e.target.value)}
            placeholder={choice === "instagram" ? "@your_instagram_id" : "e.g. Rahul Sharma"}
            className="w-full rounded-xl border border-white/15 bg-[#050816] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#38BDF8]"
          />
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/30"
        >
          <ShieldCheck className="h-4 w-4" />
          Verify & Unlock My Photos
        </button>
      </form>
    </div>
  );
}
