import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain } from "@/models/Domain";
import { LoginEvent } from "@/models/LoginEvent";
import { evaluateLoginAnomaly } from "@/lib/domain-utils";

const SIMULATED_PROFILES = [
  {
    accountEmail: "admin@",
    ipAddress: "185.220.101.47",
    city: "Frankfurt",
    country: "Germany",
    countryCode: "DE",
    isp: "Tor Exit / Hetzner Cloud",
    device: "Linux x86_64 · Firefox 132",
  },
  {
    accountEmail: "finance@",
    ipAddress: "91.198.174.192",
    city: "Moscow",
    country: "Russia",
    countryCode: "RU",
    isp: "Selectel Transit ASN",
    device: "Windows 11 · Headless Chrome",
  },
  {
    accountEmail: "devops@",
    ipAddress: "103.21.244.14",
    city: "Singapore",
    country: "Singapore",
    countryCode: "SG",
    isp: "DigitalOcean SGP1",
    device: "macOS 15 · Safari 18",
  },
  {
    accountEmail: "ceo@",
    ipAddress: "45.155.205.93",
    city: "Bucharest",
    country: "Romania",
    countryCode: "RO",
    isp: "M247 Europe SRL",
    device: "Android 15 · Chrome Mobile",
  },
  {
    accountEmail: "security@",
    ipAddress: "197.210.76.118",
    city: "Lagos",
    country: "Nigeria",
    countryCode: "NG",
    isp: "MTN NG Mobile",
    device: "iOS 18 · Safari Mobile",
  },
];

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const domainId = searchParams.get("domainId");
    const severity = searchParams.get("severity");

    await connectToDatabase();

    const query: Record<string, unknown> = { userId: session.userId };
    if (domainId && mongoose.Types.ObjectId.isValid(domainId)) {
      query.domainId = domainId;
    }
    if (
      severity &&
      ["low", "medium", "high", "critical"].includes(severity)
    ) {
      query.severity = severity;
    }

    const events = await LoginEvent.find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const totalAlerts = await LoginEvent.countDocuments({
      userId: session.userId,
      isAnomalous: true,
    });
    const highRiskAlerts = await LoginEvent.countDocuments({
      userId: session.userId,
      severity: { $in: ["high", "critical"] },
      status: "open",
    });

    return NextResponse.json({
      events: events.map((e) => ({
        id: e._id.toString(),
        domainId: e.domainId.toString(),
        hostname: e.hostname,
        accountEmail: e.accountEmail,
        ipAddress: e.ipAddress,
        city: e.city,
        country: e.country,
        countryCode: e.countryCode,
        isp: e.isp,
        device: e.device,
        riskScore: e.riskScore,
        severity: e.severity,
        isAnomalous: e.isAnomalous,
        reasons: e.reasons,
        status: e.status,
        createdAt: e.createdAt,
      })),
      summary: {
        totalAlerts,
        highRiskAlerts,
      },
    });
  } catch (error) {
    console.error("GET /api/events error:", error);
    return NextResponse.json(
      { error: "Failed to load login telemetry events." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { domainId } = body;

    if (!domainId || !mongoose.Types.ObjectId.isValid(domainId)) {
      return NextResponse.json(
        { error: "A valid domainId is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const domain = await Domain.findOne({
      _id: domainId,
      userId: session.userId,
    });

    if (!domain) {
      return NextResponse.json({ error: "Domain not found." }, { status: 404 });
    }

    const sample =
      SIMULATED_PROFILES[Math.floor(Math.random() * SIMULATED_PROFILES.length)];

    const accountEmail =
      typeof body.accountEmail === "string" && body.accountEmail.includes("@")
        ? body.accountEmail.trim().toLowerCase()
        : `${sample.accountEmail}${domain.hostname}`;
    const ipAddress =
      typeof body.ipAddress === "string" && body.ipAddress.trim()
        ? body.ipAddress.trim()
        : sample.ipAddress;
    const city =
      typeof body.city === "string" && body.city.trim()
        ? body.city.trim()
        : sample.city;
    const country =
      typeof body.country === "string" && body.country.trim()
        ? body.country.trim()
        : sample.country;
    const countryCode =
      typeof body.countryCode === "string" && body.countryCode.trim()
        ? body.countryCode.trim().toUpperCase().slice(0, 2)
        : sample.countryCode;
    const isp =
      typeof body.isp === "string" && body.isp.trim()
        ? body.isp.trim()
        : sample.isp;
    const device =
      typeof body.device === "string" && body.device.trim()
        ? body.device.trim()
        : sample.device;

    const previousEvents = await LoginEvent.find({
      domainId: domain._id,
      accountEmail,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // For simulated events, ensure an anomalous baseline comparison exists if this is the first event
    const baseline =
      previousEvents.length > 0
        ? previousEvents
        : [
            {
              ipAddress: "73.162.44.19",
              country: "United States",
              city: "San Francisco",
              device: "macOS 15 · Chrome 131",
              createdAt: new Date(Date.now() - 18 * 60 * 1000),
            },
          ];

    const evaluation = evaluateLoginAnomaly({
      ipAddress,
      country,
      city,
      device,
      sensitivity: domain.sensitivity,
      previousEvents: baseline,
    });

    const created = await LoginEvent.create({
      userId: session.userId,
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

    return NextResponse.json(
      {
        event: {
          id: created._id.toString(),
          domainId: created.domainId.toString(),
          hostname: created.hostname,
          accountEmail: created.accountEmail,
          ipAddress: created.ipAddress,
          city: created.city,
          country: created.country,
          countryCode: created.countryCode,
          isp: created.isp,
          device: created.device,
          riskScore: created.riskScore,
          severity: created.severity,
          isAnomalous: created.isAnomalous,
          reasons: created.reasons,
          status: created.status,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/events error:", error);
    return NextResponse.json(
      { error: "Failed to record login event." },
      { status: 500 }
    );
  }
}
