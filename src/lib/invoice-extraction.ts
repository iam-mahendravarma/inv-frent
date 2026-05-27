import type { Invoice } from "@/types/invoice";
import { isBadInvoiceNumber } from "@/lib/invoice-display";

const RAW_TEXT_FAILURE_MARKERS = [
  "No text could be extracted",
  "Scanned PDF requires OCR",
  "Tesseract not found",
  "Poppler",
] as const;

export const EMPTY_EXTRACTION_MESSAGE =
  "We couldn't read this invoice. Scanned PDFs need server OCR (Tesseract + Poppler). Try a clearer scan or contact support.";

function extractionQualityScore(invoice: Invoice): number {
  let score = 0;
  if (invoice.invoiceNumber && !isBadInvoiceNumber(invoice.invoiceNumber)) score++;
  if (invoice.customerName?.trim()) score++;
  if (invoice.companyName?.trim()) score++;
  if (invoice.invoiceDate?.trim()) score++;
  if (invoice.totalAmount != null) score++;
  if (invoice.hsnCodes.length > 0) score++;
  return score;
}

/** Several populated fields → successful extraction (201 is not enough on its own). */
export function isExtractionSuccessful(invoice: Invoice): boolean {
  return extractionQualityScore(invoice) >= 2;
}

export function rawTextIndicatesFailure(rawText?: string): boolean {
  if (!rawText) return false;
  return RAW_TEXT_FAILURE_MARKERS.some((marker) => rawText.includes(marker));
}

/** Failed or partial extraction — upload may still return 201. */
export function isExtractionFailed(invoice: Invoice): boolean {
  if (isExtractionSuccessful(invoice)) return false;
  if (rawTextIndicatesFailure(invoice.rawText)) return true;

  const bothEmpty =
    invoice.hsnCodes.length === 0 && invoice.lineItems.length === 0;
  if (bothEmpty && extractionQualityScore(invoice) < 2) return true;

  return extractionQualityScore(invoice) < 2;
}

export function shouldShowEmptyExtractionBanner(invoice: Invoice): boolean {
  return isExtractionFailed(invoice);
}

export function needsExtractionWarning(invoice: Invoice): boolean {
  return !isExtractionSuccessful(invoice);
}
