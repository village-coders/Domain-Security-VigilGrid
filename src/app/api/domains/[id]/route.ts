import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";

export async function PATCH(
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
      return NextResponse.json({ error: "Invalid domain ID." }, { status: 400 });
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.status === "active" || body.status === "paused") {
      updates.status = body.status;
    }
    if (
      body.sensitivity === "balanced" ||
      body.sensitivity === "strict" ||
      body.sensitivity === "paranoid"
    ) {
      updates.sensitivity = body.sensitivity;
    }
    if (
      body.environment === "production" ||
      body.environment === "staging" ||
      body.environment === "admin" ||
      body.environment === "internal"
    ) {
      updates.environment = body.environment;
    }
    if (typeof body.label === "string" && body.label.trim().length > 0) {
      updates.label = body.label.trim().slice(0, 60);
    }
    if (body.maxFailedAttempts !== undefined) {
      const n = Number(body.maxFailedAttempts);
      if (Number.isFinite(n) && n >= 1 && n <= 50) {
        updates.maxFailedAttempts = Math.floor(n);
      }
    }
    if (body.lockoutMinutes !== undefined) {
      const m = Number(body.lockoutMinutes);
      if (Number.isFinite(m) && m >= 5 && m <= 1440) {
        updates.lockoutMinutes = Math.floor(m);
      }
    }

    await connectToDatabase();

    const updated = await Domain.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: updates },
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
        apiKey: updated.apiKey || "",
        maxFailedAttempts: updated.maxFailedAttempts ?? 5,
        lockoutMinutes: updated.lockoutMinutes ?? 30,
        verificationToken: updated.verificationToken,
        verified: Boolean(updated.verified),
        verificationMethod: updated.verificationMethod ?? null,
        verifiedAt: updated.verifiedAt ?? null,
        alertCount: updated.alertCount,
        lastEventAt: updated.lastEventAt,
        createdAt: updated.createdAt,
      },
    });
  } catch (error) {
    console.error("PATCH /api/domains/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update domain." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
      return NextResponse.json({ error: "Invalid domain ID." }, { status: 400 });
    }

    await connectToDatabase();

    const deleted = await Domain.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });

    if (!deleted) {
      return NextResponse.json({ error: "Domain not found." }, { status: 404 });
    }

    // Remove associated login events for this domain
    await LoginEvent.deleteMany({ domainId: deleted._id, userId: session.userId });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("DELETE /api/domains/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete domain." },
      { status: 500 }
    );
  }
}
