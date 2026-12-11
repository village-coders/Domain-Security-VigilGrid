import crypto from "crypto";

export const MAX_DOMAINS_PER_USER = 4;

const DOMAIN_REGEX =
  /^(?=.{3,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function normalizeDomain(input: string): string | null {
  let cleaned = input.trim().toLowerCase();
  if (!cleaned) return null;

  // Strip protocol if pasted as URL
  cleaned = cleaned.replace(/^https?:\/\//, "");
  // Strip path, query, fragment, port
  cleaned = cleaned.split("/")[0].split("?")[0].split("#")[0].split(":")[0];
  // Strip leading www.
  cleaned = cleaned.replace(/^www\./, "");
  // Strip trailing dot
  cleaned = cleaned.replace(/\.$/, "");

  if (!DOMAIN_REGEX.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function generateDomainApiKey(): string {
  return `ag_live_${crypto.randomBytes(20).toString("hex")}`;
}

export function generateVerificationToken(): string {
  return `ag-verify-${crypto.randomBytes(12).toString("hex")}`;
}

export interface AnomalyInput {
  ipAddress: string;
  country: string;
  city: string;
  device: string;
  sensitivity: "balanced" | "strict" | "paranoid";
  previousEvents: Array<{
    ipAddress: string;
    country: string;
    city: string;
    device: string;
    createdAt: Date;
  }>;
}

export interface AnomalyResult {
  riskScore: number;
  severity: "low" | "medium" | "high" | "critical";
  isAnomalous: boolean;
  reasons: string[];
}

export function evaluateLoginAnomaly(input: AnomalyInput): AnomalyResult {
  const reasons: string[] = [];
  let score = 8;

  const { previousEvents, ipAddress, country, city, device, sensitivity } = input;

  if (previousEvents.length > 0) {
    const knownIps = new Set(previousEvents.map((e) => e.ipAddress));
    const knownCountries = new Set(previousEvents.map((e) => e.country.toLowerCase()));
    const knownCities = new Set(previousEvents.map((e) => e.city.toLowerCase()));
    const knownDevices = new Set(previousEvents.map((e) => e.device.toLowerCase()));

    const latest = previousEvents[0];
    const minutesSinceLast =
      (Date.now() - new Date(latest.createdAt).getTime()) / (1000 * 60);

    if (!knownCountries.has(country.toLowerCase())) {
      score += 42;
      reasons.push(`Unusual country detected (${country})`);
      if (minutesSinceLast < 180 && latest.country.toLowerCase() !== country.toLowerCase()) {
        score += 28;
        reasons.push(
          `Impossible travel from ${latest.city}, ${latest.country} within ${Math.max(1, Math.round(minutesSinceLast))}m`
        );
      }
    } else if (!knownCities.has(city.toLowerCase())) {
      score += 22;
      reasons.push(`New city login (${city}, ${country})`);
    }

    if (!knownIps.has(ipAddress)) {
      score += 24;
      reasons.push(`Unrecognized IP address (${ipAddress})`);
    }

    if (!knownDevices.has(device.toLowerCase())) {
      score += 14;
      reasons.push(`New device fingerprint (${device})`);
    }
  } else {
    // First baseline event for this account on this domain
    if (sensitivity === "paranoid") {
      score += 20;
      reasons.push("First-seen login baseline (Paranoid mode)");
    }
  }

  // Sensitivity multiplier
  if (sensitivity === "strict") {
    score = Math.round(score * 1.15);
  } else if (sensitivity === "paranoid") {
    score = Math.round(score * 1.3);
  }

  score = Math.min(99, Math.max(5, score));

  let severity: "low" | "medium" | "high" | "critical" = "low";
  if (score >= 80) severity = "critical";
  else if (score >= 60) severity = "high";
  else if (score >= 35) severity = "medium";

  const isAnomalous = score >= 35 || reasons.length > 0;

  if (reasons.length === 0) {
    reasons.push("Recognized IP and location baseline");
  }

  return {
    riskScore: score,
    severity,
    isAnomalous,
    reasons,
  };
}
