import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const targetUserId =
      typeof body.userId === "string" ? body.userId.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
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
        userId: adminSession.adminId,
        email: adminSession.email,
        name: adminSession.name,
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
