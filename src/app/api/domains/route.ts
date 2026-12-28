import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Domain, DomainEnvironment, DomainSensitivity } from "@/models/Domain";
import {
  generateDomainApiKey,
  generateVerificationToken,
  normalizeDomain,
} from "@/lib/domain-utils";
import { getUserConsoleQuota } from "@/lib/quota";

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
    const [domains, quota] = await Promise.all([
      Domain.find({ userId: session.userId }).sort({ createdAt: -1 }).lean(),
      getUserConsoleQuota(session.userId),
    ]);

    return NextResponse.json({
      domains: domains.map((d) => ({
        id: d._id.toString(),
        hostname: d.hostname,
        label: d.label,
        environment: d.environment,
        sensitivity: d.sensitivity,
        status: d.status,
        apiKey: d.apiKey || "",
        maxFailedAttempts: d.maxFailedAttempts ?? 5,
        lockoutMinutes: d.lockoutMinutes ?? 30,
        verificationToken: d.verificationToken,
        verified: Boolean(d.verified),
        verificationMethod: d.verificationMethod ?? null,
        verifiedAt: d.verifiedAt ?? null,
        alertCount: d.alertCount,
        lastEventAt: d.lastEventAt,
        createdAt: d.createdAt,
      })),
      quota,
    });
  } catch (error) {
    console.error("GET /api/domains error:", error);
    return NextResponse.json(
      { error: "Failed to load admin consoles." },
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
            "Please enter a valid admin console hostname (e.g. admin.yourcompany.com).",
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
      : "admin";
    const sensitivity: DomainSensitivity = ALLOWED_SENSITIVITIES.includes(
      body.sensitivity
    )
      ? body.sensitivity
      : "strict";

    const rawMaxAttempts = Number(body.maxFailedAttempts ?? 5);
    const maxFailedAttempts = Number.isFinite(rawMaxAttempts)
      ? Math.max(1, Math.min(50, Math.floor(rawMaxAttempts)))
      : 5;

    const rawLockout = Number(body.lockoutMinutes ?? 30);
    const lockoutMinutes = Number.isFinite(rawLockout)
      ? Math.max(5, Math.min(1440, Math.floor(rawLockout)))
      : 30;

    await connectToDatabase();

    const quota = await getUserConsoleQuota(session.userId);

    if (!quota.selectedPlanTier) {
      return NextResponse.json(
        {
          error: "Please choose a package before adding an Admin Console.",
          code: "PACKAGE_REQUIRED",
        },
        { status: 400 }
      );
    }

    if (quota.used >= quota.limit) {
      return NextResponse.json(
        {
          error: `Admin console slot limit reached (${quota.used}/${quota.limit}). Add an extra slot (+$19/mo) or remove an existing console.`,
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
        { error: `${hostname} is already registered as an admin console.` },
        { status: 409 }
      );
    }

    const domainPayload: Record<string, unknown> = {
      userId: session.userId,
      hostname,
      label: label || hostname.split(".")[0].toUpperCase(),
      environment,
      sensitivity,
      maxFailedAttempts,
      lockoutMinutes,
      status: "active",
      verificationToken: generateVerificationToken(),
    };

    // If user already has an active paid subscription, provision API key automatically (no extra charge!)
    if (quota.hasActiveSubscription) {
      domainPayload.apiKey = generateDomainApiKey();
    }

    const domain = await Domain.create(domainPayload);
    const updatedQuota = await getUserConsoleQuota(session.userId);

    return NextResponse.json(
      {
        domain: {
          id: domain._id.toString(),
          hostname: domain.hostname,
          label: domain.label,
          environment: domain.environment,
          sensitivity: domain.sensitivity,
          status: domain.status,
          apiKey: domain.apiKey || "",
          maxFailedAttempts: domain.maxFailedAttempts ?? 5,
          lockoutMinutes: domain.lockoutMinutes ?? 30,
          verificationToken: domain.verificationToken,
          verified: Boolean(domain.verified),
          verificationMethod: domain.verificationMethod ?? null,
          verifiedAt: domain.verifiedAt ?? null,
          alertCount: domain.alertCount,
          lastEventAt: domain.lastEventAt,
          createdAt: domain.createdAt,
        },
        quota: updatedQuota,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/domains error:", error);
    return NextResponse.json(
      { error: "Unable to register admin console right now." },
      { status: 500 }
    );
  }
}
