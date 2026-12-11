import Link from "next/link";
import {
  ArrowUpRight,
  Layers,
  Fingerprint,
  Radar,
  ShieldAlert,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata = {
  title: "Platform & Detection Engine — AccessGuard Domain Security",
  description:
    "Explore AccessGuard's isolated multi-domain perimeters, impossible-travel velocity scoring, and real-time alert triage.",
};

export default async function PlatformPage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-[#08090a] text-[#f4f3ee] selection:bg-[#c8ff2e] selection:text-[#08090a]">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* Page Hero */}
      <section className="border-b border-[#f4f3ee]/10 bg-tactical-lines">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              PLATFORM // DETECTION ENGINE
            </div>
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] leading-[1.03]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Built like an intrusion radar, not a generic log viewer.
            </h1>
            <p className="text-base sm:text-lg text-[#f4f3ee]/65 max-w-2xl leading-relaxed">
              Every authentication event across your secured domains is
              evaluated against historical IP baselines, geographic travel
              physics, and device fingerprints in real time.
            </p>
          </div>

          {/* Animated Radar Shield Graphic */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center border border-[#f4f3ee]/12 bg-[#0b0d10]">
              <div className="absolute inset-4 rounded-full border border-[#c8ff2e]/20" />
              <div className="absolute inset-10 rounded-full border border-[#c8ff2e]/30 border-dashed animate-orbit-slow" />
              <div className="absolute inset-16 rounded-full border border-[#ff4d2e]/35 animate-orbit-reverse" />
              <div
                className="absolute inset-4 rounded-full animate-radar"
                style={{
                  background:
                    "conic-gradient(from 0deg, rgba(200,255,46,0.22) 0deg, transparent 65deg)",
                }}
              />
              <div className="relative z-10 text-center font-mono">
                <Radar className="w-7 h-7 text-[#c8ff2e] mx-auto mb-1.5" />
                <div className="text-xs font-bold text-[#f4f3ee]">ACTIVE</div>
                <div className="text-[10px] text-[#c8ff2e]">PERIMETER</div>
              </div>
              <span className="absolute top-12 right-14 w-2.5 h-2.5 rounded-full bg-[#ff4d2e] shadow-[0_0_12px_#ff4d2e] animate-pulse" />
              <span className="absolute bottom-14 left-14 w-2 h-2 rounded-full bg-[#c8ff2e] shadow-[0_0_10px_#c8ff2e]" />
            </div>
          </div>
        </div>
      </section>

      {/* 12-Col Bento Matrix */}
      <section className="max-w-[1380px] mx-auto border-b border-[#f4f3ee]/10 grid lg:grid-cols-12">
        {/* Left: 4-Domain Isolated Blades */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 border-b lg:border-b-0 lg:border-r border-[#f4f3ee]/10 flex flex-col justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#f4f3ee]/50 mb-3">
              <Layers className="w-3.5 h-3.5 text-[#c8ff2e]" />
              Isolated Multi-Domain Perimeter
            </div>
            <h2
              className="text-2xl sm:text-3xl font-semibold text-[#f4f3ee]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Dedicated security perimeters for every domain.
            </h2>
            <p className="mt-2.5 text-sm text-[#f4f3ee]/60 max-w-xl leading-relaxed">
              Register production web apps, admin panels, or internal gateways.
              Each slot runs with its own revocable API key, sensitivity profile
              (Balanced, Strict, or Paranoid), and instant pause/resume control.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {[
              {
                slot: "SLOT 01",
                host: "app.yourcompany.com",
                mode: "STRICT",
                state: "ARMED",
                alert: false,
              },
              {
                slot: "SLOT 02",
                host: "admin.yourcompany.com",
                mode: "PARANOID",
                state: "1 ALERT",
                alert: true,
              },
              {
                slot: "SLOT 03",
                host: "auth.yourcompany.com",
                mode: "BALANCED",
                state: "ARMED",
                alert: false,
              },
              {
                slot: "SLOT 04",
                host: "Ready to assign...",
                mode: "OPEN SLOT",
                state: "STANDBY",
                alert: false,
                empty: true,
              },
            ].map((s) => (
              <div
                key={s.slot}
                className={`p-4 border font-mono ${
                  s.empty
                    ? "border-dashed border-[#f4f3ee]/20 bg-[#0b0d10]/40"
                    : "border-[#f4f3ee]/12 bg-[#0d0f12]"
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#f4f3ee]/45">{s.slot}</span>
                  <span
                    className={
                      s.alert
                        ? "text-[#ff4d2e] font-bold"
                        : s.empty
                          ? "text-[#f4f3ee]/35"
                          : "text-[#c8ff2e]"
                    }
                  >
                    ● {s.state}
                  </span>
                </div>
                <div
                  className={`mt-2 text-xs truncate ${
                    s.empty ? "text-[#f4f3ee]/35" : "text-[#f4f3ee]"
                  }`}
                >
                  {s.host}
                </div>
                <div className="mt-2 text-[10px] text-[#f4f3ee]/45">
                  SENSITIVITY: {s.mode}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Multi-Factor Risk Scoring */}
        <div className="lg:col-span-5 p-6 sm:p-10 lg:p-14 bg-[#0b0d10] flex flex-col justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#f4f3ee]/50 mb-3">
              <Fingerprint className="w-3.5 h-3.5 text-[#ff4d2e]" />
              Multi-Factor Risk Scoring
            </div>
            <h2
              className="text-2xl sm:text-3xl font-semibold text-[#f4f3ee]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Transparent 0–100 threat telemetry.
            </h2>
            <p className="mt-2.5 text-sm text-[#f4f3ee]/60 leading-relaxed">
              No opaque alerts. Every flagged login surfaces the exact anomaly
              weights so operators can immediately verify safe sessions or flag
              compromised accounts for revocation.
            </p>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {[
              { label: "New Country Origin", weight: "+42 PTS", bar: "w-[84%]" },
              {
                label: "Impossible Geo-Velocity",
                weight: "+28 PTS",
                bar: "w-[68%]",
              },
              {
                label: "Unrecognized IP / ASN",
                weight: "+24 PTS",
                bar: "w-[56%]",
              },
              {
                label: "New Device Fingerprint",
                weight: "+14 PTS",
                bar: "w-[36%]",
              },
            ].map((rule) => (
              <div key={rule.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#f4f3ee]/80">{rule.label}</span>
                  <span className="text-[#ff4d2e]">{rule.weight}</span>
                </div>
                <div className="h-2 bg-[#f4f3ee]/10 w-full overflow-hidden">
                  <div className={`h-full bg-[#ff4d2e] ${rule.bar}`} />
                </div>
              </div>
            ))}
          </div>

          <div className="border border-[#ff4d2e]/30 bg-[#ff4d2e]/10 p-4 flex items-start gap-3 text-xs">
            <ShieldAlert className="w-4 h-4 text-[#ff4d2e] shrink-0 mt-0.5" />
            <span className="text-[#f4f3ee]/80 leading-relaxed">
              Sensitivity multipliers scale scores automatically:{" "}
              <strong className="text-white">Balanced (1.0×)</strong>,{" "}
              <strong className="text-white">Strict (1.15×)</strong>, and{" "}
              <strong className="text-white">Paranoid (1.3×)</strong>.
            </span>
          </div>
        </div>
      </section>

      {/* Severity Thresholds & Sensitivity Modes */}
      <section className="border-b border-[#f4f3ee]/10 bg-[#0b0d10]">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 space-y-14">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
                RISK CLASSIFICATION
              </div>
              <h2
                className="text-3xl font-semibold tracking-[-0.03em] text-[#f4f3ee]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Severity tiers &amp; recommended response.
              </h2>
              <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
                Every login event receives a deterministic 0–99 score mapped to
                four clear severity tiers so your application and security team
                always know how to respond.
              </p>
            </div>

            <div className="lg:col-span-8 border border-[#f4f3ee]/12 bg-[#08090a] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#f4f3ee]/12 font-mono text-[11px] uppercase tracking-wider text-[#f4f3ee]/50">
                    <th className="py-3.5 px-5">Severity</th>
                    <th className="py-3.5 px-5">Score</th>
                    <th className="py-3.5 px-5">Typical Trigger</th>
                    <th className="py-3.5 px-5">Recommended Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f4f3ee]/10 text-xs">
                  {[
                    {
                      sev: "LOW",
                      color: "text-emerald-400",
                      score: "05 – 34",
                      trigger: "Known IP, city, country & device baseline",
                      action: "Allow silently; log to audit trail",
                    },
                    {
                      sev: "MEDIUM",
                      color: "text-cyan-400",
                      score: "35 – 59",
                      trigger: "New city in same country or unfamiliar device",
                      action: "Notify user or review in dashboard",
                    },
                    {
                      sev: "HIGH",
                      color: "text-amber-400",
                      score: "60 – 79",
                      trigger: "Unrecognized IP + foreign country origin",
                      action: "Prompt step-up MFA / operator triage",
                    },
                    {
                      sev: "CRITICAL",
                      color: "text-[#ff4d2e]",
                      score: "80 – 99",
                      trigger: "Impossible travel (< 3h) + rogue IP & device",
                      action: "Block or flag & revoke session immediately",
                    },
                  ].map((row) => (
                    <tr key={row.sev} className="hover:bg-[#f4f3ee]/[0.02]">
                      <td className={`py-4 px-5 font-mono font-bold ${row.color}`}>
                        {row.sev}
                      </td>
                      <td className="py-4 px-5 font-mono text-[#f4f3ee]">
                        {row.score}
                      </td>
                      <td className="py-4 px-5 text-[#f4f3ee]/70">
                        {row.trigger}
                      </td>
                      <td className="py-4 px-5 text-[#f4f3ee]/85">
                        {row.action}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sensitivity Mode & Domain Verification Guide */}
          <div className="grid md:grid-cols-3 gap-5 pt-4 border-t border-[#f4f3ee]/10">
            {[
              {
                mode: "BALANCED · 1.0×",
                best: "Best for consumer apps & mobile users",
                desc: "Minimizes false positives for frequent travelers while still catching foreign-country jumps and impossible travel.",
              },
              {
                mode: "STRICT · 1.15×",
                best: "Best for SaaS workspaces & B2B portals",
                desc: "Elevates unrecognized IPs, new cities, and unfamiliar devices so suspicious logins surface quickly for review.",
              },
              {
                mode: "PARANOID · 1.30×",
                best: "Best for admin panels & internal tools",
                desc: "Flags even first-seen baselines and minor device changes—built for high-privilege staff environments.",
              },
            ].map((m) => (
              <div
                key={m.mode}
                className="border border-[#f4f3ee]/12 bg-[#08090a] p-6 space-y-2.5"
              >
                <div className="font-mono text-xs font-bold text-[#c8ff2e]">
                  {m.mode}
                </div>
                <div className="text-sm font-medium text-[#f4f3ee]">
                  {m.best}
                </div>
                <p className="text-xs text-[#f4f3ee]/55 leading-relaxed">
                  {m.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Step Operational Blueprint */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e] mb-3">
              OPERATIONAL BLUEPRINT
            </div>
            <h2
              className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              From zero visibility to armed perimeter in four steps.
            </h2>
          </div>
          <Link
            href={isAuthenticated ? "/dashboard" : "/signup"}
            className="inline-flex items-center gap-2 bg-[#c8ff2e] text-[#08090a] px-5 py-3 text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#d8ff66] transition-colors shrink-0"
          >
            {isAuthenticated ? "Open Dashboard" : "Launch Portal"}
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[#f4f3ee]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#f4f3ee]/12 bg-[#0b0d10]">
          {[
            {
              num: "01",
              title: "Create Operator Portal",
              body: "Sign up with your work email to provision an encrypted, isolated domain security workspace.",
            },
            {
              num: "02",
              title: "Register Your Domains",
              body: "Register production, admin, or internal hostnames and assign Balanced, Strict, or Paranoid rules.",
            },
            {
              num: "03",
              title: "Connect or Simulate",
              body: "Paste your unique API key into your login hook—or trigger live anomaly tests inside the console.",
            },
            {
              num: "04",
              title: "Triage & Revoke",
              body: "Inspect flagged IPs, cities, and risk scores in real time. Mark safe or flag sessions for revocation.",
            },
          ].map((step) => (
            <div key={step.num} className="p-6 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#c8ff2e] font-bold">STEP {step.num}</span>
                <span className="w-2 h-2 bg-[#f4f3ee]/20" />
              </div>
              <h3
                className="text-lg font-semibold text-[#f4f3ee]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {step.title}
              </h3>
              <p className="text-sm text-[#f4f3ee]/55 leading-relaxed">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
