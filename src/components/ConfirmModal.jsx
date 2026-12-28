import React from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Trash2, X } from "lucide-react";

/**
 * ConfirmModal — Stylish, Mobile-First In-App Confirmation Popup
 * Rendered via React Portal directly on document.body so it ALWAYS opens
 * right on top of the current mobile/desktop screen (never displaced by scroll/transform).
 */
export default function ConfirmModal({
  open,
  title = "Confirm Action",
  message = "",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger", // "danger" | "warning" | "primary"
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open || typeof document === "undefined") return null;

  const isDanger = variant === "danger";
  const isWarning = variant === "warning";

  const borderClass = isDanger
    ? "border-rose-500/45"
    : isWarning
    ? "border-[#FBBF24]/50"
    : "border-[#38BDF8]/45";

  const iconBgClass = isDanger
    ? "bg-rose-500/20 text-rose-400"
    : isWarning
    ? "bg-[#FBBF24]/20 text-[#FBBF24]"
    : "bg-[#38BDF8]/20 text-[#38BDF8]";

  const btnClass = isDanger
    ? "bg-rose-500 text-white hover:bg-rose-400 shadow-lg shadow-rose-500/25"
    : isWarning
    ? "bg-[#FBBF24] text-[#050816] hover:bg-amber-300 shadow-lg shadow-amber-500/25"
    : "bg-[#38BDF8] text-[#050816] hover:bg-sky-300 shadow-lg shadow-sky-500/25";

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`glass-card relative w-full max-w-sm rounded-3xl border ${borderClass} bg-[#0A1228] p-6 text-center shadow-2xl pb-[max(1.5rem,env(safe-area-inset-bottom))]`}
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${iconBgClass}`}>
          {isDanger ? (
            <Trash2 className="h-6 w-6" />
          ) : isWarning ? (
            <AlertTriangle className="h-6 w-6" />
          ) : (
            <CheckCircle2 className="h-6 w-6" />
          )}
        </div>

        <h3 className="mt-3.5 text-lg font-extrabold text-white">{title}</h3>
        {message && (
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{message}</p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-xl border border-white/15 bg-slate-900/90 py-3 text-xs font-bold text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`rounded-xl py-3 text-xs font-extrabold transition active:scale-95 disabled:opacity-50 ${btnClass}`}
          >
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
