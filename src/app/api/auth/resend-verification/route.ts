import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { generateSixDigitCode, hashVerificationCode } from "@/lib/totp";
import { sendVerificationCodeEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json(
        { error: "Email address is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({
        message: "If an unverified account exists, a new code has been sent.",
      });
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: "This email is already verified. Please sign in." },
        { status: 400 }
      );
    }

    const code = generateSixDigitCode();
    user.verificationCodeHash = hashVerificationCode(code);
    user.verificationCodeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const mail = await sendVerificationCodeEmail({
      to: user.email,
      name: user.name,
      code,
    });

    return NextResponse.json({
      message: `A fresh 6-digit verification code has been sent to ${user.email}.`,
      devCode:
        !mail.delivered && process.env.NODE_ENV !== "production"
          ? code
          : undefined,
    });
  } catch (error) {
    console.error("POST /api/auth/resend-verification error:", error);
    return NextResponse.json(
      { error: "Failed to resend verification code." },
      { status: 500 }
    );
  }
}
