import { NextRequest, NextResponse } from "next/server";
import { verifyPayPalWebhook } from "@/lib/paypal";
import { connectToDatabase } from "@/lib/mongodb";
import { PaymentMethod } from "@/models/PaymentMethod";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const isValid = await verifyPayPalWebhook(request.headers, rawBody);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid PayPal webhook signature." },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event_type as string;

    await connectToDatabase();

    if (eventType === "VAULT.PAYMENT-TOKEN.DELETED" && event.resource?.id) {
      await PaymentMethod.deleteOne({ vaultTokenId: event.resource.id });
    }

    return NextResponse.json({ received: true, eventType });
  } catch (error) {
    console.error("POST /api/webhooks/paypal error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
