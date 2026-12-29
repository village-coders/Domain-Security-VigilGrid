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
  title: "Security & Architecture — Access Guards Domain Security",
  description:
    "Review Access Guards's zero-trust defense controls, comparison against raw access logs, and technical security briefing.",
};

export default async function SecurityPage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* Hero + High-Contrast Orbital Shield */}
      <section className="border-b border-slate-200 bg-tactical-lines">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
              SECURITY // ZERO-TRUST ARCHITECTURE
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-[#0b0f17]">
              Engineered to protect your domains—and itself.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Every operator session, domain API key, and login anomaly event is
              isolated with strict cryptographic controls and immutable triage
              auditing.
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center border border-slate-900 bg-[#0b0f17] shadow-xl">
              <div className="absolute inset-5 rounded-full border border-[#c8ff2e]/35 border-dashed animate-orbit-slow" />
              <div className="absolute inset-12 rounded-full border border-slate-600 animate-orbit-reverse" />
              <div className="relative z-10 flex flex-col items-center gap-2 font-mono">
                <div className="w-14 h-14 border border-[#c8ff2e]/50 bg-[#c8ff2e]/10 flex items-center justify-center">
                  <ShieldCheck className="w-7 h-7 text-[#c8ff2e]" />
                </div>
                <span className="text-xs font-bold text-white mt-1">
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
      <section className="border-b border-slate-200 max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
              TELEMETRY SPECS
            </div>
            <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#0b0f17]">
              Why teams replace raw server logs with Access Guards.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Standard access logs tell you what happened weeks after a breach.
              Access Guards scores every authentication event against geo-velocity
              physics as it arrives.
            </p>
            <div className="pt-2">
              <Link
                href={isAuthenticated ? "/dashboard" : "/signup"}
                className="inline-flex items-center gap-2 bg-[#0b0f17] text-white px-5 py-3 text-xs font-mono font-bold uppercase tracking-wider hover:bg-emerald-700 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                {isAuthenticated ? "Open Console" : "Start Securing Domains"}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 border border-slate-200 bg-white overflow-x-auto shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-4 px-5">Capability</th>
                  <th className="py-4 px-5">Raw Auth Logs</th>
                  <th className="py-4 px-5 text-emerald-700">
                    Access Guards Portal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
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
                    "API Key Lifecycle Control",
                    "Static shared secrets",
                    "1-click per-domain key rotation",
                  ],
                ].map(([cap, raw, ag]) => (
                  <tr key={cap} className="hover:bg-slate-50">
                    <td className="py-4 px-5 font-bold text-[#0b0f17]">
                      {cap}
                    </td>
                    <td className="py-4 px-5 text-slate-500 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {raw}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-emerald-700 font-mono font-semibold text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {ag}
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
      <section className="border-b border-slate-200 bg-[#f6f8fa]">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 space-y-10">
          <div className="max-w-2xl space-y-3">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
              PRIVACY &amp; DATA MINIMIZATION
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0b0f17]">
              We inspect login metadata—never user passwords or secrets.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Access Guards is intentionally designed to evaluate risk without
              ever touching sensitive authentication secrets, session tokens, or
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
                tag: "KEY ISOLATION",
                title: "Instant Per-Domain Key Rotation",
                body: "Generate a fresh `ag_live` key for any domain in one click, immediately invalidating compromised credentials.",
              },
              {
                tag: "HARDENED SESSIONS",
                title: "Signed Edge Operator Cookies",
                body: "Operator accounts are protected by salted bcrypt password hashing, HTTP-only SameSite cookies, and strict security headers.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="border border-slate-200 bg-white p-6 space-y-3 shadow-xs"
              >
                <div className="font-mono text-[10px] font-bold tracking-[0.18em] text-emerald-700">
                  {card.tag}
                </div>
                <h3 className="text-lg font-bold text-[#0b0f17]">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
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
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700 mb-3">
              TECHNICAL BRIEFING
            </div>
            <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#0b0f17]">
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
