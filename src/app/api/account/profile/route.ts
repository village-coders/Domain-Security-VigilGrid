import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.name === "string") {
      const cleanName = body.name.trim();
      if (cleanName.length < 2) {
        return NextResponse.json(
          { error: "Name must be at least 2 characters." },
          { status: 400 }
        );
      }
      updates.name = cleanName.slice(0, 80);
    }

    if (typeof body.organization === "string") {
      updates.organization = body.organization.trim().slice(0, 100);
    }

    if (typeof body.loginEmailAlerts === "boolean") {
      updates.loginEmailAlerts = body.loginEmailAlerts;
    }

    await connectToDatabase();
    const updated = await User.findByIdAndUpdate(
      session.userId,
      { $set: updates },
      { new: true }
    )
      .select("name email organization loginEmailAlerts twoFactorEnabled")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({
      profile: {
        name: updated.name,
        email: updated.email,
        organization: updated.organization || "",
        loginEmailAlerts: updated.loginEmailAlerts !== false,
        twoFactorEnabled: Boolean(updated.twoFactorEnabled),
      },
    });
  } catch (error) {
    console.error("PATCH /api/account/profile error:", error);
    return NextResponse.json(
      { error: "Failed to update account profile." },
      { status: 500 }
    );
  }
}
