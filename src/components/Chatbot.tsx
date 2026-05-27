"use client";

import { ArrowUp, Download, Loader2, Sparkles, User } from "lucide-react";
import { ChatAssistantIcon } from "@/components/ChatAssistantIcon";
import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/types/invoice";
import { URL } from "@/URL";

const SUGGESTIONS = [
  "List all invoices",
  "Show invoice INV-001",
  "Find company Acme Corp",
  "HSN code 8471",
  "Total amount?",
];

function renderMarkdownLite(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part.split("\n").map((line, j, arr) => (
      <span key={`${i}-${j}`}>
        {line}
        {j < arr.length - 1 && <br />}
      </span>
    ));
  });
}

function TypingIndicator() {
  return (
    <div className="flex gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600 ring-1 ring-violet-200/80">
        <ChatAssistantIcon className="h-4 w-4" />
      </div>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-4 py-3 shadow-sm">
        <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:0ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:150ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:300ms]" />
      </div>
    </div>
  );
}

interface ChatbotProps {
  embedded?: boolean;
}

export function Chatbot({ embedded = false }: ChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! Ask me about invoice numbers, company names, customers, HSN codes, totals, or say **list all invoices**.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showWelcome =
    embedded &&
    messages.length === 1 &&
    messages[0]?.id === "welcome" &&
    !loading;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (embedded) inputRef.current?.focus();
  }, [embedded]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(URL.chat, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: res.ok
          ? data.reply
          : (data.error ?? "Something went wrong. Please try again."),
        timestamp: new Date().toISOString(),
        download:
          res.ok && data.download?.invoiceId
            ? {
                invoiceId: data.download.invoiceId,
                fileName: data.download.fileName ?? "invoice",
                fileType: data.download.fileType === "image" ? "image" : "pdf",
              }
            : undefined,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Could not reach the server. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`flex min-h-0 flex-col ${
        embedded ? "h-full" : "min-h-[480px] rounded-xl border border-slate-200 shadow-sm"
      }`}
    >
      {!embedded && (
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100">
            <ChatAssistantIcon className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Invoice assistant</h2>
            <p className="text-xs text-slate-500">Query stored invoice data</p>
          </div>
        </div>
      )}

      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
        {showWelcome && (
          <div className="mb-2 rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50/80 p-4">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-violet-100">
              <Sparkles className="h-4 w-4 text-violet-600" />
            </div>
            <p className="text-sm font-medium text-slate-800">
              How can I help with your invoices?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Search by number, company, customer, HSN, or totals—in plain
              language.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            {msg.role === "assistant" ? (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600 ring-1 ring-violet-200/80">
                <ChatAssistantIcon className="h-4 w-4" />
              </div>
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                <User className="h-4 w-4" />
              </div>
            )}
            <div
              className={`max-w-[85%] text-sm leading-relaxed ${
                msg.role === "user"
                  ? "rounded-2xl rounded-tr-md bg-gradient-to-br from-violet-600 to-indigo-600 px-3.5 py-2.5 text-white shadow-md shadow-violet-500/20"
                  : "rounded-2xl rounded-tl-md border border-slate-200/90 bg-white px-3.5 py-2.5 text-slate-700 shadow-sm"
              }`}
            >
              {msg.role === "assistant"
                ? renderMarkdownLite(msg.content)
                : msg.content}
              {msg.role === "assistant" && msg.download ? (
                <a
                  href={URL.invoiceFile(msg.download.invoiceId)}
                  download={msg.download.fileName}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-medium text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download {msg.download.fileName}
                </a>
              ) : null}
            </div>
          </div>
        ))}

        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 border-t border-slate-200/80 bg-white/90 p-3 backdrop-blur-sm">
        <div className="mb-2.5 -mx-1 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void sendMessage(s)}
                disabled={loading}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-1.5 pl-4 shadow-inner ring-1 ring-slate-900/[0.03] transition focus-within:border-violet-300 focus-within:bg-white focus-within:ring-violet-500/15"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message the assistant…"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/25 transition hover:shadow-lg disabled:opacity-40"
            aria-label="Send message"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
            )}
          </button>
        </form>
        <p className="mt-2 text-center text-[10px] text-slate-400">
          AI replies use your uploaded invoice data
        </p>
      </div>
    </div>
  );
}
