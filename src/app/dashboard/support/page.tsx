import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { SupportTicket } from "@/models/SupportTicket";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { SupportClient } from "@/components/dashboard/SupportClient";

export const dynamic = "force-dynamic";

export default async function SupportTicketsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();

  const [userDoc, consoleCount, openAlertsCount, ticketDocs] = await Promise.all([
    User.findById(session.userId)
      .select("name email organization lastLoginIp lastLoginAt")
      .lean(),
    Domain.countDocuments({ userId: session.userId }),
    LoginEvent.countDocuments({
      userId: session.userId,
      status: "open",
      severity: { $in: ["high", "critical"] },
    }),
    SupportTicket.find({
      $or: [{ userId: session.userId }, { requesterEmail: session.email }],
    })
      .sort({ updatedAt: -1 })
      .lean(),
  ]);

  if (!userDoc) {
    redirect("/login");
  }

  const tickets = ticketDocs.map((t) => ({
    id: t._id.toString(),
    ticketNumber: t.ticketNumber,
    requesterName: t.requesterName,
    requesterEmail: t.requesterEmail,
    subject: t.subject,
    category: t.category,
    priority: t.priority,
    status: t.status,
    source: t.source,
    messages: (t.messages || []).map((m) => ({
      sender: m.sender,
      senderName: m.senderName,
      body: m.body,
      createdAt: new Date(m.createdAt).toISOString(),
    })),
    createdAt: new Date(t.createdAt).toISOString(),
    updatedAt: new Date(t.updatedAt).toISOString(),
  }));

  return (
    <SupportClient
      user={{
        id: userDoc._id.toString(),
        name: userDoc.name,
        email: userDoc.email,
        organization: userDoc.organization || "",
        lastLoginIp: userDoc.lastLoginIp || "",
        lastLoginAt: userDoc.lastLoginAt
          ? userDoc.lastLoginAt.toISOString()
          : null,
      }}
      quota={{
        used: consoleCount,
        limit: MAX_DOMAINS_PER_USER,
        remaining: Math.max(0, MAX_DOMAINS_PER_USER - consoleCount),
      }}
      openAlertsCount={openAlertsCount}
      initialTickets={tickets}
    />
  );
}
