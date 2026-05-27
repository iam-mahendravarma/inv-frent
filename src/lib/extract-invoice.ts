import type { Invoice, LineItem } from "@/types/invoice";

function firstMatch(text: string, patterns: RegExp[]): string | undefined {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return undefined;
}

function parseAmount(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const cleaned = value.replace(/[,₹\s]/g, "");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : undefined;
}

function extractHsnCodes(text: string): string[] {
  const codes = new Set<string>();
  const patterns = [
    /\bHSN[:\s/]*(\d{4,8})\b/gi,
    /\bSAC[:\s/]*(\d{4,8})\b/gi,
    /\b(\d{6,8})\b(?=.*(?:HSN|qty|rate|amount))/gi,
  ];
  for (const pattern of patterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      if (match[1] && match[1].length >= 4) codes.add(match[1]);
    }
  }
  return [...codes];
}

function extractLineItems(text: string): LineItem[] {
  const items: LineItem[] = [];
  const rowPattern =
    /([A-Za-z][\w\s\-.,]{2,60}?)\s+(\d{4,8})\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+([\d,]+(?:\.\d+)?)/g;
  let match: RegExpExecArray | null;
  while ((match = rowPattern.exec(text)) !== null) {
    items.push({
      description: match[1].trim(),
      hsnCode: match[2],
      quantity: parseFloat(match[3]),
      rate: parseFloat(match[4]),
      amount: parseAmount(match[5]),
    });
  }
  return items.slice(0, 20);
}

export function parseInvoiceFromText(
  text: string,
  meta: Pick<Invoice, "id" | "fileName" | "fileType" | "uploadedAt">,
): Omit<Invoice, "id" | "fileName" | "fileType" | "uploadedAt"> & {
  id: string;
  fileName: string;
  fileType: Invoice["fileType"];
  uploadedAt: string;
} {
  const normalized = text.replace(/\r\n/g, "\n");

  const invoiceNumber = firstMatch(normalized, [
    /(?:invoice\s*(?:no|number|#)|inv\s*(?:no|#)?)[:\s]*([A-Z0-9][A-Z0-9\-/]{2,24})/i,
    /\b(?:bill|tax)\s*(?:no|number)[:\s]*([A-Z0-9][A-Z0-9\-/]{2,24})/i,
  ]);

  const invoiceDate = firstMatch(normalized, [
    /(?:invoice\s*date|date\s*of\s*invoice|dated)[:\s]*(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})/i,
    /\b(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})\b/,
  ]);

  const companyName = firstMatch(normalized, [
    /(?:seller|supplier|from|company)[:\s]*([A-Za-z][A-Za-z0-9\s&.,'-]{2,60})/i,
    /^([A-Z][A-Za-z0-9\s&.,'-]{3,50})(?:\n|$)/m,
  ]);

  const customerName = firstMatch(normalized, [
    /(?:buyer|bill\s*to|customer|consignee|ship\s*to)[:\s]*([A-Za-z][A-Za-z0-9\s&.,'-]{2,60})/i,
  ]);

  const gstin = firstMatch(normalized, [
    /(?:gstin|gst\s*(?:in|no))[:\s]*([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z])/i,
  ]);

  const customerGstin = firstMatch(normalized, [
    /(?:buyer|customer|recipient)\s*gstin[:\s]*([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z])/i,
  ]);

  const placeOfSupply = firstMatch(normalized, [
    /place\s*of\s*supply[:\s]*([A-Za-z\s]{2,40})/i,
  ]);

  const totalAmount = parseAmount(
    firstMatch(normalized, [
      /(?:grand\s*total|total\s*amount|invoice\s*total|net\s*amount)[:\s]*[₹]?\s*([\d,]+(?:\.\d{2})?)/i,
      /(?:amount\s*payable)[:\s]*[₹]?\s*([\d,]+(?:\.\d{2})?)/i,
    ]),
  );

  const subtotal = parseAmount(
    firstMatch(normalized, [
      /(?:taxable\s*value|sub\s*total|subtotal)[:\s]*[₹]?\s*([\d,]+(?:\.\d{2})?)/i,
    ]),
  );

  const cgst = parseAmount(
    firstMatch(normalized, [/CGST[:\s@]*[\d.%]*\s*[₹]?\s*([\d,]+(?:\.\d{2})?)/i]),
  );
  const sgst = parseAmount(
    firstMatch(normalized, [/SGST[:\s@]*[\d.%]*\s*[₹]?\s*([\d,]+(?:\.\d{2})?)/i]),
  );
  const igst = parseAmount(
    firstMatch(normalized, [/IGST[:\s@]*[\d.%]*\s*[₹]?\s*([\d,]+(?:\.\d{2})?)/i]),
  );

  const hsnCodes = extractHsnCodes(normalized);
  const lineItems = extractLineItems(normalized);

  return {
    ...meta,
    invoiceNumber,
    invoiceDate,
    companyName,
    customerName,
    gstin,
    customerGstin,
    placeOfSupply,
    subtotal,
    cgst,
    sgst,
    igst,
    totalAmount,
    hsnCodes,
    lineItems,
    rawText: normalized.slice(0, 8000),
  };
}
