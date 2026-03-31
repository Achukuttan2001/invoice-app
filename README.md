# Invoice Generator (India GST, Tally-style)

This is a Next.js + TypeScript app for generating service invoices in India with GST. It supports:

- Multiple companies (no mandatory fields)
- Financial year-based invoice numbering
- Per-line GST taxes (CGST/SGST or IGST) based on Place of Supply
- Tally-like print layout with A4 print CSS

## Quick start

```bash
npm run dev
```

Open http://localhost:3000.

- Add your companies at /companies
- Create a new invoice at /invoices/new
- Use the Print button for a Tally-like print view

## Notes
- Data is stored locally in your browser (localStorage) for the MVP.
- No field is mandatory; enter what you have.
- Numbering resets per financial year (Apr–Mar). Prefix is configurable per company.

## Roadmap
- PDF export via server rendering
- Clients & Services masters with SAC helpers
- Email/share, Postgres persistenceThis is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
