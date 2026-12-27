import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { BillingSettings } from "@/models/BillingSettings";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import {
  buildBillingPlans,
  buildBillingTiers,
  PLAN_TIER_ORDER,
  TierPricingMap,
} from "@/lib/billing-plans";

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
    const current = await getLiveBillingSettings();
    const nextPricing: TierPricingMap = {
      starter: { ...current.tierPricing.starter },
      pro: { ...current.tierPricing.pro },
      enterprise: { ...current.tierPricing.enterprise },
    };

    if (body.tiers && typeof body.tiers === "object") {
      for (const tier of PLAN_TIER_ORDER) {
        const input = body.tiers[tier];
        if (!input) continue;

        const m = Number(input.monthlyPrice);
        const y = Number(input.yearlyPrice);

        if (!Number.isFinite(m) || m < 1 || m > 100000) {
          return NextResponse.json(
            {
              error: `${tier.toUpperCase()} monthly price must be between $1 and $100,000.`,
            },
            { status: 400 }
          );
        }

        if (!Number.isFinite(y) || y < 1 || y > 1000000) {
          return NextResponse.json(
            {
              error: `${tier.toUpperCase()} yearly price must be between $1 and $1,000,000.`,
            },
            { status: 400 }
          );
        }

        nextPricing[tier] = {
          monthlyPrice: Number(m.toFixed(2)),
          yearlyPrice: Number(y.toFixed(2)),
        };
      }
    } else if (
      body.monthlyPrice !== undefined &&
      body.yearlyPrice !== undefined
    ) {
      const m = Number(body.monthlyPrice);
      const y = Number(body.yearlyPrice);
      if (!Number.isFinite(m) || m < 1 || m > 100000) {
        return NextResponse.json(
          { error: "Monthly price must be between $1 and $100,000." },
          { status: 400 }
        );
      }
      if (!Number.isFinite(y) || y < 1 || y > 1000000) {
        return NextResponse.json(
          { error: "Yearly price must be between $1 and $1,000,000." },
          { status: 400 }
        );
      }
      nextPricing.pro = {
        monthlyPrice: Number(m.toFixed(2)),
        yearlyPrice: Number(y.toFixed(2)),
      };
    } else {
      return NextResponse.json(
        { error: "Pricing payload is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const updated = await BillingSettings.findOneAndUpdate(
      { key: "default" },
      {
        $set: {
          key: "default",
          monthlyPrice: nextPricing.pro.monthlyPrice,
          yearlyPrice: nextPricing.pro.yearlyPrice,
          tiers: nextPricing,
          currency: "USD",
          updatedBy: session.email,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      monthlyPrice: updated.monthlyPrice,
      yearlyPrice: updated.yearlyPrice,
      tierPricing: nextPricing,
      tiers: buildBillingTiers(nextPricing),
      plans: buildBillingPlans(
        nextPricing.pro.monthlyPrice,
        nextPricing.pro.yearlyPrice
      ),
      currency: updated.currency,
      updatedBy: updated.updatedBy,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("PATCH /api/admin/pricing error:", error);
    return NextResponse.json(
      { error: "Failed to update pricing settings." },
      { status: 500 }
    );
  }
}
