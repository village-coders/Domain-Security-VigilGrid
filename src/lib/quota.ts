import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { Subscription } from "@/models/Subscription";
import {
  getTierSlotLimit,
  normalizePlanTier,
  type PlanTierKey,
} from "@/lib/billing-plans";
import type { QuotaInfo } from "@/types/dashboard";

export interface ResolvedUserQuota extends QuotaInfo {
  selectedPlanTier: PlanTierKey | null;
  baseSlots: number;
  extraSlots: number;
  hasActiveSubscription: boolean;
}

export async function getUserConsoleQuota(
  userId: string
): Promise<ResolvedUserQuota> {
  await connectToDatabase();

  const [userDoc, usedCount, subDoc] = await Promise.all([
    User.findById(userId).select("selectedPlanTier extraSlots").lean(),
    Domain.countDocuments({ userId }),
    Subscription.findOne({ userId }).lean(),
  ]);

  const hasActiveSubscription = Boolean(
    subDoc &&
      subDoc.status === "active" &&
      new Date(subDoc.currentPeriodEnd).getTime() > Date.now()
  );

  let effectiveTier: PlanTierKey | null = null;
  if (hasActiveSubscription && subDoc?.planTier) {
    effectiveTier = normalizePlanTier(subDoc.planTier);
  } else if (
    userDoc?.selectedPlanTier === "starter" ||
    userDoc?.selectedPlanTier === "pro" ||
    userDoc?.selectedPlanTier === "business" ||
    userDoc?.selectedPlanTier === "enterprise"
  ) {
    effectiveTier = userDoc.selectedPlanTier;
  }

  const baseSlots = getTierSlotLimit(effectiveTier);
  const extraSlots = Math.max(0, Number(userDoc?.extraSlots) || 0);
  const limit = baseSlots + extraSlots;

  return {
    used: usedCount,
    limit,
    remaining: Math.max(0, limit - usedCount),
    baseSlots,
    extraSlots,
    selectedPlanTier: effectiveTier,
    hasActiveSubscription,
  };
}
