import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Invoice } from "@/models/Invoice";
import {
  ensureInitialInvoices,
  generateInvoiceNumber,
  serializeInvoice,
} from "@/lib/invoice-utils";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const docs = await ensureInitialInvoices(session.userId);

    return NextResponse.json({
      invoices: docs.map((d) => serializeInvoice(d)),
    });
  } catch (error) {
    console.error("GET /api/invoices error:", error);
    return NextResponse.json(
      { error: "Failed to load invoices." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const planName =
      typeof body.planName === "string" && body.planName.trim()
        ? body.planName.trim().slice(0, 80)
        : "Access Guards Pro — Monthly";
    const billingPeriod =
      typeof body.billingPeriod === "string" && body.billingPeriod.trim()
        ? body.billingPeriod.trim().slice(0, 80)
        : new Date().toLocaleString("en-US", {
            month: "short",
            year: "numeric",
          });
    const description =
      typeof body.description === "string" && body.description.trim()
        ? body.description.trim().slice(0, 140)
        : "Domain Security & Geo-IP Login Defense Subscription";
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount < 0 || amount > 100000) {
      return NextResponse.json(
        { error: "Please enter a valid invoice amount." },
        { status: 400 }
      );
    }

    const status =
      body.status === "paid" || body.status === "overdue"
        ? body.status
        : "pending";
    const paymentMethod =
      typeof body.paymentMethod === "string" && body.paymentMethod.trim()
        ? body.paymentMethod.trim().slice(0, 60)
        : "Visa •••• 4242";
    const notes =
      typeof body.notes === "string"
        ? body.notes.trim().slice(0, 240)
        : "Generated from Access Guards Billing Center.";

    await connectToDatabase();

    const now = new Date();
    const due = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const created = await Invoice.create({
      userId: session.userId,
      invoiceNumber: generateInvoiceNumber(),
      planName,
      billingPeriod,
      issueDate: now,
      dueDate: due,
      status,
      currency: "USD",
      items: [
        {
          description,
          quantity: 1,
          unitPrice: amount,
          amount,
        },
      ],
      subtotal: amount,
      tax: 0,
      total: amount,
      paymentMethod,
      notes,
    });

    return NextResponse.json(
      { invoice: serializeInvoice(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/invoices error:", error);
    return NextResponse.json(
      { error: "Failed to create invoice." },
      { status: 500 }
    );
  }
}
