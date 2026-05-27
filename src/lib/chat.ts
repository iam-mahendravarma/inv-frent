import type { Invoice } from "@/types/invoice";

function formatCurrency(amount?: number): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatInvoiceSummary(inv: Invoice): string {
  const lines = [
    `**${inv.invoiceNumber ?? "Unknown invoice"}** (${inv.fileName})`,
    `- Company: ${inv.companyName ?? "—"}`,
    `- Customer: ${inv.customerName ?? "—"}`,
    `- Date: ${inv.invoiceDate ?? "—"}`,
    `- GSTIN: ${inv.gstin ?? "—"}`,
    `- HSN codes: ${inv.hsnCodes.length ? inv.hsnCodes.join(", ") : "—"}`,
    `- Total: ${formatCurrency(inv.totalAmount)}`,
  ];
  return lines.join("\n");
}

function matchesQuery(inv: Invoice, query: string): boolean {
  const q = query.toLowerCase();
  const fields = [
    inv.invoiceNumber,
    inv.companyName,
    inv.customerName,
    inv.gstin,
    inv.customerGstin,
    inv.placeOfSupply,
    inv.invoiceDate,
    ...inv.hsnCodes,
    ...inv.lineItems.map((i) => i.description),
    inv.fileName,
  ];
  return fields.some((f) => f && f.toLowerCase().includes(q));
}

function extractSearchTerm(message: string): string {
  const quoted = message.match(/["']([^"']+)["']/);
  if (quoted?.[1]) return quoted[1];

  const afterColon = message.match(/(?:number|name|code|for|is)\s+([A-Za-z0-9\-/.]+)/i);
  if (afterColon?.[1]) return afterColon[1];

  const tokens = message
    .toLowerCase()
    .replace(
      /\b(show|find|get|what|is|the|invoice|details|about|for|me|please|tell|list|all|my|a|an)\b/g,
      " ",
    )
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  return tokens.join(" ") || message.trim();
}

export function answerInvoiceQuery(message: string, invoices: Invoice[]): string {
  const lower = message.toLowerCase().trim();

  if (!invoices.length) {
    return "No invoices have been uploaded yet. Upload a PDF or image invoice to get started.";
  }

  if (/^(list|show)\s+(all\s+)?invoices?/.test(lower) || lower === "all invoices") {
    const list = invoices
      .slice(0, 15)
      .map(
        (inv, i) =>
          `${i + 1}. ${inv.invoiceNumber ?? "—"} — ${inv.companyName ?? inv.fileName} (${formatCurrency(inv.totalAmount)})`,
      )
      .join("\n");
    return `Here are your uploaded invoices (${invoices.length} total):\n\n${list}`;
  }

  if (/how many|count/.test(lower)) {
    return `You have **${invoices.length}** invoice(s) in the system.`;
  }

  const term = extractSearchTerm(message);
  const matches = term
    ? invoices.filter((inv) => matchesQuery(inv, term))
    : [];

  if (lower.includes("hsn")) {
    const hsnMatch = message.match(/\b(\d{4,8})\b/);
    if (hsnMatch) {
      const code = hsnMatch[1];
      const withHsn = invoices.filter(
        (inv) =>
          inv.hsnCodes.includes(code) ||
          inv.lineItems.some((li) => li.hsnCode === code),
      );
      if (!withHsn.length) {
        return `No invoices found with HSN code **${code}**.`;
      }
      return withHsn.map(formatInvoiceSummary).join("\n\n---\n\n");
    }
    const allHsn = [
      ...new Set(invoices.flatMap((inv) => inv.hsnCodes)),
    ].filter(Boolean);
    return allHsn.length
      ? `HSN codes across all invoices:\n${allHsn.join(", ")}`
      : "No HSN codes were extracted from uploaded invoices.";
  }

  if (
    lower.includes("invoice number") ||
    lower.includes("inv no") ||
    /\binv[-\s]?\d/i.test(message)
  ) {
    const numMatch = message.match(/\b([A-Z]{0,4}[-/]?\d{2,}[A-Z0-9\-/]*)\b/i);
    const search = numMatch?.[1] ?? term;
    const found = invoices.filter((inv) =>
      inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase()),
    );
    if (!found.length) {
      return `No invoice found with number matching **${search}**.`;
    }
    return found.map(formatInvoiceSummary).join("\n\n---\n\n");
  }

  if (lower.includes("company") || lower.includes("seller") || lower.includes("supplier")) {
    const found = matches.length
      ? matches
      : invoices.filter((inv) =>
          inv.companyName?.toLowerCase().includes(term.toLowerCase()),
        );
    if (!found.length) {
      return `No invoices found for company matching **${term}**.`;
    }
    return found.map(formatInvoiceSummary).join("\n\n---\n\n");
  }

  if (lower.includes("customer") || lower.includes("buyer") || lower.includes("bill to")) {
    const found = matches.length
      ? matches
      : invoices.filter((inv) =>
          inv.customerName?.toLowerCase().includes(term.toLowerCase()),
        );
    if (!found.length) {
      return `No invoices found for customer matching **${term}**.`;
    }
    return found.map(formatInvoiceSummary).join("\n\n---\n\n");
  }

  if (lower.includes("total") || lower.includes("amount")) {
    const grand = invoices.reduce((sum, inv) => sum + (inv.totalAmount ?? 0), 0);
    return `Combined total across ${invoices.length} invoice(s): **${formatCurrency(grand)}**`;
  }

  if (matches.length === 1) {
    return formatInvoiceSummary(matches[0]);
  }

  if (matches.length > 1) {
    return `Found ${matches.length} matching invoices:\n\n${matches.map(formatInvoiceSummary).join("\n\n---\n\n")}`;
  }

  if (term && term.length > 1) {
    return `No invoices matched **"${term}"**. Try asking with an invoice number, company name, customer name, or HSN code.\n\nExample: "Show invoice INV-2024-001" or "HSN code 8471"`;
  }

  return `I can help you find invoice details. Try asking about:\n- Invoice number (e.g. "invoice number INV-1001")\n- Company or customer name\n- HSN code\n- "List all invoices"\n\nYou currently have **${invoices.length}** invoice(s) stored.`;
}
