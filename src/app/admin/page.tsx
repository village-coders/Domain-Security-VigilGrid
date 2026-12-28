import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { Subscription } from "@/models/Subscription";
import { Invoice } from "@/models/Invoice";
import { AdminNotification } from "@/models/AdminNotification";
import { SupportTicket } from "@/models/SupportTicket";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";

export const dynamic = "force-dynamic";

const ONLINE_WINDOW_MS = 2 * 60 * 1000;

export default async function StandaloneAdminPage() {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    redirect("/admin/login");
  }

  await connectToDatabase();

  const [
    adminDoc,
    billing,
    allUsers,
    allConsoles,
    recentEvents,
    totalAnomalies,
    allSubs,
    paidInvoices,
    notificationDocs,
    unreadNotifications,
    ticketDocs,
  ] = await Promise.all([
    Admin.findById(adminSession.adminId)
      .select("name email role lastLoginIp lastLoginAt")
      .lean(),
    getLiveBillingSettings(),
    User.find({})
      .select(
        "name email organization lastLoginIp lastLoginLocation lastLoginAt lastActiveAt createdAt"
      )
      .sort({ createdAt: -1 })
      .lean(),
    Domain.find({})
      .select("userId hostname label environment sensitivity status apiKey alertCount createdAt")
      .sort({ createdAt: -1 })
      .lean(),
    LoginEvent.find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    LoginEvent.countDocuments({ isAnomalous: true }),
    Subscription.find({})
      .select("userId planTier planName status billingCycle currentPeriodEnd")
      .lean(),
    Invoice.find({ status: "paid" }).select("total").lean(),
    AdminNotification.find({}).sort({ createdAt: -1 }).limit(30).lean(),
    AdminNotification.countDocuments({ read: false }),
    SupportTicket.find({}).sort({ updatedAt: -1 }).limit(50).lean(),
  ]);

  if (!adminDoc) {
    redirect("/admin/login");
  }

  const userMap = new Map<string, { name: string; email: string }>();
  for (const u of allUsers) {
    userMap.set(u._id.toString(), { name: u.name, email: u.email });
  }

  const consoleCountByUser = new Map<string, number>();
  for (const c of allConsoles) {
    const uid = c.userId.toString();
    consoleCountByUser.set(uid, (consoleCountByUser.get(uid) || 0) + 1);
  }

  const subByUser = new Map<
    string,
    { status: string; billingCycle: string | null; planTier: string | null }
  >();
  let activeSubscriptions = 0;
  for (const s of allSubs) {
    const isActive =
      s.status === "active" &&
      new Date(s.currentPeriodEnd).getTime() > Date.now();
    if (isActive) activeSubscriptions += 1;
    subByUser.set(s.userId.toString(), {
      status: isActive ? "active" : s.status,
      billingCycle: s.billingCycle,
      planTier: s.planTier || "pro",
    });
  }

  const totalRevenue = paidInvoices.reduce(
    (sum, inv) => sum + (Number(inv.total) || 0),
    0
  );

  const nowMs = Date.now();
  const initialOnlineIds: string[] = [];

  const usersList = allUsers.map((u) => {
    const uid = u._id.toString();
    const sub = subByUser.get(uid);
    const lastActiveMs = u.lastActiveAt
      ? new Date(u.lastActiveAt).getTime()
      : 0;
    const isOnline =
      lastActiveMs > 0 && nowMs - lastActiveMs <= ONLINE_WINDOW_MS;
    if (isOnline) initialOnlineIds.push(uid);

    return {
      id: uid,
      name: u.name,
      email: u.email,
      organization: u.organization || "",
      consoleCount: consoleCountByUser.get(uid) || 0,
      subscriptionStatus: sub?.status || "none",
      billingCycle: sub?.billingCycle || null,
      planTier: sub?.planTier || null,
      lastLoginIp: u.lastLoginIp || "",
      lastLoginLocation: u.lastLoginLocation || "",
      lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : null,
      lastActiveAt: u.lastActiveAt
        ? new Date(u.lastActiveAt).toISOString()
        : null,
      createdAt: u.createdAt.toISOString(),
    };
  });

  const consolesList = allConsoles.map((c) => {
    const owner = userMap.get(c.userId.toString());
    return {
      id: c._id.toString(),
      hostname: c.hostname,
      label: c.label,
      environment: c.environment,
      sensitivity: c.sensitivity,
      status: c.status,
      hasApiKey: Boolean(c.apiKey),
      alertCount: c.alertCount,
      ownerName: owner?.name || "Unknown",
      ownerEmail: owner?.email || "",
      createdAt: c.createdAt.toISOString(),
    };
  });

  const systemEvents = recentEvents.map((e) => {
    const owner = userMap.get(e.userId.toString());
    return {
      id: e._id.toString(),
      hostname: e.hostname,
      accountEmail: e.accountEmail,
      ownerName: owner?.name || "Unknown",
      ipAddress: e.ipAddress,
      city: e.city,
      country: e.country,
      countryCode: e.countryCode,
      riskScore: e.riskScore,
      severity: e.severity,
      status: e.status,
      createdAt: e.createdAt.toISOString(),
    };
  });

  const initialNotifications = notificationDocs.map((n) => ({
    id: n._id.toString(),
    type: n.type,
    userId: n.userId.toString(),
    userName: n.userName,
    userEmail: n.userEmail,
    ipAddress: n.ipAddress,
    location: n.location || "",
    userAgent: n.userAgent,
    read: n.read,
    createdAt: new Date(n.createdAt).toISOString(),
  }));

  const initialTickets = ticketDocs.map((t) => ({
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
    <AdminPortalClient
      admin={{
        id: adminDoc._id.toString(),
        name: adminDoc.name,
        email: adminDoc.email,
        role: adminDoc.role,
      }}
      initialPricing={{
        tierPricing: billing.tierPricing,
        currency: billing.currency,
        updatedBy: billing.updatedBy,
        updatedAt: billing.updatedAt,
      }}
      stats={{
        totalUsers: allUsers.length,
        activeSubscriptions,
        totalConsoles: allConsoles.length,
        totalAnomalies,
        totalRevenue,
      }}
      usersList={usersList}
      consolesList={consolesList}
      systemEvents={systemEvents}
      initialOnlineUserIds={initialOnlineIds}
      initialNotifications={initialNotifications}
      initialUnreadCount={unreadNotifications}
      initialTickets={initialTickets}
    />
  );
}
