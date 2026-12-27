import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { getPayPalPublicConfig, getPayPalUserIdToken } from "@/lib/paypal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const user = await User.findById(session.userId)
      .select("paypalCustomerId")
      .lean();

    const { clientId, mode } = getPayPalPublicConfig();
    const userIdToken = await getPayPalUserIdToken(
      user?.paypalCustomerId || undefined
    );

    return NextResponse.json({
      clientId,
      mode,
      userIdToken,
    });
  } catch (error) {
    console.error("GET /api/paypal/client-token error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to initialize PayPal card session.",
      },
      { status: 500 }
    );
  }
}
