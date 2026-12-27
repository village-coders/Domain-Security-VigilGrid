import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { PaymentMethod } from "@/models/PaymentMethod";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const methods = await PaymentMethod.find({ userId: session.userId })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      paymentMethods: methods.map((m) => ({
        id: m._id.toString(),
        brand: m.brand,
        last4: m.last4,
        expiry: m.expiry,
        cardholderName: m.cardholderName,
        isDefault: m.isDefault,
        createdAt: m.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/payment-methods error:", error);
    return NextResponse.json(
      { error: "Failed to load payment methods." },
      { status: 500 }
    );
  }
}
