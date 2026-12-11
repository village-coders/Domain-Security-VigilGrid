export interface GeoLookupResult {
  city: string;
  country: string;
  countryCode: string;
  isp: string;
  autoResolved: boolean;
}

interface CacheEntry {
  data: GeoLookupResult;
  expiresAt: number;
}

const GEO_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const geoCache = new Map<string, CacheEntry>();

export function cleanIpAddress(raw: string): string {
  const first = raw.split(",")[0]?.trim() || "";
  return first.replace(/^::ffff:/i, "");
}

export function isPrivateOrLocalIp(ip: string): boolean {
  if (!ip) return true;
  if (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip === "0.0.0.0" ||
    ip === "localhost"
  ) {
    return true;
  }
  if (ip.startsWith("10.") || ip.startsWith("192.168.")) return true;
  const match172 = ip.match(/^172\.(\d+)\./);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  if (ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80:")) {
    return true;
  }
  return false;
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 3000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Automatically resolves city, country, countryCode, and ISP from an IP address.
 * Uses an in-memory 15-minute cache and two zero-key geolocation providers with fallback.
 */
export async function lookupIpGeolocation(
  rawIp: string
): Promise<GeoLookupResult> {
  const ip = cleanIpAddress(rawIp);

  if (!ip || isPrivateOrLocalIp(ip)) {
    return {
      city: "Local Network",
      country: "Private LAN",
      countryCode: "LO",
      isp: "Local Loopback / LAN",
      autoResolved: true,
    };
  }

  const cached = geoCache.get(ip);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  // Primary provider: ipwho.is (HTTPS, no key required)
  const primary = await fetchJsonWithTimeout<{
    success?: boolean;
    city?: string;
    country?: string;
    country_code?: string;
    connection?: { isp?: string; org?: string };
  }>(`https://ipwho.is/${encodeURIComponent(ip)}`);

  if (primary?.success) {
    const result: GeoLookupResult = {
      city: primary.city?.trim() || "Unknown City",
      country: primary.country?.trim() || "Unknown Country",
      countryCode: primary.country_code?.trim().toUpperCase() || "XX",
      isp:
        primary.connection?.isp?.trim() ||
        primary.connection?.org?.trim() ||
        "Unknown Network",
      autoResolved: true,
    };
    cacheGeo(ip, result);
    return result;
  }

  // Fallback provider: ip-api.com
  const fallback = await fetchJsonWithTimeout<{
    status?: string;
    city?: string;
    country?: string;
    countryCode?: string;
    isp?: string;
    org?: string;
  }>(
    `http://ip-api.com/json/${encodeURIComponent(
      ip
    )}?fields=status,country,countryCode,city,isp,org`
  );

  if (fallback?.status === "success") {
    const result: GeoLookupResult = {
      city: fallback.city?.trim() || "Unknown City",
      country: fallback.country?.trim() || "Unknown Country",
      countryCode: fallback.countryCode?.trim().toUpperCase() || "XX",
      isp: fallback.isp?.trim() || fallback.org?.trim() || "Unknown Network",
      autoResolved: true,
    };
    cacheGeo(ip, result);
    return result;
  }

  return {
    city: "Unknown City",
    country: "Unknown Country",
    countryCode: "XX",
    isp: "Unknown Network",
    autoResolved: false,
  };
}

function cacheGeo(ip: string, data: GeoLookupResult) {
  if (geoCache.size >= 500) {
    const oldestKey = geoCache.keys().next().value;
    if (oldestKey) geoCache.delete(oldestKey);
  }
  geoCache.set(ip, {
    data,
    expiresAt: Date.now() + GEO_CACHE_TTL_MS,
  });
}
