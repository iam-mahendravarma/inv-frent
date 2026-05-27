import { createWorker } from "tesseract.js";
import type { Invoice } from "@/types/invoice";
import { parseInvoiceFromText } from "@/lib/extract-invoice";

async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text ?? "";
  } finally {
    await parser.destroy();
  }
}

async function extractTextFromImage(buffer: Buffer): Promise<string> {
  const worker = await createWorker("eng");
  try {
    const {
      data: { text },
    } = await worker.recognize(buffer);
    return text ?? "";
  } finally {
    await worker.terminate();
  }
}

export async function extractInvoiceFromFile(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  id: string,
): Promise<Invoice> {
  const isPdf =
    mimeType === "application/pdf" || fileName.toLowerCase().endsWith(".pdf");
  const fileType: Invoice["fileType"] = isPdf ? "pdf" : "image";

  let text = "";
  try {
    text = isPdf
      ? await extractTextFromPdf(buffer)
      : await extractTextFromImage(buffer);
  } catch {
    text = "";
  }

  const uploadedAt = new Date().toISOString();
  const meta = { id, fileName, fileType, uploadedAt };

  if (!text.trim()) {
    return {
      ...meta,
      hsnCodes: [],
      lineItems: [],
      companyName: undefined,
      rawText: "No text could be extracted. Try a clearer scan or PDF with selectable text.",
    };
  }

  return parseInvoiceFromText(text, meta);
}
