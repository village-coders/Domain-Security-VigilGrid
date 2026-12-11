import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SecurityFaq } from "@/components/site/SecurityFaq";

export const metadata = {
  title: "Security & Architecture — AccessGuard Domain Security",
  description:
    "Review AccessGuard's zero-trust defense controls, comparison against raw access logs, and technical security briefing.",
};

export default async function SecurityPage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-[#08090a] text-[#f4f3ee] selection:bg-[#c8ff2e] selection:text-[#08090a]">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* Hero + Animated Zero-Trust Orbital Shield */}
      <section className="border-b border-[#f4f3ee]/10 bg-tactical-lines">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              SECURITY // ZERO-TRUST ARCHITECTURE
            </div>
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] leading-[1.03]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Engineered to protect your domains—and itself.
            </h1>
            <p className="text-base sm:text-lg text-[#f4f3ee]/65 max-w-2xl leading-relaxed">
              Every operator session, domain API key, and login anomaly event is
              isolated with strict cryptographic controls and immutable triage
              auditing.
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center border border-[#f4f3ee]/12 bg-[#0b0d10]">
              <div className="absolute inset-5 rounded-full border border-[#c8ff2e]/30 border-dashed animate-orbit-slow" />
              <div className="absolute inset-12 rounded-full border border-[#f4f3ee]/20 animate-orbit-reverse" />
              <div className="relative z-10 flex flex-col items-center gap-2 font-mono">
                <div className="w-14 h-14 border border-[#c8ff2e]/50 bg-[#c8ff2e]/10 flex items-center justify-center">
                  <ShieldCheck className="w-7 h-7 text-[#c8ff2e]" />
                </div>
                <span className="text-xs font-bold text-[#f4f3ee] mt-1">
                  ZERO-TRUST
                </span>
                <span className="text-[10px] text-[#c8ff2e]">
                  HTTP-ONLY · SALTED HASH
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Ledger */}
      <section className="border-b border-[#f4f3ee]/10 max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              TELEMETRY SPECS
            </div>
            <h2
              className="text-3xl font-semibold tracking-[-0.03em] text-[#f4f3ee]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Why teams replace raw server logs with AccessGuard.
            </h2>
            <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
              Standard access logs tell you what happened weeks after a breach.
              AccessGuard scores every authentication event against geo-velocity
              physics as it arrives.
            </p>
            <div className="pt-2">
              <Link
                href={isAuthenticated ? "/dashboard" : "/signup"}
                className="inline-flex items-center gap-2 bg-[#c8ff2e] text-[#08090a] px-5 py-3 text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#d8ff66] transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                {isAuthenticated ? "Open Console" : "Start Securing Domains"}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 border border-[#f4f3ee]/12 bg-[#0b0d10] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#f4f3ee]/12 font-mono text-[11px] uppercase tracking-wider text-[#f4f3ee]/50">
                  <th className="py-4 px-5">Capability</th>
                  <th className="py-4 px-5">Raw Auth Logs</th>
                  <th className="py-4 px-5 text-[#c8ff2e]">AccessGuard Portal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4f3ee]/10 text-sm">
                {[
                  [
                    "Unusual IP & Foreign Country Detection",
                    "Manual grep after incident",
                    "Automatic real-time flagging",
                  ],
                  [
                    "Impossible Travel Velocity Checks",
                    "Not available",
                    "Computed per account & domain",
                  ],
                  [
                    "Multi-Domain Isolation",
                    "Mixed noisy log streams",
                    "Isolated per-domain telemetry & keys",
                  ],
                  [
                    "Alert Triage & Audit Trail",
                    "Ephemeral log rotation",
                    "Persistent encrypted audit ledger",
                  ],
                  [
                    "Live Anomaly Testing",
                    "Complex staging scripts",
                    "1-click built-in simulator",
                  ],
                ].map(([cap, raw, vg]) => (
                  <tr key={cap} className="hover:bg-[#f4f3ee]/[0.02]">
                    <td className="py-4 px-5 font-medium text-[#f4f3ee]">
                      {cap}
                    </td>
                    <td className="py-4 px-5 text-[#f4f3ee]/45 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-[#f4f3ee]/30 shrink-0" />
                        {raw}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-[#c8ff2e] font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#c8ff2e] shrink-0" />
                        {vg}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Data Minimization & Privacy Architecture */}
      <section className="border-b border-[#f4f3ee]/10 bg-[#0b0d10]">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 space-y-10">
          <div className="max-w-2xl space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              PRIVACY &amp; DATA MINIMIZATION
            </div>
            <h2
              className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#f4f3ee]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              We inspect login metadata—never user passwords or secrets.
            </h2>
            <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
              AccessGuard is intentionally designed to evaluate risk without ever
              touching sensitive authentication secrets, session tokens, or
              private application payloads.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                tag: "ZERO CREDENTIAL EXPOSURE",
                title: "Passwords Never Leave Your App",
                body: "Your application completes authentication first and only forwards the account identifier, IP address, and device metadata.",
              },
              {
                tag: "VERIFIED OWNERSHIP",
                title: "DNS TXT & HTML Meta Proofs",
                body: "Prove control of any domain using either a `_accessguard` DNS TXT record or a `<meta name=\"accessguard-verification\">` tag.",
              },
              {
                tag: "HARDENED SESSIONS",
                title: "Signed Edge Operator Cookies",
                body: "Operator accounts are protected by salted bcrypt password hashing, HTTP-only SameSite cookies, and strict security headers.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="border border-[#f4f3ee]/12 bg-[#08090a] p-6 space-y-3"
              >
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#c8ff2e]">
                  {card.tag}
                </div>
                <h3
                  className="text-lg font-semibold text-[#f4f3ee]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {card.title}
                </h3>
                <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Briefing FAQ */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e] mb-3">
              TECHNICAL BRIEFING
            </div>
            <h2
              className="text-3xl font-semibold tracking-[-0.03em] text-[#f4f3ee]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Common questions from security engineers.
            </h2>
          </div>

          <div className="lg:col-span-8">
            <SecurityFaq />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
