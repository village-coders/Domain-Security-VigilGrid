import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { AdminNotification } from "@/models/AdminNotification";
import { User } from "@/models/User";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ONLINE_WINDOW_MS = 2 * 60 * 1000; // 2 minutes

export async function GET() {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const onlineThreshold = new Date(Date.now() - ONLINE_WINDOW_MS);

    const [notifications, unreadCount, onlineUsers] = await Promise.all([
      AdminNotification.find({}).sort({ createdAt: -1 }).limit(30).lean(),
      AdminNotification.countDocuments({ read: false }),
      User.find({ lastActiveAt: { $gte: onlineThreshold } })
        .select("_id name email lastActiveAt")
        .lean(),
    ]);

    return NextResponse.json({
      unreadCount,
      onlineUserIds: onlineUsers.map((u) => u._id.toString()),
      onlineCount: onlineUsers.length,
      notifications: notifications.map((n) => ({
        id: n._id.toString(),
        type: n.type,
        userId: n.userId.toString(),
        userName: n.userName,
        userEmail: n.userEmail,
        ipAddress: n.ipAddress,
        location: n.location || "",
        userAgent: n.userAgent,
        read: n.read,
        createdAt: new Date(n.createdAt).toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/notifications error:", error);
    return NextResponse.json(
      { error: "Failed to load admin notifications." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    await connectToDatabase();

    if (typeof body.id === "string" && body.id.trim()) {
      await AdminNotification.findByIdAndUpdate(body.id, {
        $set: { read: true },
      });
    } else {
      await AdminNotification.updateMany(
        { read: false },
        { $set: { read: true } }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/admin/notifications error:", error);
    return NextResponse.json(
      { error: "Failed to mark notifications as read." },
      { status: 500 }
    );
  }
}
