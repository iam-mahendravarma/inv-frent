# Invoice Intelligence (Next.js)

Upload invoice **PDFs** and **images**, extract structured fields (invoice number, company, customer, HSN, GSTIN, totals), store them in a table, and query the data through an in-app chatbot.

## Features

- **Upload** — Separate buttons for PDF and image import (JPEG, PNG, WebP, GIF)
- **Extraction** — PDF text via `pdf-parse`; images via `tesseract.js` OCR, then regex parsing for common GST invoice fields
- **Table** — Sortable-style grid with expandable row details and line items
- **Chatbot** — Natural-language lookup by invoice number, company, customer, HSN code, totals, and more

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

| Path | Purpose |
|------|---------|
| `src/app/api/invoices` | `GET` list / `POST` upload & extract |
| `src/app/api/chat` | `POST` chat queries against stored invoices |
| `src/lib/extract-invoice.ts` | Parse text into invoice fields |
| `src/lib/extract-file.ts` | PDF + image OCR pipeline |
| `src/lib/chat.ts` | Query matching & responses |
| `data/invoices.json` | Persisted extracted records |
| `data/uploads/` | Raw uploaded files (gitignored) |

## Improving extraction accuracy

Regex parsing works best on clear, text-based PDFs. For production:

- Replace or augment OCR with **Google Document AI**, **AWS Textract**, or **Azure Form Recognizer**
- Add an LLM step to normalize messy OCR into JSON
- Tune patterns in `src/lib/extract-invoice.ts` for your invoice templates

## Tech stack

- Next.js (App Router), TypeScript, Tailwind CSS
- `pdf-parse`, `tesseract.js`, file-based JSON store
