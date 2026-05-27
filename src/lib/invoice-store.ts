import { promises as fs } from "fs";
import path from "path";
import type { Invoice } from "@/types/invoice";

const DATA_DIR = path.join(process.cwd(), "data");
const INVOICES_FILE = path.join(DATA_DIR, "invoices.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  try {
    await fs.access(INVOICES_FILE);
  } catch {
    await fs.writeFile(INVOICES_FILE, "[]", "utf-8");
  }
}

export async function getAllInvoices(): Promise<Invoice[]> {
  await ensureDataDir();
  const raw = await fs.readFile(INVOICES_FILE, "utf-8");
  return JSON.parse(raw) as Invoice[];
}

export async function saveInvoice(invoice: Invoice): Promise<Invoice> {
  await ensureDataDir();
  const invoices = await getAllInvoices();
  invoices.unshift(invoice);
  await fs.writeFile(INVOICES_FILE, JSON.stringify(invoices, null, 2), "utf-8");
  return invoice;
}

export async function deleteInvoiceById(id: string): Promise<boolean> {
  await ensureDataDir();
  const invoices = await getAllInvoices();
  const next = invoices.filter((inv) => inv.id !== id);
  if (next.length === invoices.length) return false;
  await fs.writeFile(INVOICES_FILE, JSON.stringify(next, null, 2), "utf-8");
  return true;
}

export async function saveUploadedFile(
  buffer: Buffer,
  fileName: string,
): Promise<string> {
  await ensureDataDir();
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storedName = `${Date.now()}-${safeName}`;
  const filePath = path.join(UPLOADS_DIR, storedName);
  await fs.writeFile(filePath, buffer);
  return storedName;
}
