export type BillingCycleKey = "monthly" | "yearly";
export type PlanTierKey = "starter" | "pro" | "business" | "enterprise";

export const PLAN_TIER_ORDER: PlanTierKey[] = [
  "starter",
  "pro",
  "business",
  "enterprise",
];

export const TIER_SLOT_LIMITS: Record<PlanTierKey, number> = {
  starter: 1,
  pro: 2,
  business: 4,
  enterprise: 6,
};

export const EXTRA_SLOT_MONTHLY_PRICE = 19;

export function getTierSlotLimit(tier: PlanTierKey | null | undefined): number {
  if (!tier) return 0;
  return TIER_SLOT_LIMITS[tier] ?? 1;
}

export function calculateExtraSlotsCharge(
  extraSlots: number,
  cycle: BillingCycleKey
): number {
  const count = Math.max(0, Math.floor(Number(extraSlots) || 0));
  if (count === 0) return 0;
  return cycle === "yearly"
    ? count * EXTRA_SLOT_MONTHLY_PRICE * 12
    : count * EXTRA_SLOT_MONTHLY_PRICE;
}

export interface TierPricePair {
  monthlyPrice: number;
  yearlyPrice: number;
  freeTrialDays?: number;
}

export type TierPricingMap = Record<PlanTierKey, TierPricePair>;

export interface BillingPlanConfig {
  tier: PlanTierKey;
  cycle: BillingCycleKey;
  name: string;
  tierName: string;
  shortLabel: string;
  amount: number;
  originalAmount?: number;
  monthlyEquivalent?: number;
  currency: "USD";
  intervalMonths: number;
  savingsBadge?: string;
  description: string;
}

export interface TierPlanBundle {
  tier: PlanTierKey;
  name: string;
  slotLimit: number;
  freeTrialDays: number;
  tagline: string;
  badge?: string;
  highlighted?: boolean;
  ctaLabel: string;
  features: string[];
  monthly: BillingPlanConfig;
  yearly: BillingPlanConfig;
}

export const DEFAULT_TIER_PRICING: TierPricingMap = {
  starter: {
    monthlyPrice: 49,
    yearlyPrice: 588,
    freeTrialDays: 0,
  },
  pro: {
    monthlyPrice: 84,
    yearlyPrice: 1008,
    freeTrialDays: 0,
  },
  business: {
    monthlyPrice: 129,
    yearlyPrice: 1548,
    freeTrialDays: 0,
  },
  enterprise: {
    monthlyPrice: 160,
    yearlyPrice: 1920,
    freeTrialDays: 0,
  },
};

export const DEFAULT_MONTHLY_PRICE = DEFAULT_TIER_PRICING.pro.monthlyPrice;
export const DEFAULT_YEARLY_PRICE = DEFAULT_TIER_PRICING.pro.yearlyPrice;

const TIER_METADATA: Record<
  PlanTierKey,
  {
    name: string;
    tagline: string;
    badge?: string;
    highlighted?: boolean;
    ctaLabel: string;
    features: string[];
  }
> = {
  starter: {
    name: "Starter",
    tagline:
      "Essential login security and brute-force blocking for a single Admin Console.",
    ctaLabel: "Start with Starter",
    features: [
      "1 Admin Console slot included",
      "Real-time unrecognized IP & country detection",
      "Impossible-travel geo-velocity alerts",
      "Per-console failed login block threshold",
      "30-day login telemetry & anomaly log",
      "Standard email security alerts",
    ],
  },
  pro: {
    name: "Pro",
    tagline:
      "Complete threat intelligence and rapid triage for growing security teams.",
    badge: "MOST POPULAR",
    highlighted: true,
    ctaLabel: "Deploy Pro",
    features: [
      "2 Admin Console slots included",
      "Everything in Starter",
      "Balanced, Strict & Paranoid scoring profiles",
      "Tor exit node, VPN & datacenter ASN detection",
      "One-click session revocation & safe-list triage",
      "1-year encrypted audit ledger & PDF/CSV invoices",
    ],
  },
  business: {
    name: "Business",
    tagline:
      "Multi-console perimeter defense and priority alert routing for scaling orgs.",
    badge: "TEAM SCALE",
    highlighted: false,
    ctaLabel: "Deploy Business",
    features: [
      "4 Admin Console slots included",
      "Everything in Pro",
      "Priority webhook & SIEM alert routing",
      "High-volume ingestion with burst protection",
      "Dedicated onboarding & priority engineer desk",
      "Expandable with extra slots (+$19/mo each)",
    ],
  },
  enterprise: {
    name: "Enterprise",
    tagline:
      "Maximum perimeter visibility and compliance controls for mission-critical consoles.",
    badge: "FULL SCALE",
    highlighted: false,
    ctaLabel: "Launch Enterprise",
    features: [
      "6 Admin Console slots included",
      "Everything in Business",
      "Custom risk-scoring weights & geo-fence policies",
      "Unlimited audit retention & compliance exports",
      "Dedicated security onboarding & uptime SLA",
      "24/7 priority incident response support",
    ],
  },
};

export function normalizePlanTier(value: unknown): PlanTierKey {
  if (
    value === "starter" ||
    value === "pro" ||
    value === "business" ||
    value === "enterprise"
  ) {
    return value;
  }
  return "pro";
}

export function normalizeBillingCycle(value: unknown): BillingCycleKey {
  return value === "yearly" ? "yearly" : "monthly";
}

function buildCyclePair(
  tier: PlanTierKey,
  tierName: string,
  monthlyPrice: number,
  yearlyPrice: number
): Record<BillingCycleKey, BillingPlanConfig> {
  const defaults = DEFAULT_TIER_PRICING[tier];
  const cleanMonthly = Math.max(
    1,
    Number(monthlyPrice) || defaults.monthlyPrice
  );
  const cleanYearly = Math.max(1, Number(yearlyPrice) || defaults.yearlyPrice);
  const monthlyEquivalent = Number((cleanYearly / 12).toFixed(2));

  return {
    monthly: {
      tier,
      cycle: "monthly",
      tierName,
      name: `Access Guards ${tierName} — Monthly`,
      shortLabel: "Monthly",
      amount: cleanMonthly,
      currency: "USD",
      intervalMonths: 1,
      description: `Access Guards ${tierName} domain security workspace, auto-renewed monthly.`,
    },
    yearly: {
      tier,
      cycle: "yearly",
      tierName,
      name: `Access Guards ${tierName} — Yearly`,
      shortLabel: "Yearly",
      amount: cleanYearly,
      monthlyEquivalent,
      currency: "USD",
      intervalMonths: 12,
      description: `Access Guards ${tierName} billed annually, auto-renewed yearly.`,
    },
  };
}

export function buildBillingTiers(
  pricing: Partial<TierPricingMap> = {}
): Record<PlanTierKey, TierPlanBundle> {
  const result = {} as Record<PlanTierKey, TierPlanBundle>;

  for (const tier of PLAN_TIER_ORDER) {
    const meta = TIER_METADATA[tier];
    const p = pricing[tier] || DEFAULT_TIER_PRICING[tier];
    const pair = buildCyclePair(tier, meta.name, p.monthlyPrice, p.yearlyPrice);

    const cleanTrialDays = Math.min(
      365,
      Math.max(0, Math.floor(Number(p.freeTrialDays) || 0))
    );

    result[tier] = {
      tier,
      name: meta.name,
      slotLimit: TIER_SLOT_LIMITS[tier],
      freeTrialDays: cleanTrialDays,
      tagline: meta.tagline,
      badge: meta.badge,
      highlighted: meta.highlighted,
      ctaLabel: meta.ctaLabel,
      features: meta.features,
      monthly: pair.monthly,
      yearly: pair.yearly,
    };
  }

  return result;
}

export function buildBillingPlans(
  monthlyPrice = DEFAULT_MONTHLY_PRICE,
  yearlyPrice = DEFAULT_YEARLY_PRICE
): Record<BillingCycleKey, BillingPlanConfig> {
  return buildCyclePair("pro", "Pro", monthlyPrice, yearlyPrice);
}

export const BILLING_TIERS = buildBillingTiers();
export const BILLING_PLANS = buildBillingPlans();

export function addBillingInterval(from: Date, cycle: BillingCycleKey): Date {
  const next = new Date(from.getTime());
  if (cycle === "yearly") {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next;
}
