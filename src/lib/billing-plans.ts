export type BillingCycleKey = "monthly" | "yearly";

export interface BillingPlanConfig {
  cycle: BillingCycleKey;
  name: string;
  shortLabel: string;
  amount: number;
  originalAmount?: number;
  monthlyEquivalent?: number;
  currency: "USD";
  intervalMonths: number;
  savingsBadge?: string;
  description: string;
}

export const DEFAULT_MONTHLY_PRICE = 29;
export const DEFAULT_YEARLY_PRICE = 312;

export function buildBillingPlans(
  monthlyPrice = DEFAULT_MONTHLY_PRICE,
  yearlyPrice = DEFAULT_YEARLY_PRICE
): Record<BillingCycleKey, BillingPlanConfig> {
  const cleanMonthly = Math.max(1, Number(monthlyPrice) || DEFAULT_MONTHLY_PRICE);
  const cleanYearly = Math.max(1, Number(yearlyPrice) || DEFAULT_YEARLY_PRICE);
  const annualAtMonthlyRate = Number((cleanMonthly * 12).toFixed(2));
  const savingsAmount = Number(
    Math.max(0, annualAtMonthlyRate - cleanYearly).toFixed(2)
  );
  const savingsPercent =
    annualAtMonthlyRate > 0 && savingsAmount > 0
      ? Math.round((savingsAmount / annualAtMonthlyRate) * 100)
      : 0;
  const monthlyEquivalent = Number((cleanYearly / 12).toFixed(2));

  return {
    monthly: {
      cycle: "monthly",
      name: "AccessGuard Pro — Monthly",
      shortLabel: "Monthly",
      amount: cleanMonthly,
      currency: "USD",
      intervalMonths: 1,
      description:
        "Full domain security workspace with up to 4 secured domains, auto-renewed monthly.",
    },
    yearly: {
      cycle: "yearly",
      name: "AccessGuard Pro — Yearly",
      shortLabel: "Yearly",
      amount: cleanYearly,
      originalAmount: savingsAmount > 0 ? annualAtMonthlyRate : undefined,
      monthlyEquivalent,
      currency: "USD",
      intervalMonths: 12,
      savingsBadge:
        savingsPercent > 0
          ? `SAVE ${savingsPercent}% ($${savingsAmount} OFF)`
          : undefined,
      description:
        savingsPercent > 0
          ? `Full domain security workspace billed annually with a ${savingsPercent}% yearly discount, auto-renewed yearly.`
          : "Full domain security workspace billed annually, auto-renewed yearly.",
    },
  };
}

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
