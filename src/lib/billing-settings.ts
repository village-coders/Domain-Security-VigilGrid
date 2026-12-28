import { connectToDatabase } from "@/lib/mongodb";
import { BillingSettings } from "@/models/BillingSettings";
import {
  buildBillingPlans,
  buildBillingTiers,
  DEFAULT_TIER_PRICING,
  TierPricingMap,
} from "@/lib/billing-plans";

export async function getLiveBillingSettings() {
  await connectToDatabase();
  const doc = await BillingSettings.findOne({ key: "default" }).lean();

  const tierPricing: TierPricingMap = {
    starter: {
      monthlyPrice:
        doc?.tiers?.starter?.monthlyPrice ??
        DEFAULT_TIER_PRICING.starter.monthlyPrice,
      yearlyPrice:
        doc?.tiers?.starter?.yearlyPrice ??
        DEFAULT_TIER_PRICING.starter.yearlyPrice,
    },
    pro: {
      monthlyPrice:
        doc?.tiers?.pro?.monthlyPrice ??
        doc?.monthlyPrice ??
        DEFAULT_TIER_PRICING.pro.monthlyPrice,
      yearlyPrice:
        doc?.tiers?.pro?.yearlyPrice ??
        doc?.yearlyPrice ??
        DEFAULT_TIER_PRICING.pro.yearlyPrice,
    },
    business: {
      monthlyPrice:
        doc?.tiers?.business?.monthlyPrice ??
        DEFAULT_TIER_PRICING.business.monthlyPrice,
      yearlyPrice:
        doc?.tiers?.business?.yearlyPrice ??
        DEFAULT_TIER_PRICING.business.yearlyPrice,
    },
    enterprise: {
      monthlyPrice:
        doc?.tiers?.enterprise?.monthlyPrice ??
        DEFAULT_TIER_PRICING.enterprise.monthlyPrice,
      yearlyPrice:
        doc?.tiers?.enterprise?.yearlyPrice ??
        DEFAULT_TIER_PRICING.enterprise.yearlyPrice,
    },
  };

  const tiers = buildBillingTiers(tierPricing);

  return {
    monthlyPrice: tierPricing.pro.monthlyPrice,
    yearlyPrice: tierPricing.pro.yearlyPrice,
    tierPricing,
    tiers,
    currency: doc?.currency ?? "USD",
    updatedBy: doc?.updatedBy ?? "",
    updatedAt: doc?.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
    plans: buildBillingPlans(
      tierPricing.pro.monthlyPrice,
      tierPricing.pro.yearlyPrice
    ),
  };
}
