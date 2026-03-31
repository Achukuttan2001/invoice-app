import Link from "next/link";

export default function Home() {
  return (
    <main className="p-8 max-w-5xl mx-auto font-sans">
      <h1 className="text-3xl font-semibold">Invoice Generator</h1>
      <p className="mt-2 text-gray-600">India GST • Tally-style • No mandatory fields</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/companies" className="block rounded border p-5 hover:bg-gray-50">
          <h2 className="font-medium">Companies</h2>
          <p className="text-sm text-gray-600">Add multiple companies and numbering prefs.</p>
        </Link>
        <Link href="/invoices/new" className="block rounded border p-5 hover:bg-gray-50">
          <h2 className="font-medium">New Invoice</h2>
          <p className="text-sm text-gray-600">Per-line GST, FY numbering, print layout.</p>
        </Link>
        <Link href="/invoices" className="block rounded border p-5 hover:bg-gray-50">
          <h2 className="font-medium">Find Invoices</h2>
          <p className="text-sm text-gray-600">Search saved invoices and print.</p>
        </Link>
      </div>
    </main>
  );
}
