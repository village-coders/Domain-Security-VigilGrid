import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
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
      return NextResponse.json({ error: "Invalid event ID." }, { status: 400 });
    }

    const body = await request.json();
    if (!["open", "acknowledged", "revoked"].includes(body.status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    await connectToDatabase();

    const updated = await LoginEvent.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: { status: body.status } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    return NextResponse.json({
      event: {
        id: updated._id.toString(),
        status: updated.status,
      },
    });
  } catch (error) {
    console.error("PATCH /api/events/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update event status." },
      { status: 500 }
    );
  }
}
