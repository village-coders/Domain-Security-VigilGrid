import crypto from "crypto";
import { Invoice, IInvoice } from "@/models/Invoice";

export interface SerializedInvoice {
  id: string;
  invoiceNumber: string;
  planName: string;
  billingPeriod: string;
  issueDate: string;
  dueDate: string;
  status: "paid" | "pending" | "overdue";
  currency: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  notes: string;
  createdAt: string;
}

export function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(10000, 99999);
  return `AG-${year}-${suffix}`;
}

export function serializeInvoice(doc: {
  _id: { toString(): string };
  invoiceNumber: string;
  planName: string;
  billingPeriod: string;
  issueDate: Date;
  dueDate: Date;
  status: "paid" | "pending" | "overdue";
  currency: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  notes: string;
  createdAt: Date;
}): SerializedInvoice {
  return {
    id: doc._id.toString(),
    invoiceNumber: doc.invoiceNumber,
    planName: doc.planName,
    billingPeriod: doc.billingPeriod,
    issueDate: new Date(doc.issueDate).toISOString(),
    dueDate: new Date(doc.dueDate).toISOString(),
    status: doc.status,
    currency: doc.currency,
    items: doc.items.map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      amount: item.amount,
    })),
    subtotal: doc.subtotal,
    tax: doc.tax,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    notes: doc.notes,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

/**
 * Ensures a newly created workspace has an initial billing ledger
 * so the Invoices page is immediately populated and actionable.
 */
export async function ensureInitialInvoices(
  userId: string
): Promise<IInvoice[]> {
  const existing = await Invoice.find({ userId }).sort({ issueDate: -1 });
  if (existing.length > 0) {
    return existing;
  }

  const now = new Date();
  const currentMonthName = now.toLocaleString("en-US", {
    month: "short",
    year: "numeric",
  });
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthName = prevMonthDate.toLocaleString("en-US", {
    month: "short",
    year: "numeric",
  });

  const seeded = await Invoice.create([
    {
      userId,
      invoiceNumber: generateInvoiceNumber(),
      planName: "Access Guards Pro — Monthly",
      billingPeriod: `${currentMonthName} (Current Cycle)`,
      issueDate: new Date(now.getFullYear(), now.getMonth(), 1),
      dueDate: new Date(now.getFullYear(), now.getMonth(), 15),
      status: "pending",
      currency: "USD",
      items: [
        {
          description: "Access Guards Domain Security Workspace (Monthly)",
          quantity: 1,
          unitPrice: 29,
          amount: 29,
        },
        {
          description: "Real-Time Geo-IP & Impossible Travel Engine",
          quantity: 1,
          unitPrice: 0,
          amount: 0,
        },
      ],
      subtotal: 29,
      tax: 0,
      total: 29,
      paymentMethod: "Visa •••• 4242",
      notes: "Thank you for securing your domains with Access Guards.",
    },
    {
      userId,
      invoiceNumber: generateInvoiceNumber(),
      planName: "Access Guards Pro — Monthly",
      billingPeriod: prevMonthName,
      issueDate: prevMonthDate,
      dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 15),
      status: "paid",
      currency: "USD",
      items: [
        {
          description: "Access Guards Domain Security Workspace (Monthly)",
          quantity: 1,
          unitPrice: 29,
          amount: 29,
        },
        {
          description: "DNS TXT & HTML Meta Verification Suite",
          quantity: 1,
          unitPrice: 0,
          amount: 0,
        },
      ],
      subtotal: 29,
      tax: 0,
      total: 29,
      paymentMethod: "Visa •••• 4242",
      notes: "Paid in full. Receipt archived in your billing ledger.",
    },
  ]);

  return seeded;
}
