import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { AnomaliesClient } from "@/components/dashboard/AnomaliesClient";

export const dynamic = "force-dynamic";

export default async function LoginAnomaliesPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();

  const [userDoc, domainDocs, eventDocs] = await Promise.all([
    User.findById(session.userId)
      .select("name email organization lastLoginIp lastLoginAt")
      .lean(),
    Domain.find({ userId: session.userId })
      .select("_id hostname")
      .sort({ createdAt: -1 })
      .lean(),
    LoginEvent.find({ userId: session.userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
  ]);

  if (!userDoc) {
    redirect("/login");
  }

  const consoles = domainDocs.map((d) => ({
    id: d._id.toString(),
    hostname: d.hostname,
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

  return (
    <AnomaliesClient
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
        used: consoles.length,
        limit: MAX_DOMAINS_PER_USER,
        remaining: Math.max(0, MAX_DOMAINS_PER_USER - consoles.length),
      }}
      consoles={consoles}
      initialEvents={events}
    />
  );
}
