import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Subscription } from "@/models/Subscription";
import { Invoice } from "@/models/Invoice";
import { generateInvoiceNumber } from "@/lib/invoice-utils";
import {
  calculateExtraSlotsCharge,
  normalizeBillingCycle,
  normalizePlanTier,
} from "@/lib/billing-plans";
import { getLiveBillingSettings } from "@/lib/billing-settings";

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
    const bundle = tiers[tier];
    const plan = bundle[cycle];
    const trialDays = Math.max(0, Math.floor(bundle.freeTrialDays || 0));

    if (trialDays <= 0) {
      return NextResponse.json(
        {
          error: `The ${bundle.name} plan does not currently include a free trial.`,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const [userDoc, existingSub] = await Promise.all([
      User.findById(session.userId)
        .select("extraSlots hasUsedTrial")
        .lean(),
      Subscription.findOne({ userId: session.userId }).lean(),
    ]);

    if (userDoc?.hasUsedTrial || existingSub) {
      return NextResponse.json(
        {
          error:
            "A free trial has already been used on this account. Please activate a paid subscription.",
        },
        { status: 409 }
      );
    }

    const extraSlots = Math.max(0, Number(userDoc?.extraSlots) || 0);
    const extraCost = calculateExtraSlotsCharge(extraSlots, cycle);
    const recurringAmount = Number((plan.amount + extraCost).toFixed(2));

    const now = new Date();
    const trialEnd = new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000);

    await User.findByIdAndUpdate(session.userId, {
      $set: {
        selectedPlanTier: tier,
        hasUsedTrial: true,
      },
    });

    const subscription = await Subscription.create({
      userId: session.userId,
      planTier: tier,
      planName: `${plan.name} (${trialDays}-Day Free Trial)`,
      billingCycle: cycle,
      amount: recurringAmount,
      currency: plan.currency,
      status: "active",
      isTrial: true,
      trialEndsAt: trialEnd,
      autoRenew: true,
      paymentMethodId: null,
      lastOrderId: "FREE_TRIAL",
      currentPeriodStart: now,
      currentPeriodEnd: trialEnd,
      nextBillingDate: trialEnd,
    });

    const periodText = `${now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })} – ${trialEnd.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;

    await Invoice.create({
      userId: session.userId,
      invoiceNumber: generateInvoiceNumber(),
      planName: `${plan.name} (${trialDays}-Day Free Trial)`,
      billingPeriod: periodText,
      issueDate: now,
      dueDate: now,
      status: "paid",
      currency: plan.currency,
      items: [
        {
          description: `${plan.name} — ${trialDays}-Day Free Trial`,
          quantity: 1,
          unitPrice: 0,
          amount: 0,
        },
      ],
      subtotal: 0,
      tax: 0,
      total: 0,
      paymentMethod: "Free Trial ($0.00)",
      notes: `${trialDays}-day free trial activated. Standard billing ($${recurringAmount}/${
        cycle === "yearly" ? "year" : "month"
      }) begins on ${trialEnd.toLocaleDateString("en-US")}.`,
    });

    return NextResponse.json({
      subscription: {
        id: subscription._id.toString(),
        planTier: subscription.planTier || tier,
        planName: subscription.planName,
        billingCycle: subscription.billingCycle,
        amount: subscription.amount,
        currency: subscription.currency,
        status: subscription.status,
        autoRenew: subscription.autoRenew,
        currentPeriodStart: subscription.currentPeriodStart.toISOString(),
        currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
        nextBillingDate: subscription.nextBillingDate.toISOString(),
        isActive: true,
      },
    });
  } catch (error) {
    console.error("POST /api/subscriptions/start-trial error:", error);
    return NextResponse.json(
      { error: "Unable to start free trial." },
      { status: 500 }
    );
  }
}
