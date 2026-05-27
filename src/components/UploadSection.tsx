"use client";

import { FileImage, FileText, Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { URL } from "@/URL";
import type { Invoice } from "@/types/invoice";
import { ErrorPopup } from "@/components/ErrorPopup";
import { deleteInvoice } from "@/lib/invoice-api";
import {
  isAcceptedInvoice,
  NOT_INVOICE_MESSAGE,
} from "@/lib/invoice-validation";

const MAX_FILE_BYTES = 15 * 1024 * 1024;

interface UploadSectionProps {
  onUploaded: (invoice: Invoice) => void;
  compact?: boolean;
}

export function UploadSection({ onUploaded, compact = false }: UploadSectionProps) {
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<"pdf" | "image" | null>(null);
  const [errorPopup, setErrorPopup] = useState<{ title: string; message: string } | null>(
    null,
  );

  function showError(message: string, title = "Upload failed") {
    setErrorPopup({ title, message });
  }

  async function handleFile(file: File, kind: "pdf" | "image") {
    if (file.size > MAX_FILE_BYTES) {
      showError("File must be smaller than 15 MB", "File too large");
      return;
    }

    if (/\.csv$/i.test(file.name) || file.type === "text/csv") {
      showError("CSV files are not supported. Upload a PDF or image.", "Invalid file type");
      return;
    }

    setUploading(kind);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(URL.invoiceCreate, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Upload failed");
      }

      if (!data.invoice) {
        throw new Error("Upload succeeded but no invoice was returned");
      }

      const invoice = data.invoice as Invoice;

      if (!isAcceptedInvoice(invoice)) {
        void deleteInvoice(invoice.id).catch(() => {});
        throw new Error(NOT_INVOICE_MESSAGE);
      }

      onUploaded(invoice);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      const title = message === NOT_INVOICE_MESSAGE ? "Not an invoice" : "Upload failed";
      showError(message, title);
    } finally {
      setUploading(null);
      if (pdfInputRef.current) pdfInputRef.current.value = "";
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }

  const fileInputs = (
    <>
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file, "pdf");
        }}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file, "image");
        }}
      />
    </>
  );

  const uploadButtons = (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={uploading !== null}
        onClick={() => pdfInputRef.current?.click()}
        className={
          compact
            ? "inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-500/25 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            : "inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        }
      >
        {uploading === "pdf" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        Upload PDF
      </button>
      <button
        type="button"
        disabled={uploading !== null}
        onClick={() => imageInputRef.current?.click()}
        className={
          compact
            ? "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:border-violet-200 hover:bg-violet-50/50 disabled:cursor-not-allowed disabled:opacity-60"
            : "inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        }
      >
        {uploading === "image" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileImage className="h-4 w-4" />
        )}
        Upload image
      </button>
    </div>
  );

  const errorPopupEl = (
    <ErrorPopup
      open={errorPopup !== null}
      title={errorPopup?.title}
      message={errorPopup?.message ?? ""}
      onClose={() => setErrorPopup(null)}
    />
  );

  if (compact) {
    return (
      <>
        {fileInputs}
        {uploadButtons}
        {errorPopupEl}
      </>
    );
  }

  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Upload className="h-5 w-5 text-violet-600" />
          <h2 className="text-lg font-semibold text-slate-900">Import invoices</h2>
        </div>
        <p className="mb-4 text-sm text-slate-600">
          Upload tax/GST invoice PDFs or images only. Other documents are rejected.
        </p>
        {fileInputs}
        {uploadButtons}
      </section>
      {errorPopupEl}
    </>
  );
}
