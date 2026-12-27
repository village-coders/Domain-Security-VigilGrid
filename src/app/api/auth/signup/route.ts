import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AdminNotification } from "@/models/AdminNotification";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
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
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const now = new Date();
    const user = await User.create({
      name,
      email,
      organization,
      passwordHash,
      lastLoginIp: ip,
      lastLoginAt: now,
      lastActiveAt: now,
    });

    await AdminNotification.create({
      type: "user_signup",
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

    const response = NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          organization: user.organization,
        },
      },
      { status: 201 }
    );

    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please check database connectivity." },
      { status: 500 }
    );
  }
}
