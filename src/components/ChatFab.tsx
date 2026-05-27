"use client";

import { ChatAssistantIcon } from "@/components/ChatAssistantIcon";

interface ChatFabProps {
  onClick: () => void;
  open: boolean;
}

export function ChatFab({ onClick, open }: ChatFabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={open ? "Close invoice assistant" : "Open invoice assistant"}
      className={`group fixed bottom-6 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-[0_8px_30px_rgba(79,70,229,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_40px_rgba(79,70,229,0.5)] active:scale-95 sm:right-6 ${
        open ? "pointer-events-none scale-90 opacity-0" : "opacity-100"
      }`}
    >
      <span className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 transition group-hover:opacity-100" />
      <ChatAssistantIcon className="relative h-6 w-6" />
    </button>
  );
}
