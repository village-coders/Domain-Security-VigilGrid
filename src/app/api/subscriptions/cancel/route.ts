import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Subscription } from "@/models/Subscription";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const autoRenew = Boolean(body.autoRenew);

    await connectToDatabase();

    const updated = await Subscription.findOneAndUpdate(
      { userId: session.userId },
      { $set: { autoRenew } },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { error: "No subscription found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      subscription: {
        id: updated._id.toString(),
        planName: updated.planName,
        billingCycle: updated.billingCycle,
        amount: updated.amount,
        currency: updated.currency,
        status: updated.status,
        autoRenew: updated.autoRenew,
        currentPeriodStart: updated.currentPeriodStart.toISOString(),
        currentPeriodEnd: updated.currentPeriodEnd.toISOString(),
        nextBillingDate: updated.nextBillingDate.toISOString(),
        isActive:
          updated.status === "active" &&
          updated.currentPeriodEnd.getTime() > Date.now(),
      },
    });
  } catch (error) {
    console.error("POST /api/subscriptions/cancel error:", error);
    return NextResponse.json(
      { error: "Failed to update auto-renewal setting." },
      { status: 500 }
    );
  }
}
