import { Invoice } from "./types";
import { load, save } from "./storage";

const KEY = "invoices";

export type InvoiceRecord = Invoice & { createdAt: string };

export function loadAllInvoices(): InvoiceRecord[] {
  return load<InvoiceRecord[]>(KEY, []);
}

export function saveInvoice(inv: InvoiceRecord) {
  const list = loadAllInvoices();
  const idx = list.findIndex((x) => x.id === inv.id);
  if (idx >= 0) list[idx] = inv; else list.push(inv);
  save(KEY, list);
}

export function getInvoiceById(id: string): InvoiceRecord | undefined {
  const list = loadAllInvoices();
  return list.find((x) => x.id === id);
}

export function searchInvoices(q: string): InvoiceRecord[] {
  const list = loadAllInvoices();
  const s = q.trim().toLowerCase();
  if (!s) return list;
  return list.filter((x) => {
    const hay = [
      x.number || "",
      x.client?.name || "",
      x.client?.gstin || "",
      x.notes || "",
      x.date || "",
    ].join(" ").toLowerCase();
    return hay.includes(s);
  });
}
