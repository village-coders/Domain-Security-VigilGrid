import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { PaymentMethod } from "@/models/PaymentMethod";
import { createVaultPaymentToken } from "@/lib/paypal";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const vaultSetupToken =
      typeof body.vaultSetupToken === "string"
        ? body.vaultSetupToken.trim()
        : "";

    if (!vaultSetupToken) {
      return NextResponse.json(
        { error: "Missing vaultSetupToken." },
        { status: 400 }
      );
    }

    const vaulted = await createVaultPaymentToken(vaultSetupToken);

    await connectToDatabase();

    if (vaulted.paypalCustomerId) {
      await User.findByIdAndUpdate(session.userId, {
        $set: { paypalCustomerId: vaulted.paypalCustomerId },
      });
    }

    const existingCount = await PaymentMethod.countDocuments({
      userId: session.userId,
    });

    const saved = await PaymentMethod.findOneAndUpdate(
      { vaultTokenId: vaulted.vaultTokenId },
      {
        $set: {
          userId: session.userId,
          provider: "paypal",
          vaultTokenId: vaulted.vaultTokenId,
          paypalCustomerId: vaulted.paypalCustomerId,
          brand: vaulted.brand,
          last4: vaulted.last4,
          expiry: vaulted.expiry,
          cardholderName: vaulted.cardholderName,
          isDefault: existingCount === 0,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(
      {
        paymentMethod: {
          id: saved._id.toString(),
          brand: saved.brand,
          last4: saved.last4,
          expiry: saved.expiry,
          cardholderName: saved.cardholderName,
          isDefault: saved.isDefault,
          createdAt: saved.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/payment-methods/save error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to save payment method.",
      },
      { status: 500 }
    );
  }
}
