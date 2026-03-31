export type StateCode = string; // e.g., "27" for Maharashtra

export type Company = {
  id: string;
  name?: string;
  address?: string;
  state?: string;
  stateCode?: StateCode;
  gstin?: string;
  pan?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  bank?: {
    accountName?: string;
    accountNumber?: string;
    ifsc?: string;
    upi?: string;
    bankName?: string;
    branch?: string;
  };
  numbering?: {
    prefix?: string; // e.g., INV
    padding?: number; // e.g., 4
  };
  active?: boolean;
};

export type Client = {
  id?: string;
  name?: string;
  address?: string;
  state?: string;
  stateCode?: StateCode;
  gstin?: string;
  email?: string;
};

export type InvoiceLine = {
  id: string;
  description?: string;
  sac?: string;
  qty?: number; // hours or units
  unit?: string; // hrs, nos, etc.
  rate?: number;
  discount?: number; // absolute amount per line
  cgstRate?: number; // percent
  sgstRate?: number; // percent
  igstRate?: number; // percent
};

export type Invoice = {
  id: string;
  number?: string;
  date?: string; // ISO
  dueDate?: string; // ISO
  companyId?: string;
  client?: Client;
  placeOfSupplyCode?: StateCode; // for GST determination
  reverseCharge?: boolean;
  notes?: string;
  lines: InvoiceLine[];
  totals?: Totals;
};

export type Totals = {
  subtotal: number;
  tax: {
    cgst: number;
    sgst: number;
    igst: number;
  };
  roundOff: number;
  grandTotal: number;
};
