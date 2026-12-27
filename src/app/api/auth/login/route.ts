import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AdminNotification } from "@/models/AdminNotification";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";
import { cleanIpAddress, lookupIpGeolocation } from "@/lib/ip-geo";
import { verifyTotpCode } from "@/lib/totp";
import { sendLoginAlertEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const totpCode =
      typeof body.totpCode === "string"
        ? body.totpCode.replace(/\s+/g, "").trim()
        : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Require email verification before login
    if (user.emailVerified === false) {
      return NextResponse.json(
        {
          error:
            "Please verify your email address before signing in. Enter the 6-digit code sent to your email.",
          code: "EMAIL_NOT_VERIFIED",
          email: user.email,
        },
        { status: 403 }
      );
    }

    // Enforce 2FA if enabled on the account
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (!totpCode) {
        return NextResponse.json({
          requiresTwoFactor: true,
          email: user.email,
        });
      }

      const validOtp = verifyTotpCode(user.twoFactorSecret, totpCode);
      if (!validOtp) {
        return NextResponse.json(
          { error: "Invalid 6-digit authenticator code. Please try again." },
          { status: 401 }
        );
      }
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
    const device = (request.headers.get("user-agent") || "Web Browser").slice(
      0,
      120
    );

    user.lastLoginIp = ip;
    user.lastLoginLocation = location;
    user.lastLoginAt = now;
    user.lastActiveAt = now;
    await user.save();

    // Notify admin of user login with IP + Location
    await AdminNotification.create({
      type: "user_login",
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: ip,
      location,
      userAgent: device,
      read: false,
    }).catch(() => {});

    // Send security login alert email to user whenever they log in
    if (user.loginEmailAlerts !== false) {
      await sendLoginAlertEmail({
        to: user.email,
        name: user.name,
        ipAddress: ip,
        location,
        device,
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
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please check database connectivity." },
      { status: 500 }
    );
  }
}
