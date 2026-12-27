import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import {
  attachSessionCookie,
  getSession,
  signSessionToken,
} from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminId = session.impersonatedBy?.userId || session.userId;
    const adminEmail = session.impersonatedBy?.email || session.email;
    const adminName = session.impersonatedBy?.name || session.name;

    const admin = await isAdminUser(adminId, adminEmail);
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const targetUserId =
      typeof body.userId === "string" ? body.userId.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
    }

    if (targetUserId === adminId) {
      return NextResponse.json(
        { error: "You are already signed in as this account." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const targetUser = await User.findById(targetUserId)
      .select("name email organization")
      .lean();

    if (!targetUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const token = await signSessionToken({
      userId: targetUser._id.toString(),
      email: targetUser.email,
      name: targetUser.name,
      organization: targetUser.organization || "",
      impersonatedBy: {
        userId: adminId,
        email: adminEmail,
        name: adminName,
      },
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: targetUser._id.toString(),
        name: targetUser.name,
        email: targetUser.email,
      },
    });

    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("POST /api/admin/impersonate error:", error);
    return NextResponse.json(
      { error: "Failed to impersonate user." },
      { status: 500 }
    );
  }
}
