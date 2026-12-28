import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Subscription } from "@/models/Subscription";
import {
  calculateExtraSlotsCharge,
  EXTRA_SLOT_MONTHLY_PRICE,
  normalizePlanTier,
} from "@/lib/billing-plans";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { getUserConsoleQuota } from "@/lib/quota";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const rawCount = Number(body.count ?? 1);
    const count = Number.isFinite(rawCount)
      ? Math.max(1, Math.min(20, Math.floor(rawCount)))
      : 1;

    await connectToDatabase();

    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (!user.selectedPlanTier) {
      const sub = await Subscription.findOne({ userId: session.userId }).lean();
      if (!sub) {
        return NextResponse.json(
          { error: "Please select a package first before adding extra slots." },
          { status: 400 }
        );
      }
      user.selectedPlanTier = normalizePlanTier(sub.planTier);
    }

    user.extraSlots = (Number(user.extraSlots) || 0) + count;
    await user.save();

    // If user already has an active subscription, include extra slots in next due date renewal amount
    const activeSub = await Subscription.findOne({
      userId: session.userId,
      status: "active",
      currentPeriodEnd: { $gt: new Date() },
    });

    if (activeSub) {
      const { tiers } = await getLiveBillingSettings();
      const tier = normalizePlanTier(activeSub.planTier);
      const basePlan = tiers[tier][activeSub.billingCycle];
      const extraCost = calculateExtraSlotsCharge(
        user.extraSlots,
        activeSub.billingCycle
      );
      activeSub.amount = Number((basePlan.amount + extraCost).toFixed(2));
      await activeSub.save();
    }

    const quota = await getUserConsoleQuota(session.userId);

    return NextResponse.json({
      addedSlots: count,
      pricePerSlotMonthly: EXTRA_SLOT_MONTHLY_PRICE,
      totalExtraSlots: user.extraSlots,
      quota,
      message: `Added ${count} extra Admin Console ${
        count === 1 ? "slot" : "slots"
      } (+$${count * EXTRA_SLOT_MONTHLY_PRICE}/mo, billed on your next renewal date).`,
    });
  } catch (error) {
    console.error("POST /api/account/extra-slots error:", error);
    return NextResponse.json(
      { error: "Unable to add extra slots right now." },
      { status: 500 }
    );
  }
}
