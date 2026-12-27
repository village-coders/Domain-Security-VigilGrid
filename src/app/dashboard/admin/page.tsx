import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { Subscription } from "@/models/Subscription";
import { Invoice } from "@/models/Invoice";
import { AdminNotification } from "@/models/AdminNotification";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { AdminClient } from "@/components/dashboard/AdminClient";

export const dynamic = "force-dynamic";

const ONLINE_WINDOW_MS = 2 * 60 * 1000;

export default async function AdminPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const admin = await isAdminUser(session.userId, session.email);
  if (!admin) {
    redirect("/dashboard");
  }

  await connectToDatabase();

  const [
    userDoc,
    myDomainCount,
    billing,
    allUsers,
    allDomains,
    allSubs,
    paidInvoices,
    notificationDocs,
    unreadNotifications,
  ] = await Promise.all([
    User.findById(session.userId)
      .select("name email organization lastLoginIp lastLoginAt")
      .lean(),
    Domain.countDocuments({ userId: session.userId }),
    getLiveBillingSettings(),
    User.find({})
      .select(
        "name email organization lastLoginIp lastLoginAt lastActiveAt createdAt"
      )
      .sort({ createdAt: -1 })
      .lean(),
    Domain.find({}).select("userId").lean(),
    Subscription.find({})
      .select("userId status billingCycle currentPeriodEnd")
      .lean(),
    Invoice.find({ status: "paid" }).select("total").lean(),
    AdminNotification.find({}).sort({ createdAt: -1 }).limit(30).lean(),
    AdminNotification.countDocuments({ read: false }),
  ]);

  if (!userDoc) {
    redirect("/login");
  }

  const domainCountByUser = new Map<string, number>();
  for (const d of allDomains) {
    const uid = d.userId.toString();
    domainCountByUser.set(uid, (domainCountByUser.get(uid) || 0) + 1);
  }

  const subByUser = new Map<
    string,
    { status: string; billingCycle: string | null }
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
    const isOnline = lastActiveMs > 0 && nowMs - lastActiveMs <= ONLINE_WINDOW_MS;
    if (isOnline) initialOnlineIds.push(uid);

    return {
      id: uid,
      name: u.name,
      email: u.email,
      organization: u.organization || "",
      domainCount: domainCountByUser.get(uid) || 0,
      subscriptionStatus: sub?.status || "none",
      billingCycle: sub?.billingCycle || null,
      lastLoginIp: u.lastLoginIp || "",
      lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : null,
      lastActiveAt: u.lastActiveAt
        ? new Date(u.lastActiveAt).toISOString()
        : null,
      createdAt: u.createdAt.toISOString(),
    };
  });

  const initialNotifications = notificationDocs.map((n) => ({
    id: n._id.toString(),
    type: n.type,
    userId: n.userId.toString(),
    userName: n.userName,
    userEmail: n.userEmail,
    ipAddress: n.ipAddress,
    userAgent: n.userAgent,
    read: n.read,
    createdAt: new Date(n.createdAt).toISOString(),
  }));

  return (
    <AdminClient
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
        used: myDomainCount,
        limit: MAX_DOMAINS_PER_USER,
        remaining: Math.max(0, MAX_DOMAINS_PER_USER - myDomainCount),
      }}
      initialPricing={{
        monthlyPrice: billing.monthlyPrice,
        yearlyPrice: billing.yearlyPrice,
        currency: billing.currency,
        updatedBy: billing.updatedBy,
        updatedAt: billing.updatedAt,
      }}
      stats={{
        totalUsers: allUsers.length,
        activeSubscriptions,
        totalDomains: allDomains.length,
        totalRevenue,
      }}
      usersList={usersList}
      initialOnlineUserIds={initialOnlineIds}
      initialNotifications={initialNotifications}
      initialUnreadCount={unreadNotifications}
    />
  );
}
