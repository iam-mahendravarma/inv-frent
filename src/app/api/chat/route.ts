import { NextRequest, NextResponse } from "next/server";
import { answerInvoiceQuery } from "@/lib/chat";
import { getAllInvoices } from "@/lib/invoice-store";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const invoices = await getAllInvoices();
    const reply = answerInvoiceQuery(message, invoices);

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("POST /api/chat", error);
    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 },
    );
  }
}
