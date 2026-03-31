import { Company, Invoice, InvoiceLine, Totals } from "./types";

export function isIntrastate(supplierCode?: string, posCode?: string): boolean | undefined {
  if (!supplierCode || !posCode) return undefined;
  return supplierCode === posCode;
}

export function lineAmount(line: InvoiceLine): number {
  const qty = line.qty ?? 0;
  const rate = line.rate ?? 0;
  const discount = line.discount ?? 0;
  const gross = qty * rate;
  const taxable = Math.max(0, gross - discount);
  return round2(taxable);
}

export function lineTaxes(line: InvoiceLine) {
  // Compute strictly from entered rates so totals reflect immediately,
  // regardless of intrastate detection. UI ensures mutual exclusivity.
  const amount = lineAmount(line);
  const cgst = round2((amount * (line.cgstRate ?? 0)) / 100);
  const sgst = round2((amount * (line.sgstRate ?? 0)) / 100);
  const igst = round2((amount * (line.igstRate ?? 0)) / 100);
  return { amount, cgst, sgst, igst };
}

export function computeTotals(invoice: Invoice, supplier?: Company): Totals {
  // Supplier and POS still used for display, but tax math is from rates entered.
  let subtotal = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  for (const line of invoice.lines) {
    const lt = lineTaxes(line);
    subtotal += lt.amount;
    cgst += lt.cgst;
    sgst += lt.sgst;
    igst += lt.igst;
  }
  subtotal = round2(subtotal);
  cgst = round2(cgst);
  sgst = round2(sgst);
  igst = round2(igst);
  const grand = subtotal + cgst + sgst + igst;
  const rounded = round2(Math.round(grand) - grand);
  const grandTotal = round2(grand + rounded);
  return { subtotal, tax: { cgst, sgst, igst }, roundOff: rounded, grandTotal };
}

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
