import { URL } from "@/URL";

export interface DeleteInvoiceResponse {
  deleted: boolean;
  id: string;
}

/** DELETE /invoices/:id — backend returns { deleted: true, id } or { error }. */
export async function deleteInvoice(id: string): Promise<DeleteInvoiceResponse> {
  const res = await fetch(URL.invoiceById(id), { method: "DELETE" });
  const data: { deleted?: boolean; id?: string; error?: string } = await res
    .json()
    .catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      typeof data.error === "string" ? data.error : "Failed to delete invoice",
    );
  }

  if (data.deleted !== true || data.id !== id) {
    throw new Error("Unexpected response from server");
  }

  return { deleted: true, id: data.id };
}
