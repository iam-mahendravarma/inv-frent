/** Table/display helpers — map API fields only; never substitute gstin or rawText for labels. */

export function displayOptional(value?: string | null): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

/** Old bad extraction; backend fix + re-upload resolves. */
export function isBadInvoiceNumber(invoiceNumber?: string): boolean {
  if (!invoiceNumber?.trim()) return true;
  return invoiceNumber.trim().toUpperCase() === "INVOICE";
}

export function displayInvoiceNumber(invoiceNumber?: string): string {
  if (isBadInvoiceNumber(invoiceNumber)) return "—";
  return invoiceNumber!.trim();
}

export function formatInrTotal(totalAmount?: number): string {
  if (totalAmount == null) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(totalAmount);
}
