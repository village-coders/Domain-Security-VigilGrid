import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { buildOtpAuthUri, generateTotpSecret } from "@/lib/totp";

export const runtime = "nodejs";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    const secret = generateTotpSecret();
    user.twoFactorTempSecret = secret;
    await user.save();

    const otpauthUrl = buildOtpAuthUri(user.email, secret);

    return NextResponse.json({
      secret,
      otpauthUrl,
    });
  } catch (error) {
    console.error("POST /api/account/2fa/setup error:", error);
    return NextResponse.json(
      { error: "Failed to initialize 2FA setup." },
      { status: 500 }
    );
  }
}
