import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { createVaultSetupToken } from "@/lib/paypal";

export const runtime = "nodejs";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const user = await User.findById(session.userId)
      .select("paypalCustomerId")
      .lean();

    const setupToken = await createVaultSetupToken(
      user?.paypalCustomerId || undefined
    );

    return NextResponse.json({
      id: setupToken.id,
      status: setupToken.status,
    });
  } catch (error) {
    console.error("POST /api/payment-methods/setup-token error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to initialize card vaulting.",
      },
      { status: 500 }
    );
  }
}
