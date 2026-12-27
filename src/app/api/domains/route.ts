import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain, DomainEnvironment, DomainSensitivity } from "@/models/Domain";
import { Subscription } from "@/models/Subscription";
import {
  MAX_DOMAINS_PER_USER,
  generateDomainApiKey,
  generateVerificationToken,
  normalizeDomain,
} from "@/lib/domain-utils";

const ALLOWED_ENVIRONMENTS: DomainEnvironment[] = [
  "production",
  "staging",
  "admin",
  "internal",
];
const ALLOWED_SENSITIVITIES: DomainSensitivity[] = [
  "balanced",
  "strict",
  "paranoid",
];

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const domains = await Domain.find({ userId: session.userId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      domains: domains.map((d) => ({
        id: d._id.toString(),
        hostname: d.hostname,
        label: d.label,
        environment: d.environment,
        sensitivity: d.sensitivity,
        status: d.status,
        apiKey: d.apiKey,
        verificationToken: d.verificationToken,
        verified: Boolean(d.verified),
        verificationMethod: d.verificationMethod ?? null,
        verifiedAt: d.verifiedAt ?? null,
        alertCount: d.alertCount,
        lastEventAt: d.lastEventAt,
        createdAt: d.createdAt,
      })),
      quota: {
        used: domains.length,
        limit: MAX_DOMAINS_PER_USER,
        remaining: Math.max(0, MAX_DOMAINS_PER_USER - domains.length),
      },
    });
  } catch (error) {
    console.error("GET /api/domains error:", error);
    return NextResponse.json(
      { error: "Failed to load secured domains." },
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
    const rawHostname = typeof body.hostname === "string" ? body.hostname : "";
    const hostname = normalizeDomain(rawHostname);

    if (!hostname) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid domain name (e.g. app.yourcompany.com or yourcompany.io).",
        },
        { status: 400 }
      );
    }

    const label =
      typeof body.label === "string" ? body.label.trim().slice(0, 60) : "";
    const environment: DomainEnvironment = ALLOWED_ENVIRONMENTS.includes(
      body.environment
    )
      ? body.environment
      : "production";
    const sensitivity: DomainSensitivity = ALLOWED_SENSITIVITIES.includes(
      body.sensitivity
    )
      ? body.sensitivity
      : "strict";

    await connectToDatabase();

    // Require an active Monthly or Yearly subscription before adding a domain
    const activeSubscription = await Subscription.findOne({
      userId: session.userId,
      status: "active",
      currentPeriodEnd: { $gt: new Date() },
    }).lean();

    if (!activeSubscription) {
      return NextResponse.json(
        {
          error:
            "An active Monthly or Yearly subscription is required before adding a domain. Visit Payment Methods to subscribe.",
          code: "SUBSCRIPTION_REQUIRED",
        },
        { status: 402 }
      );
    }

    // Strictly enforce maximum of 4 domains per account
    const currentCount = await Domain.countDocuments({ userId: session.userId });
    if (currentCount >= MAX_DOMAINS_PER_USER) {
      return NextResponse.json(
        {
          error: `Domain limit reached (${MAX_DOMAINS_PER_USER}/${MAX_DOMAINS_PER_USER}). Remove an existing domain to add a new one.`,
          code: "DOMAIN_QUOTA_EXCEEDED",
        },
        { status: 403 }
      );
    }

    const duplicate = await Domain.findOne({
      userId: session.userId,
      hostname,
    }).lean();

    if (duplicate) {
      return NextResponse.json(
        { error: `${hostname} is already secured in your workspace.` },
        { status: 409 }
      );
    }

    const domain = await Domain.create({
      userId: session.userId,
      hostname,
      label: label || hostname.split(".")[0].toUpperCase(),
      environment,
      sensitivity,
      status: "active",
      apiKey: generateDomainApiKey(),
      verificationToken: generateVerificationToken(),
    });

    return NextResponse.json(
      {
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
          verifiedAt: domain.verifiedAt ?? null,
          alertCount: domain.alertCount,
          lastEventAt: domain.lastEventAt,
          createdAt: domain.createdAt,
        },
        quota: {
          used: currentCount + 1,
          limit: MAX_DOMAINS_PER_USER,
          remaining: Math.max(0, MAX_DOMAINS_PER_USER - (currentCount + 1)),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/domains error:", error);
    return NextResponse.json(
      { error: "Unable to register domain right now." },
      { status: 500 }
    );
  }
}
