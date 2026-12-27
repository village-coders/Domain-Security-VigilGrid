import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { evaluateLoginAnomaly } from "@/lib/domain-utils";
import { cleanIpAddress, lookupIpGeolocation } from "@/lib/ip-geo";

export const runtime = "nodejs";
export const maxDuration = 15;

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-api-key",
};

function jsonWithCors(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get("x-api-key")?.trim();
    if (!apiKey || !apiKey.startsWith("ag_live_")) {
      return jsonWithCors({ error: "Missing or invalid x-api-key header." }, 401);
    }

    await connectToDatabase();

    const domain = await Domain.findOne({ apiKey });
    if (!domain) {
      return jsonWithCors({ error: "Invalid API key." }, 401);
    }

    if (domain.status !== "active") {
      return jsonWithCors(
        { error: "Domain security is currently paused for this domain." },
        403
      );
    }

    const body = await request.json();
    const accountEmail =
      typeof body.accountEmail === "string"
        ? body.accountEmail.trim().toLowerCase()
        : "";

    if (!accountEmail) {
      return jsonWithCors({ error: "accountEmail is required." }, 400);
    }

    const rawIp =
      typeof body.ipAddress === "string" && body.ipAddress.trim()
        ? body.ipAddress.trim()
        : request.headers.get("x-vercel-forwarded-for") ||
          request.headers.get("x-forwarded-for") ||
          request.headers.get("x-real-ip") ||
          "127.0.0.1";

    const ipAddress = cleanIpAddress(rawIp) || "127.0.0.1";

    const providedCity =
      typeof body.city === "string" ? body.city.trim() : "";
    const providedCountry =
      typeof body.country === "string" ? body.country.trim() : "";
    const providedCountryCode =
      typeof body.countryCode === "string"
        ? body.countryCode.trim().toUpperCase().slice(0, 2)
        : "";
    const providedIsp = typeof body.isp === "string" ? body.isp.trim() : "";

    // Automatically resolve missing location/ISP fields from the IP address
    const needsLookup =
      !providedCity || !providedCountry || !providedCountryCode || !providedIsp;
    const geo = needsLookup ? await lookupIpGeolocation(ipAddress) : null;

    const city = providedCity || geo?.city || "Unknown City";
    const country = providedCountry || geo?.country || "Unknown Country";
    const countryCode = providedCountryCode || geo?.countryCode || "XX";
    const isp = providedIsp || geo?.isp || "Unknown Network";

    const device =
      typeof body.device === "string" && body.device.trim()
        ? body.device.trim()
        : request.headers.get("user-agent")?.slice(0, 80) || "Unknown Device";

    const previousEvents = await LoginEvent.find({
      domainId: domain._id,
      accountEmail,
    })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean();

    const evaluation = evaluateLoginAnomaly({
      ipAddress,
      country,
      city,
      device,
      sensitivity: domain.sensitivity,
      previousEvents,
    });

    const event = await LoginEvent.create({
      userId: domain.userId,
      domainId: domain._id,
      hostname: domain.hostname,
      accountEmail,
      ipAddress,
      city,
      country,
      countryCode,
      isp,
      device,
      riskScore: evaluation.riskScore,
      severity: evaluation.severity,
      isAnomalous: evaluation.isAnomalous,
      reasons: evaluation.reasons,
      status: "open",
    });

    domain.lastEventAt = new Date();
    if (evaluation.isAnomalous) {
      domain.alertCount += 1;
    }
    await domain.save();

    return jsonWithCors(
      {
        eventId: event._id.toString(),
        hostname: domain.hostname,
        riskScore: event.riskScore,
        severity: event.severity,
        isAnomalous: event.isAnomalous,
        reasons: event.reasons,
        location: {
          ipAddress,
          city,
          country,
          countryCode,
          isp,
          autoResolved: Boolean(geo?.autoResolved),
        },
      },
      201
    );
  } catch (error) {
    console.error("POST /api/ingest/login error:", error);
    return jsonWithCors({ error: "Failed to ingest login event." }, 500);
  }
}
