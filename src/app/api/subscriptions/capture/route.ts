import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { PaymentMethod } from "@/models/PaymentMethod";
import { Subscription } from "@/models/Subscription";
import { Invoice } from "@/models/Invoice";
import { generateInvoiceNumber } from "@/lib/invoice-utils";
import {
  BillingCycleKey,
  addBillingInterval,
} from "@/lib/billing-plans";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { capturePayPalOrder, chargeVaultedCard } from "@/lib/paypal";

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
    const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
    const paymentMethodId =
      typeof body.paymentMethodId === "string"
        ? body.paymentMethodId.trim()
        : "";

    await connectToDatabase();

    let savedMethodDoc = null;
    let finalOrderId = "";
    let paymentLabel = "Credit / Debit Card";

    if (orderId) {
      // Flow A: Capture newly submitted PayPal Card Fields order (and auto-save vaulted card!)
      const captured = await capturePayPalOrder(orderId);
      if (captured.status !== "COMPLETED") {
        return NextResponse.json(
          { error: `Payment was not completed (status: ${captured.status}).` },
          { status: 402 }
        );
      }

      finalOrderId = captured.orderId;

      if (captured.vaultedCard) {
        if (captured.vaultedCard.paypalCustomerId) {
          await User.findByIdAndUpdate(session.userId, {
            $set: { paypalCustomerId: captured.vaultedCard.paypalCustomerId },
          });
        }

        // Make this newly paid card the default payment method for auto-renewal
        await PaymentMethod.updateMany(
          { userId: session.userId },
          { $set: { isDefault: false } }
        );

        savedMethodDoc = await PaymentMethod.findOneAndUpdate(
          { vaultTokenId: captured.vaultedCard.vaultTokenId },
          {
            $set: {
              userId: session.userId,
              provider: "paypal",
              vaultTokenId: captured.vaultedCard.vaultTokenId,
              paypalCustomerId: captured.vaultedCard.paypalCustomerId,
              brand: captured.vaultedCard.brand,
              last4: captured.vaultedCard.last4,
              expiry: captured.vaultedCard.expiry,
              cardholderName: captured.vaultedCard.cardholderName,
              isDefault: true,
            },
          },
          { upsert: true, new: true }
        );

        paymentLabel = `${savedMethodDoc.brand} •••• ${savedMethodDoc.last4}`;
      }
    } else if (
      paymentMethodId &&
      mongoose.Types.ObjectId.isValid(paymentMethodId)
    ) {
      // Flow B: 1-Click charge using an already-saved PayPal vaulted card
      savedMethodDoc = await PaymentMethod.findOne({
        _id: paymentMethodId,
        userId: session.userId,
      });

      if (!savedMethodDoc) {
        return NextResponse.json(
          { error: "Saved payment method not found." },
          { status: 404 }
        );
      }

      const charged = await chargeVaultedCard({
        vaultTokenId: savedMethodDoc.vaultTokenId,
        amount: plan.amount,
        currency: plan.currency,
        description: plan.name,
        customId: `${session.userId}:${cycle}`,
        isRecurring: false,
      });

      if (charged.status !== "COMPLETED") {
        return NextResponse.json(
          { error: `Card charge was not completed (status: ${charged.status}).` },
          { status: 402 }
        );
      }

      finalOrderId = charged.orderId;
      paymentLabel = `${savedMethodDoc.brand} •••• ${savedMethodDoc.last4}`;
    } else {
      return NextResponse.json(
        { error: "Either orderId or paymentMethodId is required." },
        { status: 400 }
      );
    }

    const now = new Date();
    const periodEnd = addBillingInterval(now, cycle);

    const subscription = await Subscription.findOneAndUpdate(
      { userId: session.userId },
      {
        $set: {
          planName: plan.name,
          billingCycle: cycle,
          amount: plan.amount,
          currency: plan.currency,
          status: "active",
          autoRenew: true,
          paymentMethodId: savedMethodDoc ? savedMethodDoc._id : null,
          lastOrderId: finalOrderId,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          nextBillingDate: periodEnd,
        },
      },
      { upsert: true, new: true }
    );

    // Automatically record a Paid Invoice in MongoDB
    const periodText = `${now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })} – ${periodEnd.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;

    await Invoice.create({
      userId: session.userId,
      invoiceNumber: generateInvoiceNumber(),
      planName: plan.name,
      billingPeriod: periodText,
      issueDate: now,
      dueDate: now,
      status: "paid",
      currency: plan.currency,
      items: [
        {
          description: `${plan.name} (Auto-Renewing Subscription)`,
          quantity: 1,
          unitPrice: plan.amount,
          amount: plan.amount,
        },
      ],
      subtotal: plan.amount,
      tax: 0,
      total: plan.amount,
      paymentMethod: paymentLabel,
      notes: `Paid by card (Ref ${finalOrderId}). Auto-renews on ${periodEnd.toLocaleDateString("en-US")}.`,
    });

    return NextResponse.json({
      subscription: {
        id: subscription._id.toString(),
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
      paymentMethod: savedMethodDoc
        ? {
            id: savedMethodDoc._id.toString(),
            brand: savedMethodDoc.brand,
            last4: savedMethodDoc.last4,
            expiry: savedMethodDoc.expiry,
            cardholderName: savedMethodDoc.cardholderName,
            isDefault: savedMethodDoc.isDefault,
            createdAt: savedMethodDoc.createdAt.toISOString(),
          }
        : null,
    });
  } catch (error) {
    console.error("POST /api/subscriptions/capture error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to complete subscription payment.",
      },
      { status: 500 }
    );
  }
}
