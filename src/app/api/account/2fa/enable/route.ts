import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { verifyTotpCode } from "@/lib/totp";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const code =
      typeof body.code === "string" ? body.code.replace(/\s+/g, "").trim() : "";

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit code from your authenticator app." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const user = await User.findById(session.userId);
    if (!user || !user.twoFactorTempSecret) {
      return NextResponse.json(
        { error: "Please start 2FA setup first." },
        { status: 400 }
      );
    }

    const valid = verifyTotpCode(user.twoFactorTempSecret, code);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid 6-digit code. Please check your authenticator app and try again." },
        { status: 400 }
      );
    }

    user.twoFactorSecret = user.twoFactorTempSecret;
    user.twoFactorTempSecret = "";
    user.twoFactorEnabled = true;
    await user.save();

    return NextResponse.json({
      twoFactorEnabled: true,
      message: "Two-Factor Authentication is now active on your account.",
    });
  } catch (error) {
    console.error("POST /api/account/2fa/enable error:", error);
    return NextResponse.json(
      { error: "Failed to enable 2FA." },
      { status: 500 }
    );
  }
}
