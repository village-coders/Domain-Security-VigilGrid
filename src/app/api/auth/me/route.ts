import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const user = await User.findById(session.userId)
      .select("name email organization lastLoginIp lastLoginAt createdAt")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const domainCount = await Domain.countDocuments({ userId: session.userId });

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        organization: user.organization,
        lastLoginIp: user.lastLoginIp,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
      },
      quota: {
        used: domainCount,
        limit: MAX_DOMAINS_PER_USER,
        remaining: Math.max(0, MAX_DOMAINS_PER_USER - domainCount),
      },
    });
  } catch (error) {
    console.error("Me API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
