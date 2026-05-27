"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface ExtractionDetailsProps {
  rawText?: string;
}

export function ExtractionDetails({ rawText }: ExtractionDetailsProps) {
  const [open, setOpen] = useState(false);

  if (!rawText?.trim()) return null;

  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100/80"
        aria-expanded={open}
      >
        Extraction details
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <pre className="max-h-48 overflow-auto whitespace-pre-wrap border-t border-slate-200 px-3 py-2 text-xs text-slate-600">
          {rawText}
        </pre>
      )}
    </div>
  );
}
