import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import {
  calculateExtraSlotsCharge,
  normalizeBillingCycle,
  normalizePlanTier,
} from "@/lib/billing-plans";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { createCardSubscriptionOrder } from "@/lib/paypal";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const tier = normalizePlanTier(body.planTier);
    const cycle = normalizeBillingCycle(body.billingCycle);
    const { tiers } = await getLiveBillingSettings();
    const plan = tiers[tier][cycle];

    await connectToDatabase();
    const user = await User.findById(session.userId)
      .select("paypalCustomerId extraSlots")
      .lean();

    const extraSlots = Math.max(0, Number(user?.extraSlots) || 0);
    const extraCost = calculateExtraSlotsCharge(extraSlots, cycle);
    const totalAmount = Number((plan.amount + extraCost).toFixed(2));

    const order = await createCardSubscriptionOrder({
      amount: totalAmount,
      currency: plan.currency,
      description:
        extraSlots > 0
          ? `${plan.name} + ${extraSlots} Extra Slot${extraSlots === 1 ? "" : "s"}`
          : plan.name,
      customId: `${session.userId}:${tier}:${cycle}`,
      paypalCustomerId: user?.paypalCustomerId || undefined,
    });

    return NextResponse.json({
      id: order.id,
      status: order.status,
      planTier: tier,
      billingCycle: cycle,
      amount: totalAmount,
      extraSlots,
      extraCost,
    });
  } catch (error) {
    console.error("POST /api/subscriptions/create-order error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to initialize checkout order.",
      },
      { status: 500 }
    );
  }
}
