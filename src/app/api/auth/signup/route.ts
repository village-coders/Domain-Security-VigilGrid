import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AdminNotification } from "@/models/AdminNotification";
import { cleanIpAddress, lookupIpGeolocation } from "@/lib/ip-geo";
import { generateSixDigitCode, hashVerificationCode } from "@/lib/totp";
import { sendVerificationCodeEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const organization =
      typeof body.organization === "string" ? body.organization.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid work email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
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

    const code = generateSixDigitCode();
    const codeHash = hashVerificationCode(code);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const now = new Date();
    const user = await User.create({
      name,
      email,
      organization,
      passwordHash,
      emailVerified: false,
      verificationCodeHash: codeHash,
      verificationCodeExpiresAt: expiresAt,
      twoFactorEnabled: false,
      loginEmailAlerts: true,
      lastLoginIp: ip,
      lastLoginLocation: location,
      lastLoginAt: now,
      lastActiveAt: now,
    });

    await AdminNotification.create({
      type: "user_signup",
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: ip,
      location,
      userAgent: (request.headers.get("user-agent") || "").slice(0, 120),
      read: false,
    }).catch(() => {});

    const mail = await sendVerificationCodeEmail({
      to: user.email,
      name: user.name,
      code,
    });

    return NextResponse.json(
      {
        requiresVerification: true,
        email: user.email,
        message: `We sent a 6-digit verification code to ${user.email}. Verify your account before signing in.`,
        devCode:
          !mail.delivered && process.env.NODE_ENV !== "production"
            ? code
            : undefined,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
