import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain } from "@/models/Domain";
import { Subscription } from "@/models/Subscription";
import { generateDomainApiKey } from "@/lib/domain-utils";

export const runtime = "nodejs";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid admin console ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Subscription is required to generate or rotate an API key
    const activeSubscription = await Subscription.findOne({
      userId: session.userId,
      status: "active",
      currentPeriodEnd: { $gt: new Date() },
    }).lean();

    if (!activeSubscription) {
      return NextResponse.json(
        {
          error:
            "An active subscription is required to generate an API key. Visit Payment Methods to subscribe.",
          code: "SUBSCRIPTION_REQUIRED",
        },
        { status: 402 }
      );
    }

    const newApiKey = generateDomainApiKey();

    const updated = await Domain.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: { apiKey: newApiKey } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Admin console not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      domain: {
        id: updated._id.toString(),
        hostname: updated.hostname,
        label: updated.label,
        environment: updated.environment,
        sensitivity: updated.sensitivity,
        status: updated.status,
        apiKey: updated.apiKey || "",
        verificationToken: updated.verificationToken,
        verified: Boolean(updated.verified),
        verificationMethod: updated.verificationMethod ?? null,
        verifiedAt: updated.verifiedAt
          ? new Date(updated.verifiedAt).toISOString()
          : null,
        alertCount: updated.alertCount,
        lastEventAt: updated.lastEventAt
          ? new Date(updated.lastEventAt).toISOString()
          : null,
        createdAt: new Date(updated.createdAt).toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/domains/[id]/rotate-key error:", error);
    return NextResponse.json(
      { error: "Failed to generate API key." },
      { status: 500 }
    );
  }
}
