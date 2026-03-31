"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { InvoiceRecord, loadAllInvoices, searchInvoices } from "@/lib/invoices";

export default function InvoicesListPage() {
  const [q, setQ] = useState("");
  const [all, setAll] = useState<InvoiceRecord[]>([]);

  useEffect(() => { setAll(loadAllInvoices()); }, []);
  const list = useMemo(() => searchInvoices(q), [q]);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="font-[var(--font-display)] text-3xl text-[var(--ink)]">Invoices</h1>
      <div className="mt-3 flex gap-2">
        <input className="border p-2 w-full max-w-md" placeholder="Search by number, client, GSTIN, notes..." value={q} onChange={(e)=>setQ(e.target.value)} />
        <Link href="/invoices/new" className="rounded bg-[var(--clay)] hover:bg-[var(--clay-dark)] text-white px-4 py-2 uppercase tracking-wider text-[0.85rem]">New Invoice</Link>
      </div>

      <table className="mt-4 w-full text-sm border-collapse rounded-lg overflow-hidden shadow-sm">
        <thead className="bg-gray-100 text-[var(--ink)]">
          <tr>
            <th className="border p-2">Invoice No</th>
            <th className="border p-2">Date</th>
            <th className="border p-2">Client</th>
            <th className="border p-2">Total</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white">
          {list.map((inv) => (
            <tr key={inv.id} className="hover:bg-[#fff9f4]">
              <td className="border p-2">{inv.number}</td>
              <td className="border p-2">{(inv.date ?? "").slice(0,10)}</td>
              <td className="border p-2">{inv.client?.name}</td>
              <td className="border p-2 text-right">{inv.totals?.grandTotal?.toFixed(2)}</td>
              <td className="border p-2">
                <Link className="underline text-[var(--clay-dark)]" href={`/invoices/${inv.id}/print`}>Print</Link>
              </td>
            </tr>
          ))}
          {!list.length && (
            <tr>
              <td className="border p-2 text-sm text-gray-600" colSpan={5}>No invoices found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
