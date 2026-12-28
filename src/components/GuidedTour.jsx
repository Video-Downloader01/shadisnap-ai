import React, { useEffect, useState, useCallback } from "react";
import { HelpCircle, X, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";

/**
 * GuidedTour — Mobile-First Interactive Step-by-Step Guide
 * Mobile (<640px): Always renders cleanly docked at bottom with full viewport safety (zero clipping).
 * Desktop (>=640px): Smart spotlight ring + safe viewport-clamped floating card.
 */
export default function GuidedTour({
  tourKey,
  title = "Quick Guide",
  steps = [],
  autoStart = false,
}) {
  const [open, setOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 640 : true
  );

  const storageKey = `ss_tour_done_${tourKey}`;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!autoStart || !steps.length) return;
    try {
      if (!localStorage.getItem(storageKey)) {
        const timer = setTimeout(() => {
          setStepIdx(0);
          setOpen(true);
        }, 900);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, [autoStart, storageKey, steps.length]);

  const activeStep = steps[stepIdx] || null;

  const measureTarget = useCallback(() => {
    if (!open || !activeStep || !activeStep.selector) {
      setRect(null);
      return;
    }
    const el = document.querySelector(activeStep.selector);
    if (!el) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) {
        setRect({
          top: Math.max(8, r.top - 6),
          left: Math.max(8, r.left - 6),
          width: Math.min(window.innerWidth - 16, r.width + 12),
          height: Math.min(window.innerHeight - 16, r.height + 12),
        });
      } else {
        setRect(null);
      }
    };
    update();
    const t = setTimeout(update, 350);
    return () => clearTimeout(t);
  }, [open, activeStep]);

  useEffect(() => {
    const cleanup = measureTarget();
    if (!open) return cleanup;
    const onResize = () => measureTarget();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, { passive: true });
    return () => {
      if (typeof cleanup === "function") cleanup();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize);
    };
  }, [open, stepIdx, measureTarget]);

  function closeTour() {
    setOpen(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
  }

  function handleNext() {
    if (stepIdx < steps.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      closeTour();
    }
  }

  function handlePrev() {
    if (stepIdx > 0) setStepIdx((i) => i - 1);
  }

  if (!steps.length) return null;

  return (
    <>
      {/* Floating "? Guide" Button */}
      <button
        type="button"
        onClick={() => {
          setStepIdx(0);
          setOpen(true);
        }}
        title={`${title} — Step-by-Step Guide`}
        className="fixed bottom-20 right-3.5 z-40 flex items-center gap-1.5 rounded-full border border-[#38BDF8]/50 bg-[#0A132C]/95 px-3.5 py-2 text-xs font-extrabold text-[#7DD3FC] shadow-xl shadow-sky-950/60 backdrop-blur-xl transition hover:scale-105 hover:border-[#FBBF24] hover:text-[#FBBF24] sm:bottom-6 sm:right-6"
      >
        <HelpCircle className="h-4 w-4" />
        <span>Guide</span>
      </button>

      {/* Mobile-First Bottom Sheet / Desktop Centered Modal */}
      {open && activeStep && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center p-3 sm:items-center sm:p-4">
          {/* Dim backdrop */}
          <div
            onClick={closeTour}
            className="fixed inset-0 bg-[#020510]/80 backdrop-blur-[3px]"
          />

          {/* Glowing Spotlight Ring on target element (desktop & visible mobile targets) */}
          {rect && !isMobile && (
            <div
              className="pointer-events-none fixed z-[121] rounded-2xl border-2 border-[#FBBF24] shadow-[0_0_0_9999px_rgba(2,5,16,0.58),0_0_28px_rgba(251,191,36,0.55)] transition-all duration-300"
              style={{
                top: `${rect.top}px`,
                left: `${rect.left}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
              }}
            />
          )}

          {/* Responsive Guide Card — ZERO off-screen clipping on any phone! */}
          <div className="relative z-[122] w-full max-w-md max-h-[82dvh] overflow-y-auto rounded-3xl border border-[#FBBF24]/50 bg-[#0A1228] p-5 text-left shadow-2xl pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24]/15 px-3 py-1 text-[11px] font-extrabold text-[#FBBF24]">
                <Sparkles className="h-3.5 w-3.5" />
                Step {stepIdx + 1} of {steps.length}
              </span>
              <button
                type="button"
                onClick={closeTour}
                aria-label="Close Guide"
                className="rounded-full bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h4 className="mt-3 text-base font-extrabold text-white">{activeStep.title}</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{activeStep.desc}</p>

            {/* Step progress dots */}
            <div className="mt-4 flex items-center gap-1.5">
              {steps.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === stepIdx ? "w-6 bg-[#FBBF24]" : "w-1.5 bg-white/20"
                  }`}
                />
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={closeTour}
                className="rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:text-white"
              >
                Skip
              </button>

              <div className="flex items-center gap-2">
                {stepIdx > 0 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-royal flex items-center gap-1 rounded-xl px-4 py-2.5 text-xs"
                >
                  {stepIdx === steps.length - 1 ? "Done ✓" : "Next"}
                  {stepIdx < steps.length - 1 && <ChevronRight className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
