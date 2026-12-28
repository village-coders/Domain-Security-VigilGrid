import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { normalizePlanTier } from "@/lib/billing-plans";
import { getUserConsoleQuota } from "@/lib/quota";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const tier = normalizePlanTier(body.planTier);

    await connectToDatabase();
    await User.findByIdAndUpdate(session.userId, {
      $set: { selectedPlanTier: tier },
    });

    const quota = await getUserConsoleQuota(session.userId);

    return NextResponse.json({
      selectedPlanTier: tier,
      quota,
    });
  } catch (error) {
    console.error("POST /api/account/select-plan error:", error);
    return NextResponse.json(
      { error: "Unable to save selected package." },
      { status: 500 }
    );
  }
}
