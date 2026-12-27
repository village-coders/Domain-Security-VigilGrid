import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";
import { hashVerificationCode } from "@/lib/totp";
import { cleanIpAddress, lookupIpGeolocation } from "@/lib/ip-geo";
import { sendLoginAlertEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body.code === "string" ? body.code.replace(/\s+/g, "").trim() : "";

    if (!email || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit verification code." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "Account not found." },
        { status: 404 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified. Please sign in." },
        { status: 400 }
      );
    }

    const codeHash = hashVerificationCode(code);
    const expired =
      !user.verificationCodeExpiresAt ||
      new Date(user.verificationCodeExpiresAt).getTime() < Date.now();

    if (!user.verificationCodeHash || user.verificationCodeHash !== codeHash) {
      return NextResponse.json(
        { error: "Invalid verification code. Please check and try again." },
        { status: 400 }
      );
    }

    if (expired) {
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    const rawIp =
      request.headers.get("x-vercel-forwarded-for") ||
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";
    const ip = cleanIpAddress(rawIp) || "127.0.0.1";
    const geo = await lookupIpGeolocation(ip);
    const location =
      geo.countryCode && geo.countryCode !== "XX" && geo.countryCode !== "LO"
        ? `${geo.city}, ${geo.country} (${geo.countryCode})`
        : `${geo.city}, ${geo.country}`;

    const now = new Date();
    user.emailVerified = true;
    user.verificationCodeHash = null;
    user.verificationCodeExpiresAt = null;
    user.lastLoginIp = ip;
    user.lastLoginLocation = location;
    user.lastLoginAt = now;
    user.lastActiveAt = now;
    await user.save();

    if (user.loginEmailAlerts !== false) {
      await sendLoginAlertEmail({
        to: user.email,
        name: user.name,
        ipAddress: ip,
        location,
        device: (request.headers.get("user-agent") || "Web Browser").slice(0, 100),
        timestamp: now.toUTCString(),
      }).catch(() => {});
    }

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      organization: user.organization,
    });

    const response = NextResponse.json({
      verified: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        organization: user.organization,
      },
    });

    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("POST /api/auth/verify-email error:", error);
    return NextResponse.json(
      { error: "Unable to verify email right now." },
      { status: 500 }
    );
  }
}
