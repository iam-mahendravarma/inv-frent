"use client";

import { AlertCircle, X } from "lucide-react";
import { useEffect } from "react";

interface ErrorPopupProps {
  open: boolean;
  title?: string;
  message: string;
  onClose: () => void;
}

export function ErrorPopup({
  open,
  title = "Upload failed",
  message,
  onClose,
}: ErrorPopupProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="error-popup-title"
        aria-describedby="error-popup-message"
        className={`fixed right-4 top-24 z-50 flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-red-100 bg-white shadow-2xl shadow-red-500/10 transition-transform duration-300 ease-out sm:right-6 ${
          open ? "translate-x-0" : "pointer-events-none translate-x-[calc(100%+1rem)]"
        }`}
      >
        <div className="flex items-center justify-between border-b border-red-100 bg-red-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            <h2 id="error-popup-title" className="font-semibold text-slate-900">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col px-5 py-5">
          <p id="error-popup-message" className="text-sm leading-relaxed text-slate-600">
            {message}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            OK
          </button>
        </div>
      </aside>
    </>
  );
}
