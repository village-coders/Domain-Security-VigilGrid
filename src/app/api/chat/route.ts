import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { ChatTurn, generateAiSupportReply } from "@/lib/ai-support";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];

    const messages: ChatTurn[] = rawMessages
      .filter(
        (m: unknown): m is { role: "user" | "assistant"; content: string } =>
          Boolean(
            m &&
              typeof m === "object" &&
              ((m as { role?: unknown }).role === "user" ||
                (m as { role?: unknown }).role === "assistant") &&
              typeof (m as { content?: unknown }).content === "string"
          )
      )
      .map((m: { role: "user" | "assistant"; content: string }) => ({
        role: m.role,
        content: m.content.trim().slice(0, 1500),
      }))
      .filter((m: ChatTurn) => m.content.length > 0);

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    const [session, billing] = await Promise.all([
      getSession(),
      getLiveBillingSettings(),
    ]);

    const result = await generateAiSupportReply({
      messages,
      tiers: billing.tiers,
      isAuthenticated: Boolean(session),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/chat error:", error);
    return NextResponse.json(
      {
        reply:
          "I ran into a brief hiccup. Please try asking again, or click **Talk to Human** to open a support ticket with our engineering team.",
        suggestHumanHandoff: true,
      },
      { status: 200 }
    );
  }
}
