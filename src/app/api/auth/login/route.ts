import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AdminNotification } from "@/models/AdminNotification";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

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

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const now = new Date();
    user.lastLoginIp = ip;
    user.lastLoginAt = now;
    user.lastActiveAt = now;
    await user.save();

    // Notify admin of user login
    await AdminNotification.create({
      type: "user_login",
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: ip,
      userAgent: (request.headers.get("user-agent") || "").slice(0, 120),
      read: false,
    }).catch(() => {});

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
