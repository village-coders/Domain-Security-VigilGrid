import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  try {
    const session = await getSession();
    if (!session || !session.impersonatedBy) {
      return NextResponse.json(
        { error: "Not currently impersonating a user." },
        { status: 400 }
      );
    }

    const response = NextResponse.json({ success: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    console.error("POST /api/admin/stop-impersonate error:", error);
    return NextResponse.json(
      { error: "Failed to exit impersonation." },
      { status: 500 }
    );
  }
}
