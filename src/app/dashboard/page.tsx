import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();

  const [userDoc, domainDocs, eventDocs, totalAnomalies, openHighRiskCount] =
    await Promise.all([
      User.findById(session.userId)
        .select("name email organization lastLoginIp lastLoginAt")
        .lean(),
      Domain.find({ userId: session.userId }).sort({ createdAt: -1 }).lean(),
      LoginEvent.find({ userId: session.userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      LoginEvent.countDocuments({ userId: session.userId, isAnomalous: true }),
      LoginEvent.countDocuments({
        userId: session.userId,
        status: "open",
        severity: { $in: ["high", "critical"] },
      }),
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
    apiKey: d.apiKey || "",
    verificationToken: d.verificationToken,
    verified: Boolean(d.verified),
    verificationMethod: d.verificationMethod ?? null,
    verifiedAt: d.verifiedAt ? d.verifiedAt.toISOString() : null,
    alertCount: d.alertCount,
    lastEventAt: d.lastEventAt ? d.lastEventAt.toISOString() : null,
    createdAt: d.createdAt.toISOString(),
  }));

  const recentEvents = eventDocs.map((e) => ({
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

  return (
    <DashboardClient
      user={user}
      initialDomains={domains}
      recentEvents={recentEvents}
      initialQuota={quota}
      totalAnomalies={totalAnomalies}
      openHighRiskCount={openHighRiskCount}
    />
  );
}
