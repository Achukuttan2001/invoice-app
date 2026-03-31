"use client";

import { useEffect, useMemo, useState } from "react";
import { Company, Invoice, InvoiceLine } from "@/lib/types";
import { load } from "@/lib/storage";
import { computeTotals, isIntrastate, lineAmount } from "@/lib/gst";
import { amountInWords } from "@/lib/amountInWords";
import { nextInvoiceNumber, previewInvoiceNumber } from "@/lib/numbering";
import { v4 as uuid } from "uuid";
import { saveInvoice } from "@/lib/invoices";
import Link from "next/link";

function useActiveCompany(): Company | undefined {
  const [companies, setCompanies] = useState<Company[]>([]);
  useEffect(() => { setCompanies(load<Company[]>("companies", [])); }, []);
  return useMemo(() => companies.find(c => c.active), [companies]);
}

export default function NewInvoicePage() {
  const active = useActiveCompany();
  const [invoice, setInvoice] = useState<Invoice>({ id: uuid(), date: new Date().toISOString(), lines: [{ id: uuid(), qty: 1, rate: 0 }] });

  const intrastate = isIntrastate(active?.stateCode, invoice.placeOfSupplyCode);
  const totals = computeTotals(invoice, active);
  const numberPreview = active ? previewInvoiceNumber({ companyId: active.id, prefix: active.numbering?.prefix, padding: active.numbering?.padding }) : undefined;

  function updateLine(idx: number, patch: Partial<InvoiceLine>) {
    const next = { ...invoice };
    next.lines = [...next.lines];
    next.lines[idx] = { ...next.lines[idx], ...patch };
    setInvoice(next);
  }

  function addLine() {
    setInvoice({ ...invoice, lines: [...invoice.lines, { id: uuid(), qty: 1, rate: 0 }] });
  }

  function removeLine(id: string) {
    setInvoice({ ...invoice, lines: invoice.lines.filter(l => l.id !== id) });
  }

  function print() {
    window.print();
  }

  function onSave() {
    const num = invoice.number || (active ? nextInvoiceNumber({ companyId: active.id, prefix: active.numbering?.prefix, padding: active.numbering?.padding }) : undefined);
    const payload = { ...invoice, number: num, totals, createdAt: new Date().toISOString() } as any;
    saveInvoice(payload);
    setInvoice({ ...invoice, number: num });
    alert("Invoice saved.");
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="font-[var(--font-display)] text-3xl text-[var(--ink)]">New Invoice</h1>
      {!active && <p className="text-sm text-red-600 mt-2">No active company selected. Add one at Companies page.</p>}

      <section className="screen-only mt-4 grid gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-[rgba(196,133,90,0.25)] bg-white p-5 shadow-sm md:col-span-2">
          <h2 className="font-medium mb-3">Bill To</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <input className="border p-2 col-span-2" placeholder="Client Name" value={invoice.client?.name ?? ""} onChange={e=>setInvoice({ ...invoice, client: { ...invoice.client, name: e.target.value } })} />
            <input className="border p-2 col-span-2" placeholder="Address" value={invoice.client?.address ?? ""} onChange={e=>setInvoice({ ...invoice, client: { ...invoice.client, address: e.target.value } })} />
            <input className="border p-2" placeholder="GSTIN" value={invoice.client?.gstin ?? ""} onChange={e=>setInvoice({ ...invoice, client: { ...invoice.client, gstin: e.target.value } })} />
            <input className="border p-2" placeholder="State Code (POS)" value={invoice.placeOfSupplyCode ?? ""} onChange={e=>setInvoice({ ...invoice, placeOfSupplyCode: e.target.value })} />
          </div>
        </div>
        <div className="rounded-lg border border-[rgba(196,133,90,0.25)] bg-white p-5 shadow-sm">
          <h2 className="font-medium mb-3">Invoice Meta</h2>
          <div className="grid gap-2 text-sm">
            <input className="border p-2" placeholder="Invoice Number (auto)" value={invoice.number ?? numberPreview ?? ""} onChange={e=>setInvoice({ ...invoice, number: e.target.value })} />
            <input type="date" className="border p-2" value={(invoice.date?.slice(0,10)) ?? ""} onChange={e=>setInvoice({ ...invoice, date: new Date(e.target.value).toISOString() })} />
            <label className="text-xs text-gray-600">{intrastate === undefined ? "Tax mode: unknown (need POS & company state)" : intrastate ? "Intra-state (CGST+SGST)" : "Inter-state (IGST)"}</label>
            <div className="flex gap-2 mt-2">
              <button className="rounded bg-[var(--clay)] hover:bg-[var(--clay-dark)] text-white px-4 py-2 uppercase tracking-wider text-[0.85rem]" onClick={onSave}>Save Invoice</button>
              <Link className="rounded border px-4 py-2 hover:bg-gray-50" href="/invoices">Find Invoices</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="screen-only mt-6 rounded-lg border border-[rgba(196,133,90,0.25)] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm print:table-fixed">
            <thead className="bg-gray-200 text-black">
              <tr>
                <th className="border p-2 w-12">Sl</th>
                <th className="border p-2">Description of Service</th>
                <th className="border p-2 w-24">SAC</th>
                <th className="border p-2 w-20">Qty</th>
                <th className="border p-2 w-24">Rate</th>
                <th className="border p-2 w-24">Discount</th>
                <th className="border p-2 w-20">CGST %</th>
                <th className="border p-2 w-24">CGST Amt</th>
                <th className="border p-2 w-20">SGST %</th>
                <th className="border p-2 w-24">SGST Amt</th>
                <th className="border p-2 w-20">IGST %</th>
                <th className="border p-2 w-24">IGST Amt</th>
                <th className="border p-2 w-28">Amount</th>
                <th className="border p-2 w-16">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map((l, i) => {
                const taxable = lineAmount(l);
                const cgstAmt = ((l.cgstRate ?? 0) * taxable) / 100;
                const sgstAmt = ((l.sgstRate ?? 0) * taxable) / 100;
                const igstAmt = ((l.igstRate ?? 0) * taxable) / 100;
                return (
                  <tr key={l.id}>
                    <td className="border p-2 text-center">{i+1}</td>
                    <td className="border p-1"><input className="w-full p-1 outline-none" placeholder="Description" value={l.description ?? ""} onChange={e=>updateLine(i,{ description: e.target.value })} /></td>
                    <td className="border p-1"><input className="w-full p-1 outline-none" placeholder="SAC" value={l.sac ?? ""} onChange={e=>updateLine(i,{ sac: e.target.value })} /></td>
                    <td className="border p-1"><input type="number" className="w-full p-1 outline-none" value={l.qty ?? 0} onChange={e=>updateLine(i,{ qty: Number(e.target.value)||0 })} /></td>
                    <td className="border p-1"><input type="number" className="w-full p-1 outline-none" value={l.rate ?? 0} onChange={e=>updateLine(i,{ rate: Number(e.target.value)||0 })} /></td>
                    <td className="border p-1"><input type="number" className="w-full p-1 outline-none" value={l.discount ?? 0} onChange={e=>updateLine(i,{ discount: Number(e.target.value)||0 })} /></td>
                    <td className="border p-1"><input type="number" className="w-full p-1 outline-none" value={l.cgstRate ?? 0} onChange={e=>updateLine(i,{ cgstRate: Number(e.target.value)||0, igstRate: 0 })} /></td>
                    <td className="border p-2 text-right">{cgstAmt.toFixed(2)}</td>
                    <td className="border p-1"><input type="number" className="w-full p-1 outline-none" value={l.sgstRate ?? 0} onChange={e=>updateLine(i,{ sgstRate: Number(e.target.value)||0, igstRate: 0 })} /></td>
                    <td className="border p-2 text-right">{sgstAmt.toFixed(2)}</td>
                    <td className="border p-1"><input type="number" className="w-full p-1 outline-none" value={l.igstRate ?? 0} onChange={e=>updateLine(i,{ igstRate: Number(e.target.value)||0, cgstRate: 0, sgstRate: 0 })} /></td>
                    <td className="border p-2 text-right">{igstAmt.toFixed(2)}</td>
                    <td className="border p-2 text-right">{taxable.toFixed(2)}</td>
                    <td className="border p-1 text-center"><button className="text-red-600" onClick={()=>removeLine(l.id)}>Del</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-2">
          <button className="mt-2 rounded border px-3 py-1" onClick={addLine}>Add Line</button>
        </div>
      </section>

      <section className="screen-only mt-4 grid gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-[rgba(196,133,90,0.25)] bg-white p-5 shadow-sm md:col-span-2">
          <h2 className="font-medium">Notes</h2>
          <textarea className="mt-2 w-full border p-2 text-sm" rows={3} placeholder="Terms, declaration, etc." value={invoice.notes ?? ""} onChange={e=>setInvoice({ ...invoice, notes: e.target.value })} />
        </div>
        <div className="rounded-lg border border-[rgba(196,133,90,0.25)] bg-white p-5 shadow-sm">
          <h2 className="font-medium mb-2">Totals</h2>
          <div className="text-sm space-y-1">
            <div className="flex justify-between"><span>Subtotal</span><span>{totals.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>CGST</span><span>{totals.tax.cgst.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>SGST</span><span>{totals.tax.sgst.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>IGST</span><span>{totals.tax.igst.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Round Off</span><span>{totals.roundOff.toFixed(2)}</span></div>
            <div className="flex justify-between font-semibold"><span>Grand Total</span><span>{totals.grandTotal.toFixed(2)}</span></div>
            <div className="text-xs text-gray-600 mt-2">In words: {amountInWords(totals.grandTotal)}</div>
          </div>
          <button className="mt-3 w-full rounded bg-[var(--clay)] hover:bg-[var(--clay-dark)] text-white px-4 py-2 uppercase tracking-wider text-[0.85rem]" onClick={print}>Print</button>
        </div>
      </section>

      {/* Tally-like print preview */}
      <section className="mt-10">
        <h2 className="font-semibold mb-2">Print Preview</h2>
        <div className="invoice-box border bg-white print-area shadow-sm" id="print-area">
          <table className="w-full border-collapse text-[12px]">
            <tbody>
              <tr>
                <td colSpan={4} className="text-center font-bold border p-2">TAX INVOICE</td>
              </tr>
              {/* Tally-like meta grid: From | Meta */}
              <tr>
                <td className="border p-2 w-1/2 align-top" colSpan={2}>
                  <div className="font-semibold">{active?.name || "Your Company Name"}</div>
                  <div>{active?.address || "Address"}</div>
                  <div>GSTIN: {active?.gstin || ""}</div>
                  <div>State: {active?.state || ""} ({active?.stateCode || ""})</div>
                </td>
                <td className="border p-0 align-top" colSpan={2}>
                  <table className="w-full border-collapse text-[12px]">
                    <tbody>
                      <tr>
                        <td className="border p-1 w-1/2 font-semibold">Invoice No.</td>
                        <td className="border p-1">{invoice.number ?? numberPreview ?? ""}</td>
                      </tr>
                      <tr>
                        <td className="border p-1 font-semibold">Dated</td>
                        <td className="border p-1">{(invoice.date ?? new Date().toISOString()).slice(0,10)}</td>
                      </tr>
                      <tr>
                        <td className="border p-1 font-semibold">Place of Supply</td>
                        <td className="border p-1">{invoice.placeOfSupplyCode || ""}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr>
                <td colSpan={4} className="border p-2"><span className="font-semibold">Bill To:</span> {invoice.client?.name || ""} {invoice.client?.address ? (", " + invoice.client.address) : ""} {invoice.client?.gstin ? (", GSTIN: " + invoice.client.gstin) : ""}</td>
              </tr>
              <tr className="bg-gray-200 text-black">
                <th className="border p-2 text-left">Description</th>
                <th className="border p-2 text-left">HSN/SAC</th>
                <th className="border p-2 text-right">Qty</th>
                <th className="border p-2 text-right">Amount</th>
              </tr>
              {invoice.lines.map((l) => (
                <tr key={l.id}>
                  <td className="border p-2">{l.description || ""}</td>
                  <td className="border p-2">{l.sac || ""}</td>
                  <td className="border p-2 text-right">{(l.qty ?? 0).toString()}</td>
                  <td className="border p-2 text-right">{lineAmount(l).toFixed(2)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan={3} className="border p-2 text-right">Subtotal</td>
                <td className="border p-2 text-right">{totals.subtotal.toFixed(2)}</td>
              </tr>
              {totals.tax.cgst > 0 && (
                <tr>
                  <td colSpan={3} className="border p-2 text-right">CGST</td>
                  <td className="border p-2 text-right">{totals.tax.cgst.toFixed(2)}</td>
                </tr>
              )}
              {totals.tax.sgst > 0 && (
                <tr>
                  <td colSpan={3} className="border p-2 text-right">SGST</td>
                  <td className="border p-2 text-right">{totals.tax.sgst.toFixed(2)}</td>
                </tr>
              )}
              {totals.tax.igst > 0 && (
                <tr>
                  <td colSpan={3} className="border p-2 text-right">IGST</td>
                  <td className="border p-2 text-right">{totals.tax.igst.toFixed(2)}</td>
                </tr>
              )}
              <tr>
                <td colSpan={3} className="border p-2 text-right">Round Off</td>
                <td className="border p-2 text-right">{totals.roundOff.toFixed(2)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="border p-2 text-right font-semibold">Total</td>
                <td className="border p-2 text-right font-semibold">{totals.grandTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Print styles: only print-area is printed */}
      <style jsx global>{`
        @media print {
          @page { size: A4; margin: 12mm 10mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          /* Hide everything except the print area */
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; left: 0; top: 0; width: 100%; }
          /* Extra: ensure UI sections never appear */
          .screen-only { display: none !important; }
          table { border-collapse: collapse; }
          th, td { border: 1px solid #000; }
        }
        .invoice-box { max-width: 800px; margin: 0 auto; padding: 16px; }
        .invoice-box table th { background: #f9f9f9; }
      `}</style>
    </main>
  );
}
