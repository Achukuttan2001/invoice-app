"use client";

import { useEffect, useMemo, useState } from "react";
import { Company } from "@/lib/types";
import { load, save } from "@/lib/storage";
import { v4 as uuid } from "uuid";

const KEY = "companies";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [draft, setDraft] = useState<Company>({ id: "" });

  useEffect(() => {
    setCompanies(load<Company[]>(KEY, []));
  }, []);

  function persist(next: Company[]) {
    setCompanies(next);
    save(KEY, next);
  }

  function addCompany() {
    const id = uuid();
    const c: Company = { ...draft, id, numbering: draft.numbering ?? { prefix: "INV", padding: 4 } };
    const list = [...companies, c];
    persist(list);
    setDraft({ id: "" });
  }

  function removeCompany(id: string) {
    persist(companies.filter(c => c.id !== id));
  }

  function setActive(id: string) {
    persist(companies.map(c => ({ ...c, active: c.id === id })));
  }

  const activeId = useMemo(() => companies.find(c => c.active)?.id, [companies]);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="font-[var(--font-display)] text-3xl text-[var(--ink)]">Companies</h1>
      <p className="text-sm text-[var(--stone)]">No mandatory fields. Choose one active company for invoicing.</p>

      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-[rgba(196,133,90,0.25)] bg-white p-5 shadow-sm">
          <h2 className="font-medium mb-3">Add Company</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <input className="border p-2 col-span-2" placeholder="Legal Name" value={draft.name ?? ""} onChange={e=>setDraft({ ...draft, name: e.target.value })} />
            <input className="border p-2 col-span-2" placeholder="Address" value={draft.address ?? ""} onChange={e=>setDraft({ ...draft, address: e.target.value })} />
            <input className="border p-2" placeholder="State" value={draft.state ?? ""} onChange={e=>setDraft({ ...draft, state: e.target.value })} />
            <input className="border p-2" placeholder="State Code (e.g., 27)" value={draft.stateCode ?? ""} onChange={e=>setDraft({ ...draft, stateCode: e.target.value })} />
            <input className="border p-2" placeholder="GSTIN" value={draft.gstin ?? ""} onChange={e=>setDraft({ ...draft, gstin: e.target.value })} />
            <input className="border p-2" placeholder="PAN" value={draft.pan ?? ""} onChange={e=>setDraft({ ...draft, pan: e.target.value })} />
            <input className="border p-2" placeholder="Phone" value={draft.phone ?? ""} onChange={e=>setDraft({ ...draft, phone: e.target.value })} />
            <input className="border p-2" placeholder="Email" value={draft.email ?? ""} onChange={e=>setDraft({ ...draft, email: e.target.value })} />
            <input className="border p-2" placeholder="Numbering Prefix (e.g., INV)" value={draft.numbering?.prefix ?? ""} onChange={e=>setDraft({ ...draft, numbering: { ...draft.numbering, prefix: e.target.value } })} />
            <input className="border p-2" placeholder="Number Padding (e.g., 4)" value={draft.numbering?.padding ?? 4} onChange={e=>setDraft({ ...draft, numbering: { ...draft.numbering, padding: Number(e.target.value)||4 } })} />
          </div>
          <button className="mt-4 rounded bg-[var(--clay)] hover:bg-[var(--clay-dark)] text-white px-4 py-2 uppercase tracking-wider text-[0.85rem]" onClick={addCompany}>Save Company</button>
        </div>

        <div className="rounded-lg border border-[rgba(196,133,90,0.25)] bg-white p-5 shadow-sm">
          <h2 className="font-medium mb-3">Your Companies</h2>
          <ul className="divide-y">
            {companies.map(c => (
              <li key={c.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{c.name || "(Unnamed)"}</div>
                  <div className="text-xs text-gray-600">GSTIN: {c.gstin || "-"} • State Code: {c.stateCode || "-"} • Prefix: {c.numbering?.prefix || "INV"}</div>
                </div>
                <div className="flex gap-2">
                  <button className={`px-3 py-1 rounded border uppercase tracking-wide text-[0.75rem] ${c.active ? 'bg-green-600 text-white' : 'hover:bg-gray-50'}`} onClick={() => setActive(c.id)}>{c.active ? 'Active' : 'Set Active'}</button>
                  <button className="px-3 py-1 rounded border uppercase tracking-wide text-[0.75rem] hover:bg-gray-50" onClick={() => removeCompany(c.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          {!companies.length && <div className="text-sm text-gray-600">No companies yet.</div>}
          {activeId && <div className="mt-3 text-sm">Active Company ID: <code>{activeId}</code></div>}
        </div>
      </section>
    </main>
  );
}
