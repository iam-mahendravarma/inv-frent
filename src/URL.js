/**
 * API endpoint URLs for inv-frent.
 *
 * External (Flask inv-backend): set NEXT_PUBLIC_API_BASE (default http://localhost:5002).
 * Legacy env NEXT_PUBLIC_API_BASE_URL is still read if API_BASE is unset.
 * Internal (Next.js only): set NEXT_PUBLIC_API_BASE= to use /api/* routes.
 *
 * Upload: POST /invoices (multipart field "file")
 * List:   GET /api/invoices (or GET /invoices on backend)
 */


// const DEFAULT_API_BASE = "http://localhost:5001";
const DEFAULT_API_BASE = "https://invoice-seven-dusky.vercel.app"

// tewst



const raw =
  process.env.NEXT_PUBLIC_API_BASE ?? process.env.NEXT_PUBLIC_API_BASE_URL;
const externalBase = (
  raw === undefined ? DEFAULT_API_BASE : raw
).replace(/\/$/, "");

const useExternalApi = externalBase.length > 0;

function external(path) {
  return `${externalBase}${path}`;
}

function internal(path) {
  return `/api${path}`;
}

/** @type {{
 *   invoices: string;
 *   invoiceCreate: string;
 *   invoiceById: (id: string) => string;
 *   invoiceFile: (id: string) => string;
 *   chat: string;
 *   health: string;
 * }} */
export const URL = useExternalApi
  ? {
      invoices: external("/api/invoices"),
      invoiceCreate: external("/invoices"),
      invoiceById: (id) => external(`/invoices/${encodeURIComponent(id)}`),
      invoiceFile: (id) => external(`/invoices/${encodeURIComponent(id)}/file`),
      chat: external("/api/chat"),
      health: external("/health"),
    }
  : {
      invoices: internal("/invoices"),
      invoiceCreate: internal("/invoices"),
      invoiceById: (id) => internal(`/invoices/${encodeURIComponent(id)}`),
      invoiceFile: (id) => internal(`/invoices/${encodeURIComponent(id)}/file`),
      chat: internal("/chat"),
      health: internal("/health"),
    };

export const API_BASE = useExternalApi ? externalBase : "";
export const API_BASE_URL = API_BASE;
export const USE_EXTERNAL_API = useExternalApi;
