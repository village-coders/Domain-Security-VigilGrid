import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { PaymentMethod } from "@/models/PaymentMethod";
import { Subscription } from "@/models/Subscription";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import {
  normalizeBillingCycle,
  normalizePlanTier,
} from "@/lib/billing-plans";
import { isAdminUser } from "@/lib/admin";
import { PaymentMethodsClient } from "@/components/dashboard/PaymentMethodsClient";

export const dynamic = "force-dynamic";

export default async function PaymentMethodsPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; cycle?: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const resolvedParams = await searchParams;
  const initialSelectedTier = normalizePlanTier(resolvedParams?.plan);
  const initialSelectedCycle = normalizeBillingCycle(resolvedParams?.cycle);

  await connectToDatabase();

  const [userDoc, domainCount, methodDocs, subscriptionDoc, billing, isAdmin] =
    await Promise.all([
      User.findById(session.userId)
        .select("name email organization lastLoginIp lastLoginAt")
        .lean(),
      Domain.countDocuments({ userId: session.userId }),
      PaymentMethod.find({ userId: session.userId })
        .sort({ isDefault: -1, createdAt: -1 })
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

  const quota = {
    used: domainCount,
    limit: MAX_DOMAINS_PER_USER,
    remaining: Math.max(0, MAX_DOMAINS_PER_USER - domainCount),
  };

  const paymentMethods = methodDocs.map((m) => ({
    id: m._id.toString(),
    brand: m.brand,
    last4: m.last4,
    expiry: m.expiry,
    cardholderName: m.cardholderName,
    isDefault: m.isDefault,
    createdAt: m.createdAt.toISOString(),
  }));

  const subscription = subscriptionDoc
    ? {
        id: subscriptionDoc._id.toString(),
        planTier: normalizePlanTier(subscriptionDoc.planTier),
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
    <PaymentMethodsClient
      user={user}
      quota={quota}
      initialPaymentMethods={paymentMethods}
      initialSubscription={subscription}
      initialTiers={billing.tiers}
      initialSelectedTier={initialSelectedTier}
      initialSelectedCycle={initialSelectedCycle}
      isAdmin={isAdmin}
    />
  );
}
