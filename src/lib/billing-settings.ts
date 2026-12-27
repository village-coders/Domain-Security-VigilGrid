import { connectToDatabase } from "@/lib/mongodb";
import { BillingSettings } from "@/models/BillingSettings";
import {
  buildBillingPlans,
  DEFAULT_MONTHLY_PRICE,
  DEFAULT_YEARLY_PRICE,
} from "@/lib/billing-plans";

export async function getLiveBillingSettings() {
  await connectToDatabase();
  const doc = await BillingSettings.findOne({ key: "default" }).lean();
  const monthlyPrice = doc?.monthlyPrice ?? DEFAULT_MONTHLY_PRICE;
  const yearlyPrice = doc?.yearlyPrice ?? DEFAULT_YEARLY_PRICE;

  return {
    monthlyPrice,
    yearlyPrice,
    currency: doc?.currency ?? "USD",
    updatedBy: doc?.updatedBy ?? "",
    updatedAt: doc?.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
    plans: buildBillingPlans(monthlyPrice, yearlyPrice),
  };
}
