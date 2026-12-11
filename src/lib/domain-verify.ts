import dns from "dns/promises";

export interface VerificationCheckResult {
  verified: boolean;
  checkedTarget: string;
  detail: string;
}

async function resolveTxtWithTimeout(
  host: string,
  timeoutMs = 5000
): Promise<string[]> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve([]), timeoutMs);
    dns
      .resolveTxt(host)
      .then((records) => {
        clearTimeout(timer);
        resolve(records.map((chunks) => chunks.join("").trim()));
      })
      .catch(() => {
        clearTimeout(timer);
        resolve([]);
      });
  });
}

/**
 * Verifies domain ownership via DNS TXT record.
 * Checks both `_accessguard.<hostname>` and the root `<hostname>`.
 */
export async function verifyDnsTxt(
  hostname: string,
  expectedToken: string
): Promise<VerificationCheckResult> {
  const prefixedHost = `_accessguard.${hostname}`;
  const [prefixedRecords, rootRecords] = await Promise.all([
    resolveTxtWithTimeout(prefixedHost),
    resolveTxtWithTimeout(hostname),
  ]);

  const allRecords = [...prefixedRecords, ...rootRecords];
  const matched = allRecords.some(
    (record) => record === expectedToken || record.includes(expectedToken)
  );

  if (matched) {
    const matchedHost = prefixedRecords.some((r) => r.includes(expectedToken))
      ? prefixedHost
      : hostname;
    return {
      verified: true,
      checkedTarget: matchedHost,
      detail: `Verified via DNS TXT record on ${matchedHost}.`,
    };
  }

  return {
    verified: false,
    checkedTarget: `${prefixedHost} & ${hostname}`,
    detail:
      allRecords.length === 0
        ? `No TXT records found on ${prefixedHost} or ${hostname}. DNS changes can take a few minutes to propagate.`
        : `Found ${allRecords.length} TXT record(s), but none matched "${expectedToken}". Double-check the token value and try again.`,
  };
}

/**
 * Checks HTML content for:
 * <meta name="accessguard-verification" content="<expectedToken>" />
 */
function htmlHasVerificationMeta(html: string, expectedToken: string): boolean {
  const metaTagRegex = /<meta\b[^>]*>/gi;
  const tags = html.match(metaTagRegex) || [];

  for (const tag of tags) {
    const nameMatch = tag.match(/\bname\s*=\s*["']([^"']+)["']/i);
    const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i);

    if (
      nameMatch &&
      contentMatch &&
      nameMatch[1].trim().toLowerCase() === "accessguard-verification" &&
      contentMatch[1].trim() === expectedToken
    ) {
      return true;
    }
  }
  return false;
}

async function fetchHtmlHead(url: string, timeoutMs = 7000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "AccessGuard-DomainVerifier/1.0",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    // Read up to 256 KB so large pages don't stall verification
    const text = await res.text();
    return text.slice(0, 262144);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Verifies domain ownership via an HTML <meta name="accessguard-verification"> tag.
 */
export async function verifyMetaTag(
  hostname: string,
  expectedToken: string
): Promise<VerificationCheckResult> {
  const httpsUrl = `https://${hostname}`;
  const httpUrl = `http://${hostname}`;

  try {
    const html = await fetchHtmlHead(httpsUrl);
    if (htmlHasVerificationMeta(html, expectedToken)) {
      return {
        verified: true,
        checkedTarget: httpsUrl,
        detail: `Verified via HTML <meta> tag on ${httpsUrl}.`,
      };
    }
    return {
      verified: false,
      checkedTarget: httpsUrl,
      detail: `Fetched ${httpsUrl}, but could not find <meta name="accessguard-verification" content="${expectedToken}"> in the HTML <head>.`,
    };
  } catch (httpsError) {
    // Fallback to HTTP only if HTTPS could not connect
    try {
      const html = await fetchHtmlHead(httpUrl);
      if (htmlHasVerificationMeta(html, expectedToken)) {
        return {
          verified: true,
          checkedTarget: httpUrl,
          detail: `Verified via HTML <meta> tag on ${httpUrl}.`,
        };
      }
      return {
        verified: false,
        checkedTarget: httpUrl,
        detail: `Fetched ${httpUrl}, but could not find <meta name="accessguard-verification" content="${expectedToken}"> in the HTML <head>.`,
      };
    } catch {
      const reason =
        httpsError instanceof Error ? httpsError.message : "connection failed";
      return {
        verified: false,
        checkedTarget: httpsUrl,
        detail: `Could not reach ${httpsUrl} (${reason}). Make sure your site is publicly accessible or use DNS TXT verification instead.`,
      };
    }
  }
}
