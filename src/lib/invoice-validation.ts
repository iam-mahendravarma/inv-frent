import type { Invoice } from "@/types/invoice";
import { isBadInvoiceNumber } from "@/lib/invoice-display";
import { isExtractionSuccessful } from "@/lib/invoice-extraction";

export const NOT_INVOICE_MESSAGE =
  "This file does not look like a tax/GST invoice. Please upload an invoice PDF or image only (not tutorials, code, or other documents).";

const GSTIN_RE = /\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/;

const INVOICE_KEYWORD_PATTERNS = [
  /\btax\s*invoice\b/i,
  /\bgst\s*invoice\b/i,
  /\bgstin\b/i,
  /\b(hsn|sac)\s*(code)?\b/i,
  /\b(cgst|sgst|igst)\b/i,
  /\bplace\s*of\s*supply\b/i,
  /\bbill\s*to\b/i,
  /\bship\s*to\b/i,
  /\binvoice\s*(no\.?|number|#|date)\b/i,
  /\bamount\s*chargeable\b/i,
  /\btotal\s*amount\b/i,
  /\breverse\s*charge\b/i,
];

/** Patterns common in code, tutorials, and non-invoice PDFs. */
const NON_INVOICE_DOCUMENT_PATTERNS = [
  /\bimport\s+[A-Za-z_][\w.]*/i,
  /\bfrom\s+\w+\s+import\b/i,
  /\bdef\s+\w+\s*\(/,
  /\bclass\s+\w+\s*[:(]/,
  /\bfunction\s+\w*\s*\(/,
  /\bconsole\.(log|error|warn)\b/,
  /#\!\/usr\/bin/,
  /\bpip\s+install\b/i,
  /\bnpm\s+(install|run)\b/i,
  /\b@app\.(route|get|post|delete)\b/,
  /\bif\s+__name__\s*==\s*['"]__main__['"]/,
  /\bREADME\.md\b/i,
  /\bgetting\s+started\b/i,
  /\btutorial\b/i,
  /\bdocumentation\b/i,
  /flask\s+import/i,
  /\bvoid\s+main\s*\(/,
  /\bpublic\s+static\s+void\b/,
  /\bconst\s+\w+\s*=\s*require\s*\(/,
  /\bSELECT\s+.+\s+FROM\b/i,
];

function invoiceTextBlob(invoice: Invoice): string {
  return [
    invoice.rawText,
    invoice.companyName,
    invoice.customerName,
    invoice.invoiceNumber,
    invoice.placeOfSupply,
    ...invoice.lineItems.map((li) => li.description),
  ]
    .filter(Boolean)
    .join("\n");
}

export function fieldLooksLikeCode(text?: string | null): boolean {
  if (!text?.trim()) return false;
  const value = text.trim();
  return NON_INVOICE_DOCUMENT_PATTERNS.some((pattern) => pattern.test(value));
}

function blobHasInvoiceKeywords(blob: string): boolean {
  return INVOICE_KEYWORD_PATTERNS.some((pattern) => pattern.test(blob));
}

function hasStrongInvoiceSignals(invoice: Invoice): boolean {
  if (invoice.gstin && GSTIN_RE.test(invoice.gstin)) return true;
  if (invoice.customerGstin && GSTIN_RE.test(invoice.customerGstin)) return true;
  if (invoice.hsnCodes.length > 0) return true;
  if (
    invoice.totalAmount != null &&
    invoice.invoiceNumber &&
    !isBadInvoiceNumber(invoice.invoiceNumber)
  ) {
    return true;
  }
  return false;
}

function hasInvoiceDocumentSignals(invoice: Invoice, blob: string): boolean {
  return hasStrongInvoiceSignals(invoice) || blobHasInvoiceKeywords(blob);
}

function blobLooksLikeNonInvoiceDocument(blob: string): boolean {
  return NON_INVOICE_DOCUMENT_PATTERNS.some((pattern) => pattern.test(blob));
}

/**
 * Returns true only when extracted content looks like a GST/tax invoice.
 * Rejects code tutorials, generic PDFs, and junk rows (e.g. companyName "flask import Flask").
 */
export function isAcceptedInvoice(invoice: Invoice): boolean {
  const blob = invoiceTextBlob(invoice);
  const codeLike =
    fieldLooksLikeCode(invoice.companyName) ||
    fieldLooksLikeCode(invoice.customerName) ||
    fieldLooksLikeCode(invoice.invoiceNumber);
  const invoiceSignals = hasInvoiceDocumentSignals(invoice, blob);

  if (codeLike && !invoiceSignals) {
    return false;
  }

  if (blobLooksLikeNonInvoiceDocument(blob) && !invoiceSignals) {
    return false;
  }

  if (!invoiceSignals) {
    return false;
  }

  if (isExtractionSuccessful(invoice)) {
    return true;
  }

  return hasStrongInvoiceSignals(invoice);
}
