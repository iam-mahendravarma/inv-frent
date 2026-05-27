"use client";

import { AlertTriangle, Loader2, X } from "lucide-react";
import { useEffect } from "react";
import type { Invoice } from "@/types/invoice";
import {
  displayInvoiceNumber,
  displayOptional,
  formatInrTotal,
} from "@/lib/invoice-display";

interface DeleteInvoiceModalProps {
  open: boolean;
  invoice: Invoice | null;
  deleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteInvoiceModal({
  open,
  invoice,
  deleting,
  onConfirm,
  onCancel,
}: DeleteInvoiceModalProps) {
  useEffect(() => {
    if (!open || deleting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, deleting, onCancel]);

  const invoiceLabel = invoice
    ? displayInvoiceNumber(invoice.invoiceNumber)
    : "this invoice";

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={deleting ? undefined : onCancel}
        aria-hidden={!open}
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-invoice-title"
        aria-describedby="delete-invoice-description"
        className={`fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 px-4 transition-all duration-200 ${
          open
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-200 bg-red-50 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <h2 id="delete-invoice-title" className="text-lg font-semibold text-slate-900">
                Delete invoice?
              </h2>
            </div>
            <button
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-600 disabled:opacity-50"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-5 py-5">
            <p id="delete-invoice-description" className="text-sm leading-relaxed text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-medium text-slate-900">{invoiceLabel}</span>? This action
              cannot be undone.
            </p>

            {invoice && (
              <dl className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Company</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {displayOptional(invoice.companyName)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Customer</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {displayOptional(invoice.customerName)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Total</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {formatInrTotal(invoice.totalAmount)}
                  </dd>
                </div>
              </dl>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onCancel}
                disabled={deleting}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={deleting || !invoice}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting…
                  </>
                ) : (
                  "Delete invoice"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
