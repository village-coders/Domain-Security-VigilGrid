import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { SettingsClient } from "@/components/dashboard/SettingsClient";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();

  const [userDoc, consoleCount, openAlertsCount] = await Promise.all([
    User.findById(session.userId)
      .select(
        "name email organization emailVerified twoFactorEnabled loginEmailAlerts lastLoginIp lastLoginLocation lastLoginAt"
      )
      .lean(),
    Domain.countDocuments({ userId: session.userId }),
    LoginEvent.countDocuments({
      userId: session.userId,
      status: "open",
      severity: { $in: ["high", "critical"] },
    }),
  ]);

  if (!userDoc) {
    redirect("/login");
  }

  return (
    <SettingsClient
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
      accountSecurity={{
        emailVerified: userDoc.emailVerified !== false,
        twoFactorEnabled: Boolean(userDoc.twoFactorEnabled),
        loginEmailAlerts: userDoc.loginEmailAlerts !== false,
        lastLoginLocation: userDoc.lastLoginLocation || "",
      }}
      quota={{
        used: consoleCount,
        limit: MAX_DOMAINS_PER_USER,
        remaining: Math.max(0, MAX_DOMAINS_PER_USER - consoleCount),
      }}
      openAlertsCount={openAlertsCount}
    />
  );
}
