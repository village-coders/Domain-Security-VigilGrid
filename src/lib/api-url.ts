/**
 * Resolves the public telemetry ingestion endpoint shown in Docs and Snippet modals.
 *
 * When NEXT_PUBLIC_API_URL is configured (e.g. https://api.yourdomain.com),
 * customers integrate with https://api.yourdomain.com/v1/ingest/login.
 * Otherwise, it falls back to the current app origin (/api/ingest/login).
 */
export function getPublicIngestEndpoint(fallbackOrigin?: string): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (configured) {
    return `${configured}/v1/ingest/login`;
  }

  const origin =
    fallbackOrigin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
        "http://localhost:3000");

  return `${origin}/api/ingest/login`;
}
