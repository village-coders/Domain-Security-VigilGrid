import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain, VerificationMethod } from "@/models/Domain";
import { verifyDnsTxt, verifyMetaTag } from "@/lib/domain-verify";

export const runtime = "nodejs";
export const maxDuration = 15;

export async function POST(
  request: NextRequest,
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

    const body = await request.json();
    const method: VerificationMethod =
      body.method === "meta_tag" ? "meta_tag" : "dns_txt";

    await connectToDatabase();

    const domain = await Domain.findOne({
      _id: id,
      userId: session.userId,
    });

    if (!domain) {
      return NextResponse.json({ error: "Domain not found." }, { status: 404 });
    }

    const result =
      method === "dns_txt"
        ? await verifyDnsTxt(domain.hostname, domain.verificationToken)
        : await verifyMetaTag(domain.hostname, domain.verificationToken);

    if (result.verified) {
      domain.verified = true;
      domain.verificationMethod = method;
      domain.verifiedAt = new Date();
      await domain.save();
    }

    return NextResponse.json({
      verified: result.verified,
      method,
      checkedTarget: result.checkedTarget,
      detail: result.detail,
      domain: {
        id: domain._id.toString(),
        hostname: domain.hostname,
        label: domain.label,
        environment: domain.environment,
        sensitivity: domain.sensitivity,
        status: domain.status,
        apiKey: domain.apiKey,
        verificationToken: domain.verificationToken,
        verified: Boolean(domain.verified),
        verificationMethod: domain.verificationMethod ?? null,
        verifiedAt: domain.verifiedAt ? domain.verifiedAt.toISOString() : null,
        alertCount: domain.alertCount,
        lastEventAt: domain.lastEventAt
          ? domain.lastEventAt.toISOString()
          : null,
        createdAt: domain.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/domains/[id]/verify error:", error);
    return NextResponse.json(
      { error: "Failed to run domain ownership verification." },
      { status: 500 }
    );
  }
}
