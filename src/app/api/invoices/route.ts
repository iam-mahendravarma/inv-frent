import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { extractInvoiceFromFile } from "@/lib/extract-file";
import { getAllInvoices, saveInvoice, saveUploadedFile } from "@/lib/invoice-store";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function GET() {
  try {
    const invoices = await getAllInvoices();
    return NextResponse.json({ invoices });
  } catch (error) {
    console.error("GET /api/invoices", error);
    return NextResponse.json(
      { error: "Failed to load invoices" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type) && !file.name.match(/\.(pdf|jpe?g|png|webp|gif)$/i)) {
      return NextResponse.json(
        { error: "Only PDF and image files (JPEG, PNG, WebP, GIF) are allowed" },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File must be smaller than 15 MB" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    await saveUploadedFile(buffer, file.name);

    const id = uuidv4();
    const invoice = await extractInvoiceFromFile(
      buffer,
      file.name,
      file.type || "application/octet-stream",
      id,
    );

    await saveInvoice(invoice);

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    console.error("POST /api/invoices", error);
    return NextResponse.json(
      { error: "Failed to process invoice" },
      { status: 500 },
    );
  }
}
