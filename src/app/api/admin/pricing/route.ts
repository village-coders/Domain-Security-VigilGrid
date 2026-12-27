import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { BillingSettings } from "@/models/BillingSettings";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { buildBillingPlans } from "@/lib/billing-plans";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = await isAdminUser(session.userId, session.email);
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const settings = await getLiveBillingSettings();
    return NextResponse.json(settings);
  } catch (error) {
    console.error("GET /api/admin/pricing error:", error);
    return NextResponse.json(
      { error: "Failed to load pricing settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = await isAdminUser(session.userId, session.email);
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const monthlyPrice = Number(body.monthlyPrice);
    const yearlyPrice = Number(body.yearlyPrice);

    if (
      !Number.isFinite(monthlyPrice) ||
      monthlyPrice < 1 ||
      monthlyPrice > 100000
    ) {
      return NextResponse.json(
        { error: "Monthly price must be between $1 and $100,000." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(yearlyPrice) ||
      yearlyPrice < 1 ||
      yearlyPrice > 1000000
    ) {
      return NextResponse.json(
        { error: "Yearly price must be between $1 and $1,000,000." },
        { status: 400 }
      );
    }

    const roundedMonthly = Number(monthlyPrice.toFixed(2));
    const roundedYearly = Number(yearlyPrice.toFixed(2));

    await connectToDatabase();

    const updated = await BillingSettings.findOneAndUpdate(
      { key: "default" },
      {
        $set: {
          key: "default",
          monthlyPrice: roundedMonthly,
          yearlyPrice: roundedYearly,
          currency: "USD",
          updatedBy: session.email,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      monthlyPrice: updated.monthlyPrice,
      yearlyPrice: updated.yearlyPrice,
      currency: updated.currency,
      updatedBy: updated.updatedBy,
      updatedAt: updated.updatedAt.toISOString(),
      plans: buildBillingPlans(updated.monthlyPrice, updated.yearlyPrice),
    });
  } catch (error) {
    console.error("PATCH /api/admin/pricing error:", error);
    return NextResponse.json(
      { error: "Failed to update pricing settings." },
      { status: 500 }
    );
  }
}
