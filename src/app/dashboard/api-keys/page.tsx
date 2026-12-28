import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { PaymentMethod } from "@/models/PaymentMethod";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { getUserConsoleQuota } from "@/lib/quota";
import {
  normalizeBillingCycle,
  normalizePlanTier,
} from "@/lib/billing-plans";
import { ApiKeysClient } from "@/components/dashboard/ApiKeysClient";

export const dynamic = "force-dynamic";

export default async function ApiKeysPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; cycle?: string; checkout?: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const resolvedParams = await searchParams;
  const initialPlanTier = normalizePlanTier(resolvedParams?.plan);
  const initialBillingCycle = normalizeBillingCycle(resolvedParams?.cycle);
  const openCheckoutOnLoad = resolvedParams?.checkout === "1";

  await connectToDatabase();

  const [userDoc, domainDocs, methodDocs, quota, billing, isAdmin] =
    await Promise.all([
      User.findById(session.userId)
        .select("name email organization lastLoginIp lastLoginAt")
        .lean(),
      Domain.find({ userId: session.userId }).sort({ createdAt: -1 }).lean(),
      PaymentMethod.find({ userId: session.userId })
        .sort({ isDefault: -1, createdAt: -1 })
        .lean(),
      getUserConsoleQuota(session.userId),
      getLiveBillingSettings(),
      isAdminUser(session.userId, session.email),
    ]);

  if (!userDoc) {
    redirect("/login");
  }

  const hasActiveSubscription = quota.hasActiveSubscription;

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

  const paymentMethods = methodDocs.map((m) => ({
    id: m._id.toString(),
    brand: m.brand,
    last4: m.last4,
    expiry: m.expiry,
    cardholderName: m.cardholderName,
    isDefault: m.isDefault,
    createdAt: m.createdAt.toISOString(),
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
      quota={quota}
      initialDomains={domains}
      initialTiers={billing.tiers}
      initialPaymentMethods={paymentMethods}
      hasActiveSubscription={hasActiveSubscription}
      initialPlanTier={
        resolvedParams?.plan
          ? initialPlanTier
          : quota.selectedPlanTier || "pro"
      }
      initialBillingCycle={initialBillingCycle}
      openCheckoutOnLoad={openCheckoutOnLoad && !hasActiveSubscription}
      isAdmin={isAdmin}
    />
  );
}
