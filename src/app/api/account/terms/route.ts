import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export const runtime = "nodejs";
export const CURRENT_TERMS_VERSION = "1.0";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const now = new Date();
    await User.findByIdAndUpdate(session.userId, {
      $set: {
        termsAccepted: true,
        termsAcceptedAt: now,
        termsVersion: CURRENT_TERMS_VERSION,
      },
    });

    return NextResponse.json({
      termsAccepted: true,
      termsAcceptedAt: now.toISOString(),
      termsVersion: CURRENT_TERMS_VERSION,
    });
  } catch (error) {
    console.error("POST /api/account/terms error:", error);
    return NextResponse.json(
      { error: "Unable to record terms acceptance." },
      { status: 500 }
    );
  }
}
