"use client";

import { Minus, X } from "lucide-react";
import { ChatAssistantIcon } from "@/components/ChatAssistantIcon";
import { useEffect } from "react";
import { Chatbot } from "@/components/Chatbot";

interface ChatDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ChatDrawer({ open, onClose }: ChatDrawerProps) {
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
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${
          open
            ? "pointer-events-auto bg-slate-900/25 backdrop-blur-[3px]"
            : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Invoice assistant"
        className={`fixed z-50 flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-6 scale-[0.94] opacity-0"
        } bottom-[5.5rem] right-4 w-[min(calc(100vw-2rem),420px)] h-[min(680px,calc(100dvh-7.5rem))] sm:right-6 sm:bottom-24`}
      >
        <div className="flex h-full min-h-0 flex-col rounded-[28px] bg-white shadow-[0_32px_64px_-16px_rgba(15,23,42,0.28),0_0_0_1px_rgba(15,23,42,0.06)] ring-1 ring-white/80">
          <header className="relative shrink-0 overflow-hidden px-5 pb-4 pt-5">
            <div
              className="absolute inset-0 bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-600"
              aria-hidden
            />
            <div
              className="absolute -right-6 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl"
              aria-hidden
            />
            <div
              className="absolute -bottom-8 left-8 h-24 w-24 rounded-full bg-indigo-400/30 blur-2xl"
              aria-hidden
            />

            <div className="relative flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 shadow-inner ring-1 ring-white/30 backdrop-blur-sm">
                  <ChatAssistantIcon className="h-5 w-5 text-white" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-indigo-600 bg-emerald-400" />
                </div>
                <div>
                  <h2 className="font-semibold tracking-tight text-white">
                    Invoice assistant
                  </h2>
                  <p className="flex items-center gap-1.5 text-xs text-violet-100/95">
                    <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                    Online · Smart Global Solutions
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                  aria-label="Minimize assistant"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                  aria-label="Close assistant"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col bg-gradient-to-b from-slate-50/90 to-white">
            <Chatbot embedded />
          </div>
        </div>
      </aside>
    </>
  );
}
