export interface LineItem {
  description: string;
  hsnCode?: string;
  quantity?: number;
  rate?: number;
  amount?: number;
}

export interface Invoice {
  id: string;
  fileName: string;
  fileType: "pdf" | "image";
  uploadedAt: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  companyName?: string;
  customerName?: string;
  gstin?: string;
  customerGstin?: string;
  placeOfSupply?: string;
  subtotal?: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  totalAmount?: number;
  hsnCodes: string[];
  lineItems: LineItem[];
  rawText?: string;
}

export interface ChatDownload {
  invoiceId: string;
  fileName: string;
  fileType: "pdf" | "image";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  download?: ChatDownload;
}
