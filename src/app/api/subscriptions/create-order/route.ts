import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { BillingCycleKey } from "@/lib/billing-plans";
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
    const cycle: BillingCycleKey =
      body.billingCycle === "yearly" ? "yearly" : "monthly";
    const { plans } = await getLiveBillingSettings();
    const plan = plans[cycle];

    await connectToDatabase();
    const user = await User.findById(session.userId)
      .select("paypalCustomerId")
      .lean();

    const order = await createCardSubscriptionOrder({
      amount: plan.amount,
      currency: plan.currency,
      description: plan.name,
      customId: `${session.userId}:${cycle}`,
      paypalCustomerId: user?.paypalCustomerId || undefined,
    });

    return NextResponse.json({
      id: order.id,
      status: order.status,
      billingCycle: cycle,
      amount: plan.amount,
    });
  } catch (error) {
    console.error("POST /api/subscriptions/create-order error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to initialize PayPal checkout order.",
      },
      { status: 500 }
    );
  }
}
