import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { ApiKeysClient } from "@/components/dashboard/ApiKeysClient";

export const dynamic = "force-dynamic";

export default async function ApiKeysPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();

  const [userDoc, domainDocs, isAdmin] = await Promise.all([
    User.findById(session.userId)
      .select("name email organization lastLoginIp lastLoginAt")
      .lean(),
    Domain.find({ userId: session.userId }).sort({ createdAt: -1 }).lean(),
    isAdminUser(session.userId, session.email),
  ]);

  if (!userDoc) {
    redirect("/login");
  }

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

  return (
    <ApiKeysClient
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
        used: domains.length,
        limit: MAX_DOMAINS_PER_USER,
        remaining: Math.max(0, MAX_DOMAINS_PER_USER - domains.length),
      }}
      initialDomains={domains}
      isAdmin={isAdmin}
    />
  );
}
