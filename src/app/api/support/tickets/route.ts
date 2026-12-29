import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  SupportTicket,
  TicketCategory,
  TicketPriority,
} from "@/models/SupportTicket";
import { Admin } from "@/models/Admin";
import { generateTicketNumber } from "@/lib/ai-support";
import { sendAdminTicketNotificationEmail } from "@/lib/email";

export const runtime = "nodejs";

const ALLOWED_CATEGORIES: TicketCategory[] = [
  "general",
  "api_integration",
  "billing",
  "security_incident",
  "account_2fa",
];

const ALLOWED_PRIORITIES: TicketPriority[] = [
  "low",
  "medium",
  "high",
  "urgent",
];

function serializeTicket(doc: {
  _id: { toString: () => string };
  ticketNumber: string;
  requesterName: string;
  requesterEmail: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: string;
  source: string;
  messages: Array<{
    sender: string;
    senderName: string;
    body: string;
    createdAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: doc._id.toString(),
    ticketNumber: doc.ticketNumber,
    requesterName: doc.requesterName,
    requesterEmail: doc.requesterEmail,
    subject: doc.subject,
    category: doc.category,
    priority: doc.priority,
    status: doc.status,
    source: doc.source,
    messages: (doc.messages || []).map((m) => ({
      sender: m.sender,
      senderName: m.senderName,
      body: m.body,
      createdAt: new Date(m.createdAt).toISOString(),
    })),
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const docs = await SupportTicket.find({
      $or: [{ userId: session.userId }, { requesterEmail: session.email }],
    })
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({
      tickets: docs.map(serializeTicket),
    });
  } catch (error) {
    console.error("GET /api/support/tickets error:", error);
    return NextResponse.json(
      { error: "Failed to load support tickets." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = await request.json();

    const source = body.source === "ai_handoff" ? "ai_handoff" : "dashboard";
    if (source === "dashboard" && !session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requesterName =
      session?.name ||
      (typeof body.name === "string" ? body.name.trim() : "");
    const requesterEmail =
      session?.email ||
      (typeof body.email === "string" ? body.email.trim().toLowerCase() : "");
    const subject =
      typeof body.subject === "string" ? body.subject.trim().slice(0, 180) : "";
    const message =
      typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";

    const category: TicketCategory = ALLOWED_CATEGORIES.includes(body.category)
      ? body.category
      : "general";
    const priority: TicketPriority = ALLOWED_PRIORITIES.includes(body.priority)
      ? body.priority
      : "medium";

    if (requesterName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requesterEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (subject.length < 3) {
      return NextResponse.json(
        { error: "Please enter a brief subject (at least 3 characters)." },
        { status: 400 }
      );
    }

    if (message.length < 5) {
      return NextResponse.json(
        { error: "Please describe how we can help (at least 5 characters)." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const transcript =
      typeof body.transcript === "string" ? body.transcript.trim() : "";

    const initialMessages = [
      {
        sender: "user" as const,
        senderName: requesterName,
        body: transcript
          ? `${message}\n\n--- AI Chat Transcript ---\n${transcript.slice(0, 2200)}`
          : message,
        createdAt: new Date(),
      },
      {
        sender: "system" as const,
        senderName: "Access Guards Support",
        body:
          source === "ai_handoff"
            ? "Your request has been escalated from Access Guards AI to a human security engineer. We'll respond here shortly."
            : "Support ticket created. A human security engineer will review and respond shortly.",
        createdAt: new Date(),
      },
    ];

    const created = await SupportTicket.create({
      ticketNumber: generateTicketNumber(),
      userId: session?.userId || null,
      requesterName,
      requesterEmail,
      subject,
      category,
      priority,
      status: "open",
      source,
      messages: initialMessages,
    });

    // Email all administrators about the new support ticket
    const admins = await Admin.find({}).select("email").lean();
    const adminEmails = admins.map((a) => a.email);
    const extraAdminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
    if (extraAdminEmail) adminEmails.push(extraAdminEmail);

    await sendAdminTicketNotificationEmail({
      to: adminEmails,
      event: "created",
      ticketNumber: created.ticketNumber,
      subject: created.subject,
      category: created.category,
      priority: created.priority,
      requesterName: created.requesterName,
      requesterEmail: created.requesterEmail,
      message,
    }).catch(() => {});

    return NextResponse.json(
      { ticket: serializeTicket(created.toObject()) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/support/tickets error:", error);
    return NextResponse.json(
      { error: "Unable to create support ticket right now." },
      { status: 500 }
    );
  }
}
