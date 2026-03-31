import { load, save } from "./storage";

function fyFor(date = new Date()): string {
  const y = date.getFullYear();
  const m = date.getMonth(); // 0=Jan
  const start = m >= 3 ? y : y - 1; // FY starts in April
  const end = start + 1;
  return `${String(start).slice(-2)}-${String(end).slice(-2)}`; // 24-25
}

type SeriesState = { [companyId: string]: { [fy: string]: number } };

export function nextInvoiceNumber(opts: {
  companyId: string;
  prefix?: string; // default INV
  padding?: number; // default 4
  date?: Date;
}): string {
  const { companyId } = opts;
  const prefix = opts.prefix ?? "INV";
  const padding = opts.padding ?? 4;
  const fy = fyFor(opts.date);
  const key = "invoice-series";
  const state = load<SeriesState>(key, {});
  const seq = ((state[companyId]?.[fy] ?? 0) + 1);
  state[companyId] = state[companyId] || {};
  state[companyId][fy] = seq;
  save(key, state);
  const num = String(seq).padStart(padding, "0");
  return `${prefix}/${fy}/${num}`;
}

export function previewInvoiceNumber(opts: {
  companyId: string;
  prefix?: string;
  padding?: number;
  date?: Date;
}): string {
  const { companyId } = opts;
  const prefix = opts.prefix ?? "INV";
  const padding = opts.padding ?? 4;
  const fy = fyFor(opts.date);
  const key = "invoice-series";
  const state = load<SeriesState>(key, {});
  const seq = ((state[companyId]?.[fy] ?? 0) + 1);
  const num = String(seq).padStart(padding, "0");
  return `${prefix}/${fy}/${num}`;
}
