"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Company, Invoice } from "@/lib/types";
import { getInvoiceById } from "@/lib/invoices";
import { load } from "@/lib/storage";
import { amountInWords } from "@/lib/amountInWords";

export default function PrintInvoicePage() {
  const params = useParams<{ id: string }>();
  const [inv, setInv] = useState<any>();
  const [company, setCompany] = useState<Company | undefined>();

  useEffect(() => {
    if (!params?.id) return;
    const i = getInvoiceById(params.id as string);
    setInv(i);
    const companies = load<Company[]>("companies", []);
    setCompany(companies.find((c)=>c.active));
  }, [params?.id]);

  // Auto open system print dialog once content is ready
  useEffect(() => {
    if (!inv) return;
    const t = setTimeout(() => {
      try { window.print(); } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [inv]);

  const totals = inv?.totals;

  if (!inv) return <main className="p-8">Invoice not found.</main>;

  return (
    <main className="p-4">
      <div className="screen-only mb-3 flex gap-2">
        <button className="rounded border px-3 py-2" onClick={() => window.print()}>Print</button>
        <button className="rounded border px-3 py-2" onClick={() => history.back()}>Back</button>
      </div>
      <div className="invoice-box" id="print-area">
        <table className="w-full border-collapse text-[12px]">
          <tbody>
            <tr>
              <td colSpan={4} className="text-center font-bold border p-2">TAX INVOICE</td>
            </tr>
            <tr>
              <td className="border p-2 w-1/2 align-top" colSpan={2}>
                <div className="font-semibold">{company?.name || "Your Company Name"}</div>
                <div>{company?.address || "Address"}</div>
                <div>GSTIN: {company?.gstin || ""}</div>
                <div>State: {company?.state || ""} ({company?.stateCode || ""})</div>
              </td>
              <td className="border p-0 align-top" colSpan={2}>
                <table className="w-full border-collapse text-[12px]">
                  <tbody>
                    <tr>
                      <td className="border p-1 w-1/2 font-semibold">Invoice No.</td>
                      <td className="border p-1">{inv.number}</td>
                    </tr>
                    <tr>
                      <td className="border p-1 font-semibold">Dated</td>
                      <td className="border p-1">{(inv.date ?? '').slice(0,10)}</td>
                    </tr>
                    <tr>
                      <td className="border p-1 font-semibold">Place of Supply</td>
                      <td className="border p-1">{inv.placeOfSupplyCode || ""}</td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td colSpan={4} className="border p-2"><span className="font-semibold">Bill To:</span> {inv.client?.name || ""} {inv.client?.address ? (", " + inv.client.address) : ""} {inv.client?.gstin ? (", GSTIN: " + inv.client.gstin) : ""}</td>
            </tr>
            <tr className="bg-gray-200 text-black">
              <th className="border p-2 text-left">Description</th>
              <th className="border p-2 text-left">HSN/SAC</th>
              <th className="border p-2 text-right">Qty</th>
              <th className="border p-2 text-right">Amount</th>
            </tr>
            {inv.lines?.map((l: any) => (
              <tr key={l.id}>
                <td className="border p-2">{l.description || ""}</td>
                <td className="border p-2">{l.sac || ""}</td>
                <td className="border p-2 text-right">{(l.qty ?? 0).toString()}</td>
                <td className="border p-2 text-right">{(l.qty * l.rate - (l.discount||0)).toFixed(2)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3} className="border p-2 text-right">Subtotal</td>
              <td className="border p-2 text-right">{totals?.subtotal?.toFixed(2)}</td>
            </tr>
            {totals?.tax?.cgst > 0 && (
              <tr>
                <td colSpan={3} className="border p-2 text-right">CGST</td>
                <td className="border p-2 text-right">{totals.tax.cgst.toFixed(2)}</td>
              </tr>
            )}
            {totals?.tax?.sgst > 0 && (
              <tr>
                <td colSpan={3} className="border p-2 text-right">SGST</td>
                <td className="border p-2 text-right">{totals.tax.sgst.toFixed(2)}</td>
              </tr>
            )}
            {totals?.tax?.igst > 0 && (
              <tr>
                <td colSpan={3} className="border p-2 text-right">IGST</td>
                <td className="border p-2 text-right">{totals.tax.igst.toFixed(2)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={3} className="border p-2 text-right">Round Off</td>
              <td className="border p-2 text-right">{totals?.roundOff?.toFixed(2)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="border p-2 text-right font-semibold">Total</td>
              <td className="border p-2 text-right font-semibold">{totals?.grandTotal?.toFixed(2)}</td>
            </tr>
            <tr>
              <td colSpan={4} className="border p-2 text-sm">Amount Chargeable (in words): {amountInWords(totals?.grandTotal || 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <style jsx global>{`
        @media print { @page { size: A4; margin: 12mm 10mm; } body * { visibility: hidden; } #print-area, #print-area * { visibility: visible; } #print-area { position: absolute; left: 0; top: 0; width: 100%; } th, td { border: 1px solid #000; } .screen-only { display: none !important; } }
        .invoice-box { max-width: 800px; margin: 0 auto; padding: 16px; }
        .invoice-box table th { background: #f9f9f9; }
      `}</style>
    </main>
  );
}
