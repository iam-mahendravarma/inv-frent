"use client";

import { AlertTriangle, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Invoice } from "@/types/invoice";
import { ChatDrawer } from "@/components/ChatDrawer";
import { ChatFab } from "@/components/ChatFab";
import { InvoiceTable } from "@/components/InvoiceTable";
import { UploadSection } from "@/components/UploadSection";
import { URL } from "@/URL";
import {
  EMPTY_EXTRACTION_MESSAGE,
  needsExtractionWarning,
} from "@/lib/invoice-extraction";
import { deleteInvoice } from "@/lib/invoice-api";
import { isAcceptedInvoice } from "@/lib/invoice-validation";

export function Dashboard() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [ocrDevWarning, setOcrDevWarning] = useState<string | null>(null);

  const loadInvoices = useCallback(async () => {
    try {
      const res = await fetch(URL.invoices);
      const data = await res.json();
      if (res.ok) {
        const all: Invoice[] = data.invoices ?? [];
        setInvoices(all.filter(isAcceptedInvoice));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInvoices();
  }, [loadInvoices]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    void (async () => {
      try {
        const res = await fetch(URL.health);
        if (!res.ok) return;
        const data = await res.json();
        const tesseract = data.ocr?.tesseract === true;
        const poppler = data.ocr?.poppler === true;
        if (!tesseract || !poppler) {
          const missing = [
            !tesseract && "Tesseract",
            !poppler && "Poppler",
          ].filter(Boolean);
          setOcrDevWarning(
            `Server OCR incomplete (${missing.join(", ")} missing). Scanned PDF uploads may fail until installed on inv-backend.`,
          );
        }
      } catch {
        // Backend unreachable in dev — ignore
      }
    })();
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    try {
      const { id: deletedId } = await deleteInvoice(id);
      setInvoices((prev) => prev.filter((i) => i.id !== deletedId));
      setDeleteError(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete invoice";
      setDeleteError(message);
      throw err;
    }
  }, []);

  function handleUploaded(invoice: Invoice) {
    if (!isAcceptedInvoice(invoice)) return;

    setLoading(true);
    setInvoices((prev) => {
      const without = prev.filter((i) => i.id !== invoice.id);
      return [invoice, ...without];
    });
    if (needsExtractionWarning(invoice)) {
      setUploadWarning(EMPTY_EXTRACTION_MESSAGE);
    } else {
      setUploadWarning(null);
    }
    void loadInvoices();
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-50">
      <header className="shrink-0 border-b border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600">
              Invoice intelligence
            </p>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              Smart Global Solutions
            </h1>
          </div>
          <UploadSection compact onUploaded={handleUploaded} />
        </div>
      </header>

      {(ocrDevWarning || uploadWarning || deleteError) && (
        <div className="shrink-0 space-y-0 border-b border-amber-200/80 bg-amber-50 px-4 py-2 sm:px-6">
          {ocrDevWarning && (
            <p className="flex items-start gap-2 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <span className="font-medium">Dev: </span>
                {ocrDevWarning}
              </span>
            </p>
          )}
          {uploadWarning && (
            <div className="flex items-start justify-between gap-3 text-sm text-amber-900">
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {uploadWarning}
              </p>
              <button
                type="button"
                onClick={() => setUploadWarning(null)}
                className="shrink-0 rounded p-1 text-amber-800 hover:bg-amber-100"
                aria-label="Dismiss warning"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {deleteError && (
            <div className="flex items-start justify-between gap-3 text-sm text-red-900">
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {deleteError}
              </p>
              <button
                type="button"
                onClick={() => setDeleteError(null)}
                className="shrink-0 rounded p-1 text-red-800 hover:bg-red-100"
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      <main className="mx-auto w-full max-w-[96rem] flex-1 overflow-auto px-5 py-7 sm:px-8 sm:py-10">
        <InvoiceTable invoices={invoices} loading={loading} onDelete={handleDelete} />
      </main>

      <ChatFab open={chatOpen} onClick={() => setChatOpen(true)} />
      <ChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
