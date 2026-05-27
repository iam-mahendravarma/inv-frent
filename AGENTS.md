<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## inv-backend contract (Flask)

**Follow this backend contract exactly; do not invent fields or endpoints.**

### Environment

- `NEXT_PUBLIC_API_BASE=http://localhost:5002` (default backend port in `run.py`)
- Endpoints: `src/URL.js`
- Types: `src/types/invoice.ts` (camelCase only — never snake_case API fields)

### Endpoints

| Method | Path | Notes |
|--------|------|-------|
| GET | `/api/invoices` or `/invoices` | `{ invoices: Invoice[] }` |
| POST | `/invoices` or `/invoices/upload` | Upload only — **not** `POST /api/invoices` |
| GET | `/invoices/:id` | `{ invoice: Invoice }` |
| POST | `/api/chat` | `{ message }` → `{ reply }` |
| GET | `/health` | Dev: `ocr.tesseract`, `ocr.poppler` |

Errors: `{ error: string }` with HTTP status (400, 409, 413, 500).

### Upload

- Multipart field name: `file`
- Types: PDF, JPEG, PNG, WebP, GIF — max 15 MB
- Success: **201** `{ invoice: Invoice }` — not a failure on 201; check field quality
- Re-upload creates a new record (no in-place update)

### Table column mapping

| UI column | API field | Do not use |
|-----------|-----------|------------|
| Invoice # | `invoiceNumber` | `fileName`, literal `"INVOICE"` |
| Company | `companyName` | `gstin`, `rawText` |
| Customer | `customerName` | — |
| Date | `invoiceDate` | — |
| HSN | `hsnCodes` (all codes) | first only |
| Total | `totalAmount` (INR) | when undefined use `—` |

Display helpers: `src/lib/invoice-display.ts`

### Extraction quality

- Success: several of `invoiceNumber`, `customerName`, `companyName`, `invoiceDate`, `totalAmount`, `hsnCodes.length > 0`
- Failure/partial: empty `hsnCodes` + `lineItems` and missing fields, or OCR hints in `rawText`
- Logic: `src/lib/invoice-extraction.ts`

### Next.js proxy (optional)

If using rewrites instead of direct `NEXT_PUBLIC_API_BASE`, upload must proxy to `/invoices`, not `/api/invoices`. See brief in repo history or `.env.example`.
