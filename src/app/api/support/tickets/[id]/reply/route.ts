import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { SupportTicket, TicketStatus } from "@/models/SupportTicket";

export const runtime = "nodejs";

const ALLOWED_STATUSES: TicketStatus[] = [
  "open",
  "in_progress",
  "awaiting_user",
  "resolved",
  "closed",
];

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid ticket ID." }, { status: 400 });
    }

    const [userSession, adminSession] = await Promise.all([
      getSession(),
      getAdminSession(),
    ]);

    if (!userSession && !adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const message =
      typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";
    const nextStatus = ALLOWED_STATUSES.includes(body.status)
      ? (body.status as TicketStatus)
      : undefined;

    if (!message && !nextStatus) {
      return NextResponse.json(
        { error: "Message or status update is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const ticket = await SupportTicket.findById(id);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    const asAdmin = Boolean(adminSession && body.asAdmin === true);
    if (!asAdmin) {
      const ownsTicket =
        userSession &&
        (ticket.userId?.toString() === userSession.userId ||
          ticket.requesterEmail === userSession.email);
      if (!ownsTicket && !adminSession) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    if (message) {
      ticket.messages.push({
        sender: asAdmin ? "admin" : "user",
        senderName: asAdmin
          ? `${adminSession?.name || "Support"} (Human Engineer)`
          : userSession?.name || ticket.requesterName,
        body: message,
        createdAt: new Date(),
      });

      if (!nextStatus) {
        ticket.status = asAdmin ? "awaiting_user" : "open";
      }
    }

    if (nextStatus) {
      ticket.status = nextStatus;
    }

    await ticket.save();

    return NextResponse.json({
      ticket: {
        id: ticket._id.toString(),
        ticketNumber: ticket.ticketNumber,
        requesterName: ticket.requesterName,
        requesterEmail: ticket.requesterEmail,
        subject: ticket.subject,
        category: ticket.category,
        priority: ticket.priority,
        status: ticket.status,
        source: ticket.source,
        messages: ticket.messages.map((m) => ({
          sender: m.sender,
          senderName: m.senderName,
          body: m.body,
          createdAt: new Date(m.createdAt).toISOString(),
        })),
        createdAt: ticket.createdAt.toISOString(),
        updatedAt: ticket.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/support/tickets/[id]/reply error:", error);
    return NextResponse.json(
      { error: "Failed to update support ticket." },
      { status: 500 }
    );
  }
}
