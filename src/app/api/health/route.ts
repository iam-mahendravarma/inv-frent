import { NextResponse } from "next/server";
import { getAllInvoices } from "@/lib/invoice-store";

export const runtime = "nodejs";

export async function GET() {
  try {
    await getAllInvoices();
    return NextResponse.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error("GET /api/health", error);
    return NextResponse.json(
      { status: "error", database: String(error) },
      { status: 500 },
    );
  }
}
