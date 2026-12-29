import Link from "next/link";
import { ArrowUpRight, Cpu, Globe2, KeyRound } from "lucide-react";
import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { IntegrationsPlayground } from "@/components/site/IntegrationsPlayground";

export const metadata = {
  title: "Integrations & Telemetry API — Access Guards Domain Security",
  description:
    "Connect any authentication backend to Access Guards with a single REST POST request and per-domain API keys.",
};

export default async function IntegrationsPage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* Hero + High-Contrast Animated Pipeline */}
      <section className="border-b border-slate-200 bg-tactical-lines">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16 lg:py-24 space-y-12">
          <div className="max-w-3xl space-y-5">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
              INTEGRATIONS // REST TELEMETRY HOOKS
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-[#0b0f17]">
              Wire any auth backend in one HTTP call.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Zero heavy SDKs. Stream login events from NextAuth, Clerk, Auth0,
              custom Node.js, or Python servers using each domain&apos;s
              isolated{" "}
              <code className="font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-sm">
                x-api-key
              </code>{" "}
              header.
            </p>
          </div>

          <div className="border border-slate-900 bg-[#0b0f17] p-6 sm:p-8 overflow-x-auto shadow-xl">
            <svg
              viewBox="0 0 920 120"
              className="w-full min-w-[640px] h-auto"
              aria-label="Animated Login Telemetry Pipeline"
            >
              <rect
                x="10"
                y="24"
                width="200"
                height="72"
                fill="#06080d"
                stroke="rgba(255,255,255,0.28)"
              />
              <text
                x="110"
                y="54"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="bold"
              >
                01. YOUR DOMAIN
              </text>
              <text
                x="110"
                y="74"
                textAnchor="middle"
                fill="rgba(255,255,255,0.55)"
                fontSize="10"
                fontFamily="monospace"
              >
                POST /api/ingest/login
              </text>

              <line
                x1="210"
                y1="60"
                x2="345"
                y2="60"
                stroke="#c8ff2e"
                strokeWidth="2"
                strokeDasharray="6 6"
                className="animate-dash-flow"
              />
              <circle cx="278" cy="60" r="4" fill="#c8ff2e" />

              <rect
                x="345"
                y="24"
                width="230"
                height="72"
                fill="rgba(200,255,46,0.1)"
                stroke="#c8ff2e"
              />
              <text
                x="460"
                y="54"
                textAnchor="middle"
                fill="#c8ff2e"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="bold"
              >
                02. ANOMALY ENGINE
              </text>
              <text
                x="460"
                y="74"
                textAnchor="middle"
                fill="rgba(255,255,255,0.7)"
                fontSize="10"
                fontFamily="monospace"
              >
                Geo-IP + Velocity + Device
              </text>

              <line
                x1="575"
                y1="60"
                x2="710"
                y2="60"
                stroke="#ff4d2e"
                strokeWidth="2"
                strokeDasharray="6 6"
                className="animate-dash-flow"
              />
              <circle cx="642" cy="60" r="4" fill="#ff4d2e" />

              <rect
                x="710"
                y="24"
                width="200"
                height="72"
                fill="rgba(255,77,46,0.12)"
                stroke="#ff4d2e"
              />
              <text
                x="810"
                y="54"
                textAnchor="middle"
                fill="#ff4d2e"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="bold"
              >
                03. ALERT &amp; VERDICT
              </text>
              <text
                x="810"
                y="74"
                textAnchor="middle"
                fill="rgba(255,255,255,0.7)"
                fontSize="10"
                fontFamily="monospace"
              >
                Dashboard + JSON Score
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* Interactive Code Playground */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700 mb-2">
              LIVE CODE SNIPPETS
            </div>
            <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#0b0f17]">
              Copy, paste, and start scoring logins.
            </h2>
          </div>
          <Link
            href={isAuthenticated ? "/dashboard" : "/signup"}
            className="inline-flex items-center gap-2 bg-[#0b0f17] text-white px-5 py-3 text-xs font-mono font-bold uppercase tracking-wider hover:bg-emerald-700 transition-colors shrink-0"
          >
            Generate Domain API Key
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <IntegrationsPlayground />

        {/* 3 Technical Highlights */}
        <div className="grid md:grid-cols-3 gap-6 pt-4">
          {[
            {
              icon: KeyRound,
              title: "Isolated Per-Domain Keys",
              desc: "Every secured domain receives an independent ag_live key that can be paused or removed without touching your other domains.",
            },
            {
              icon: Cpu,
              title: "Zero Dependency Footprint",
              desc: "Standard HTTPS JSON requests work from any server runtime, serverless edge function, or backend language.",
            },
            {
              icon: Globe2,
              title: "Actionable Sync Verdicts",
              desc: "Use the returned riskScore and severity right inside your login handler to trigger step-up MFA or block suspicious sessions.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="border border-slate-200 bg-[#f8fafc] p-6 space-y-3"
            >
              <item.icon className="w-5 h-5 text-emerald-700" />
              <h3 className="text-lg font-bold text-[#0b0f17]">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Full REST API Specification Reference */}
        <div className="pt-12 border-t border-slate-200 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
              ENDPOINT REFERENCE
            </div>
            <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#0b0f17]">
              POST /api/ingest/login
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Authenticate every request with your domain&apos;s{" "}
              <code className="font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5">
                x-api-key
              </code>{" "}
              header. Only{" "}
              <code className="font-mono text-[#0b0f17] bg-slate-100 px-1.5 py-0.5">
                accountEmail
              </code>{" "}
              is strictly required—IP, city, country, ISP, and device are
              automatically enriched when omitted.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 border border-slate-200 bg-white overflow-x-auto shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Field</th>
                    <th className="py-3.5 px-5">Required</th>
                    <th className="py-3.5 px-5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {[
                    [
                      "accountEmail",
                      "Yes",
                      "The email or identifier of the user who just logged into your domain.",
                    ],
                    [
                      "ipAddress",
                      "Recommended",
                      "End-user IPv4/IPv6 address. Falls back to forwarded request headers if omitted.",
                    ],
                    [
                      "device",
                      "Optional",
                      "User-Agent or device label (e.g. macOS · Chrome 131). Defaults to request User-Agent.",
                    ],
                    [
                      "city / country / isp",
                      "Auto-Resolved",
                      "Automatically resolved server-side from ipAddress if not supplied in the body.",
                    ],
                  ].map(([field, req, desc]) => (
                    <tr key={field} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 font-mono font-bold text-emerald-700">
                        {field}
                      </td>
                      <td className="py-3.5 px-5 font-mono font-semibold text-[#0b0f17]">
                        {req}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-4 border border-slate-200 bg-[#f8fafc] p-6 space-y-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                HTTP Status Codes
              </div>
              <div className="space-y-3 font-mono text-xs">
                {[
                  [
                    "201",
                    "text-emerald-700",
                    "Event scored & stored with verdict",
                  ],
                  [
                    "400",
                    "text-amber-700",
                    "Missing accountEmail in JSON body",
                  ],
                  ["401", "text-red-600", "Missing or invalid x-api-key"],
                  ["403", "text-red-600", "Domain protection is paused"],
                ].map(([code, cls, meaning]) => (
                  <div
                    key={code}
                    className="flex items-start gap-3 border-b border-slate-200 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <span className={`font-bold ${cls}`}>{code}</span>
                    <span className="text-slate-600 font-sans text-xs">
                      {meaning}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
