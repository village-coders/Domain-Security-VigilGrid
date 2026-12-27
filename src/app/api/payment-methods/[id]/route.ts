import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { PaymentMethod } from "@/models/PaymentMethod";
import { Subscription } from "@/models/Subscription";
import { deleteVaultPaymentToken } from "@/lib/paypal";

export const runtime = "nodejs";

export async function PATCH(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid card ID." }, { status: 400 });
    }

    await connectToDatabase();

    const target = await PaymentMethod.findOne({
      _id: id,
      userId: session.userId,
    });
    if (!target) {
      return NextResponse.json(
        { error: "Payment method not found." },
        { status: 404 }
      );
    }

    await PaymentMethod.updateMany(
      { userId: session.userId },
      { $set: { isDefault: false } }
    );
    target.isDefault = true;
    await target.save();

    // Also point active subscription to the new default card for future auto-renewals
    await Subscription.findOneAndUpdate(
      { userId: session.userId },
      { $set: { paymentMethodId: target._id } }
    );

    return NextResponse.json({
      paymentMethod: {
        id: target._id.toString(),
        brand: target.brand,
        last4: target.last4,
        expiry: target.expiry,
        cardholderName: target.cardholderName,
        isDefault: target.isDefault,
        createdAt: target.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/payment-methods/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update default payment method." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid card ID." }, { status: 400 });
    }

    await connectToDatabase();

    const deleted = await PaymentMethod.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });
    if (!deleted) {
      return NextResponse.json(
        { error: "Payment method not found." },
        { status: 404 }
      );
    }

    // Best-effort revoke in PayPal Vault
    try {
      await deleteVaultPaymentToken(deleted.vaultTokenId);
    } catch {
      // ignore if already revoked
    }

    // If deleted card was default, promote another remaining card
    if (deleted.isDefault) {
      const nextCard = await PaymentMethod.findOne({
        userId: session.userId,
      }).sort({ createdAt: -1 });
      if (nextCard) {
        nextCard.isDefault = true;
        await nextCard.save();
        await Subscription.findOneAndUpdate(
          { userId: session.userId },
          { $set: { paymentMethodId: nextCard._id } }
        );
      } else {
        await Subscription.findOneAndUpdate(
          { userId: session.userId },
          { $set: { paymentMethodId: null } }
        );
      }
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("DELETE /api/payment-methods/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to remove payment method." },
      { status: 500 }
    );
  }
}
