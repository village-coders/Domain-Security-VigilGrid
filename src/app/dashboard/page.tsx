import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { Subscription } from "@/models/Subscription";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { isAdminUser } from "@/lib/admin";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();

  const [userDoc, domainDocs, eventDocs, subscriptionDoc, billing, isAdmin] =
    await Promise.all([
      User.findById(session.userId)
        .select("name email organization lastLoginIp lastLoginAt")
        .lean(),
      Domain.find({ userId: session.userId }).sort({ createdAt: -1 }).lean(),
      LoginEvent.find({ userId: session.userId })
        .sort({ createdAt: -1 })
        .limit(40)
        .lean(),
      Subscription.findOne({ userId: session.userId }).lean(),
      getLiveBillingSettings(),
      isAdminUser(session.userId, session.email),
    ]);

  if (!userDoc) {
    redirect("/login");
  }

  const user = {
    id: userDoc._id.toString(),
    name: userDoc.name,
    email: userDoc.email,
    organization: userDoc.organization || "",
    lastLoginIp: userDoc.lastLoginIp || "",
    lastLoginAt: userDoc.lastLoginAt ? userDoc.lastLoginAt.toISOString() : null,
  };

  const domains = domainDocs.map((d) => ({
    id: d._id.toString(),
    hostname: d.hostname,
    label: d.label,
    environment: d.environment,
    sensitivity: d.sensitivity,
    status: d.status,
    apiKey: d.apiKey,
    verificationToken: d.verificationToken,
    verified: Boolean(d.verified),
    verificationMethod: d.verificationMethod ?? null,
    verifiedAt: d.verifiedAt ? d.verifiedAt.toISOString() : null,
    alertCount: d.alertCount,
    lastEventAt: d.lastEventAt ? d.lastEventAt.toISOString() : null,
    createdAt: d.createdAt.toISOString(),
  }));

  const events = eventDocs.map((e) => ({
    id: e._id.toString(),
    domainId: e.domainId.toString(),
    hostname: e.hostname,
    accountEmail: e.accountEmail,
    ipAddress: e.ipAddress,
    city: e.city,
    country: e.country,
    countryCode: e.countryCode,
    isp: e.isp,
    device: e.device,
    riskScore: e.riskScore,
    severity: e.severity,
    isAnomalous: e.isAnomalous,
    reasons: e.reasons,
    status: e.status,
    createdAt: e.createdAt.toISOString(),
  }));

  const quota = {
    used: domains.length,
    limit: MAX_DOMAINS_PER_USER,
    remaining: Math.max(0, MAX_DOMAINS_PER_USER - domains.length),
  };

  const subscription = subscriptionDoc
    ? {
        id: subscriptionDoc._id.toString(),
        planName: subscriptionDoc.planName,
        billingCycle: subscriptionDoc.billingCycle,
        amount: subscriptionDoc.amount,
        currency: subscriptionDoc.currency,
        status: subscriptionDoc.status,
        autoRenew: subscriptionDoc.autoRenew,
        currentPeriodStart: subscriptionDoc.currentPeriodStart.toISOString(),
        currentPeriodEnd: subscriptionDoc.currentPeriodEnd.toISOString(),
        nextBillingDate: subscriptionDoc.nextBillingDate.toISOString(),
        isActive:
          subscriptionDoc.status === "active" &&
          new Date(subscriptionDoc.currentPeriodEnd).getTime() > Date.now(),
      }
    : null;

  return (
    <DashboardClient
      user={user}
      initialDomains={domains}
      initialEvents={events}
      initialQuota={quota}
      initialSubscription={subscription}
      initialPlans={billing.plans}
      isAdmin={isAdmin}
    />
  );
}
