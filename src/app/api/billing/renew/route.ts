import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Subscription } from "@/models/Subscription";
import { User } from "@/models/User";
import { PaymentMethod } from "@/models/PaymentMethod";
import { Invoice } from "@/models/Invoice";
import { generateInvoiceNumber } from "@/lib/invoice-utils";
import {
  addBillingInterval,
  calculateExtraSlotsCharge,
  EXTRA_SLOT_MONTHLY_PRICE,
  normalizePlanTier,
} from "@/lib/billing-plans";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { chargeVaultedCard } from "@/lib/paypal";

export const runtime = "nodejs";
export const maxDuration = 60;

async function runRenewals(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const { tiers } = await getLiveBillingSettings();

  const now = new Date();
  const dueSubscriptions = await Subscription.find({
    status: "active",
    autoRenew: true,
    nextBillingDate: { $lte: now },
  });

  const results: Array<{
    userId: string;
    status: "renewed" | "failed";
    reason?: string;
  }> = [];

  for (const sub of dueSubscriptions) {
    try {
      const card =
        (sub.paymentMethodId
          ? await PaymentMethod.findOne({
              _id: sub.paymentMethodId,
              userId: sub.userId,
            })
          : null) ||
        (await PaymentMethod.findOne({
          userId: sub.userId,
          isDefault: true,
        }));

      if (!card) {
        sub.status = "past_due";
        await sub.save();
        results.push({
          userId: sub.userId.toString(),
          status: "failed",
          reason: "No saved payment method on file",
        });
        continue;
      }

      const tier = normalizePlanTier(sub.planTier);
      const plan = tiers[tier][sub.billingCycle];
      const userDoc = await User.findById(sub.userId)
        .select("extraSlots")
        .lean();
      const extraSlots = Math.max(0, Number(userDoc?.extraSlots) || 0);
      const extraCost = calculateExtraSlotsCharge(extraSlots, sub.billingCycle);
      const totalRenewalAmount = Number((plan.amount + extraCost).toFixed(2));

      const charge = await chargeVaultedCard({
        vaultTokenId: card.vaultTokenId,
        amount: totalRenewalAmount,
        currency: plan.currency,
        description:
          extraSlots > 0
            ? `${plan.name} + ${extraSlots} Extra Slot${extraSlots === 1 ? "" : "s"} (Automatic Renewal)`
            : `${plan.name} (Automatic Renewal)`,
        customId: `${sub.userId.toString()}:${tier}:${sub.billingCycle}:renewal`,
        isRecurring: true,
      });

      if (charge.status !== "COMPLETED") {
        sub.status = "past_due";
        await sub.save();
        results.push({
          userId: sub.userId.toString(),
          status: "failed",
          reason: `PayPal status ${charge.status}`,
        });
        continue;
      }

      const nextEnd = addBillingInterval(now, sub.billingCycle);
      sub.amount = totalRenewalAmount;
      sub.currentPeriodStart = now;
      sub.currentPeriodEnd = nextEnd;
      sub.nextBillingDate = nextEnd;
      sub.lastOrderId = charge.orderId;
      sub.status = "active";
      await sub.save();

      const renewalItems = [
        {
          description: `${plan.name} (Automatic Recurring Renewal)`,
          quantity: 1,
          unitPrice: plan.amount,
          amount: plan.amount,
        },
      ];

      if (extraSlots > 0 && extraCost > 0) {
        const unitSlotPrice =
          sub.billingCycle === "yearly"
            ? EXTRA_SLOT_MONTHLY_PRICE * 12
            : EXTRA_SLOT_MONTHLY_PRICE;
        renewalItems.push({
          description: `Extra Admin Console Slots (${sub.billingCycle === "yearly" ? "Yearly" : "Monthly"})`,
          quantity: extraSlots,
          unitPrice: unitSlotPrice,
          amount: extraCost,
        });
      }

      await Invoice.create({
        userId: sub.userId,
        invoiceNumber: generateInvoiceNumber(),
        planName: plan.name,
        billingPeriod: `${now.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })} – ${nextEnd.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}`,
        issueDate: now,
        dueDate: now,
        status: "paid",
        currency: plan.currency,
        items: renewalItems,
        subtotal: totalRenewalAmount,
        tax: 0,
        total: totalRenewalAmount,
        paymentMethod: `${card.brand} •••• ${card.last4}`,
        notes: `Automatically renewed via saved card (Ref ${charge.orderId}).`,
      });

      results.push({ userId: sub.userId.toString(), status: "renewed" });
    } catch (err) {
      sub.status = "past_due";
      await sub.save();
      results.push({
        userId: sub.userId.toString(),
        status: "failed",
        reason: err instanceof Error ? err.message : "Charge failed",
      });
    }
  }

  return NextResponse.json({
    processed: dueSubscriptions.length,
    results,
  });
}

export async function GET(request: NextRequest) {
  return runRenewals(request);
}

export async function POST(request: NextRequest) {
  return runRenewals(request);
}
