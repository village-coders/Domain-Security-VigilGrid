import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  getSession,
  signSessionToken,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function POST() {
  try {
    const session = await getSession();
    if (!session || !session.impersonatedBy) {
      return NextResponse.json(
        { error: "Not currently impersonating a user." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const adminUser = await User.findById(session.impersonatedBy.userId)
      .select("name email organization")
      .lean();

    if (!adminUser) {
      return NextResponse.json(
        { error: "Original admin account not found." },
        { status: 404 }
      );
    }

    const token = await signSessionToken({
      userId: adminUser._id.toString(),
      email: adminUser.email,
      name: adminUser.name,
      organization: adminUser.organization || "",
      impersonatedBy: null,
    });

    const response = NextResponse.json({ success: true });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("POST /api/admin/stop-impersonate error:", error);
    return NextResponse.json(
      { error: "Failed to return to admin account." },
      { status: 500 }
    );
  }
}
