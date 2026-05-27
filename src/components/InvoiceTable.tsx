"use client";

import { AlertTriangle, ChevronDown, Inbox, Loader2, Trash2 } from "lucide-react";
import { Fragment, useState } from "react";
import type { Invoice } from "@/types/invoice";
import { DeleteInvoiceModal } from "@/components/DeleteInvoiceModal";
import { ExtractionDetails } from "@/components/ExtractionDetails";
import { HsnBadges } from "@/components/HsnBadges";
import {
  displayInvoiceNumber,
  displayOptional,
  formatInrTotal,
} from "@/lib/invoice-display";
import {
  EMPTY_EXTRACTION_MESSAGE,
  shouldShowEmptyExtractionBanner,
} from "@/lib/invoice-extraction";

interface InvoiceTableProps {
  invoices: Invoice[];
  loading: boolean;
  onDelete: (id: string) => Promise<void>;
}

const COL_COUNT = 8;

function formatCurrency(amount?: number): string {
  return formatInrTotal(amount);
}

export function InvoiceTable({ invoices, loading, onDelete }: InvoiceTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleConfirmDelete() {
    if (!invoiceToDelete) return;
    const id = invoiceToDelete.id;
    setDeleting(true);
    try {
      await onDelete(id);
      if (expandedId === id) setExpandedId(null);
      setInvoiceToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
    <DeleteInvoiceModal
      open={invoiceToDelete !== null}
      invoice={invoiceToDelete}
      deleting={deleting}
      onConfirm={() => void handleConfirmDelete()}
      onCancel={() => {
        if (!deleting) setInvoiceToDelete(null);
      }}
    />
    <section className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-8 py-5">
        <h2 className="text-lg font-semibold text-slate-900">Invoices</h2>
        <span className="text-base text-slate-500">
          {loading ? "Loading…" : `${invoices.length} record${invoices.length === 1 ? "" : "s"}`}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-white text-base font-semibold text-slate-600">
              <th className="w-10 px-4 py-5" aria-label="Expand row" />
              <th className="px-4 py-5">Invoice #</th>
              <th className="px-8 py-5">Company</th>
              <th className="px-8 py-5">Customer</th>
              <th className="px-8 py-5">Date</th>
              <th className="px-8 py-5">HSN</th>
              <th className="px-8 py-5 text-right">Total</th>
              <th className="w-20 px-4 py-5 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-lg text-slate-800">
            {loading && (
              <tr>
                <td colSpan={COL_COUNT} className="px-8 py-20 text-center text-slate-500">
                  <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-violet-500" />
                  Loading invoices…
                </td>
              </tr>
            )}
            {!loading && invoices.length === 0 && (
              <tr>
                <td colSpan={COL_COUNT} className="px-8 py-20 text-center text-slate-500">
                  <Inbox className="mx-auto mb-3 h-12 w-12 text-slate-300" />
                  <p className="text-lg font-medium text-slate-700">No invoices yet</p>
                  <p className="mt-1 text-base">
                    Upload a PDF or image using the buttons above.
                  </p>
                </td>
              </tr>
            )}
            {!loading &&
              invoices.map((inv) => {
                const expanded = expandedId === inv.id;
                const showEmptyBanner = shouldShowEmptyExtractionBanner(inv);
                const hasDetails =
                  showEmptyBanner ||
                  inv.lineItems.length > 0 ||
                  Boolean(inv.rawText?.trim());

                return (
                  <Fragment key={inv.id}>
                    <tr
                      className={`transition hover:bg-slate-50 ${hasDetails ? "cursor-pointer" : ""}`}
                      onClick={() => {
                        if (hasDetails) {
                          setExpandedId(expanded ? null : inv.id);
                        }
                      }}
                    >
                      <td className="px-4 py-5 text-slate-400">
                        {hasDetails ? (
                          <ChevronDown
                            className={`h-5 w-5 transition ${expanded ? "rotate-180" : ""}`}
                          />
                        ) : null}
                      </td>
                      <td className="px-4 py-5 font-medium text-slate-900">
                        {displayInvoiceNumber(inv.invoiceNumber)}
                      </td>
                      <td className="px-8 py-5">{displayOptional(inv.companyName)}</td>
                      <td className="px-8 py-5">{displayOptional(inv.customerName)}</td>
                      <td className="px-8 py-5 text-slate-600">
                        {displayOptional(inv.invoiceDate)}
                      </td>
                      <td className="px-8 py-5">
                        <HsnBadges codes={inv.hsnCodes} />
                      </td>
                      <td className="px-8 py-5 text-right font-semibold text-slate-900">
                        {formatInrTotal(inv.totalAmount)}
                      </td>
                      <td className="px-4 py-5 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInvoiceToDelete(inv);
                          }}
                          className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete invoice ${displayInvoiceNumber(inv.invoiceNumber)}`}
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                    {expanded && hasDetails && (
                      <tr className="bg-amber-50/30">
                        <td colSpan={COL_COUNT} className="px-8 py-5">
                          {showEmptyBanner && (
                            <div
                              className="mb-4 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                              role="status"
                            >
                              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                              <p>{EMPTY_EXTRACTION_MESSAGE}</p>
                            </div>
                          )}

                          {(inv.gstin || inv.customerGstin) && (
                            <dl className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
                              {inv.gstin && (
                                <div>
                                  <dt className="font-medium text-slate-600">Seller GSTIN</dt>
                                  <dd className="text-slate-800">{inv.gstin}</dd>
                                </div>
                              )}
                              {inv.customerGstin && (
                                <div>
                                  <dt className="font-medium text-slate-600">Customer GSTIN</dt>
                                  <dd className="text-slate-800">{inv.customerGstin}</dd>
                                </div>
                              )}
                            </dl>
                          )}

                          {inv.lineItems.length > 0 && (
                            <div className="mb-4 overflow-x-auto">
                              <p className="mb-2 text-sm font-semibold text-slate-700">
                                Line items
                              </p>
                              <table className="w-full min-w-[600px] text-left text-sm">
                                <thead>
                                  <tr className="border-b border-slate-200 text-slate-600">
                                    <th className="py-2 pr-4 font-medium">Description</th>
                                    <th className="py-2 pr-4 font-medium">HSN</th>
                                    <th className="py-2 pr-4 text-right font-medium">Qty</th>
                                    <th className="py-2 pr-4 text-right font-medium">Rate</th>
                                    <th className="py-2 text-right font-medium">Amount</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {inv.lineItems.map((item, idx) => (
                                    <tr key={idx}>
                                      <td className="py-2 pr-4 text-slate-800">
                                        {item.description}
                                      </td>
                                      <td className="py-2 pr-4">
                                        {item.hsnCode ? (
                                          <HsnBadges codes={[item.hsnCode]} />
                                        ) : (
                                          "—"
                                        )}
                                      </td>
                                      <td className="py-2 pr-4 text-right text-slate-600">
                                        {item.quantity ?? "—"}
                                      </td>
                                      <td className="py-2 pr-4 text-right text-slate-600">
                                        {item.rate != null
                                          ? formatCurrency(item.rate)
                                          : "—"}
                                      </td>
                                      <td className="py-2 text-right text-slate-800">
                                        {formatCurrency(item.amount)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          <ExtractionDetails rawText={inv.rawText} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>
    </section>
    </>
  );
}
