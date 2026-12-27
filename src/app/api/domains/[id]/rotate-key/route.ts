import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain } from "@/models/Domain";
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
        { error: "Invalid domain ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const newApiKey = generateDomainApiKey();

    const updated = await Domain.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: { apiKey: newApiKey } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Domain not found." }, { status: 404 });
    }

    return NextResponse.json({
      domain: {
        id: updated._id.toString(),
        hostname: updated.hostname,
        label: updated.label,
        environment: updated.environment,
        sensitivity: updated.sensitivity,
        status: updated.status,
        apiKey: updated.apiKey,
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
      { error: "Failed to generate new API key." },
      { status: 500 }
    );
  }
}
