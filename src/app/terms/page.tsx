import React from "react";
import Link from "next/link";
import { FileText, ShieldCheck, ArrowRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata = {
  title: "Terms & Conditions — Access Guards Domain Security",
  description:
    "Terms of Service, acceptable use, API key responsibility, and subscription billing terms for Access Guards.",
};

const CLAUSES = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "By creating an Access Guards account, accessing the dashboard, or generating an API key, you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree, you must decline and discontinue use of the platform.",
    ],
  },
  {
    title: "2. Authorized Use of Security Monitoring",
    body: [
      "You represent and warrant that you own or have explicit legal authorization to monitor authentication telemetry for every Admin Console registered under your Access Guards account.",
      "You agree not to misuse the platform to conduct unauthorized surveillance, violate privacy laws, or transmit malicious payloads to our ingestion endpoints.",
    ],
  },
  {
    title: "3. Account Security & API Keys",
    body: [
      "You are responsible for safeguarding your account password, Two-Factor Authentication device, and generated API keys. Any telemetry submitted using a valid API key associated with your account is deemed authorized by you.",
      "If you suspect an API key has been compromised, you must rotate it immediately from the API Keys or Admin Consoles page.",
    ],
  },
  {
    title: "4. Subscriptions, Auto-Renewal & Billing",
    body: [
      "Paid subscription plans (Starter, Pro, Business, and Enterprise) are billed on a recurring Monthly or Yearly basis. Your saved payment method is automatically charged at the start of each renewal period unless you pause auto-renewal beforehand in Payment Methods.",
      "Pausing auto-renewal stops future charges while keeping your paid access active through the remainder of your current billing period.",
    ],
  },
  {
    title: "5. Service Availability & Risk Scoring",
    body: [
      "Access Guards provides automated IP geolocation, impossible-travel detection, and risk scoring to assist your security operations. Anomaly scores are advisory signals and should be used alongside your organization's broader authentication and incident-response controls.",
    ],
  },
  {
    title: "6. Suspension & Termination",
    body: [
      "We reserve the right to suspend or terminate accounts that violate these Terms, abuse API limits, or engage in fraudulent billing activity.",
    ],
  },
  {
    title: "7. Limitation of Liability",
    body: [
      "To the maximum extent permitted by law, Access Guards shall not be liable for indirect, incidental, or consequential damages arising from third-party unauthorized access to your systems or network interruptions outside our reasonable control.",
    ],
  },
];

export default async function TermsPage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white">
      <SiteHeader isAuthenticated={isAuthenticated} />

      <section className="border-b border-slate-200 bg-[#f8fafc]">
        <div className="max-w-[1000px] mx-auto px-6 sm:px-10 py-16 space-y-4">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            <FileText className="w-3.5 h-3.5" />
            SERVICE AGREEMENT
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0b0f17]">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Please review these Terms &amp; Conditions carefully before using
            Access Guards&apos;s security console, telemetry ingestion APIs, and
            subscription services.
          </p>
          <div className="text-xs font-mono text-slate-500 pt-1">
            Effective Date: December 27, 2026 · Version 1.0
          </div>
        </div>
      </section>

      <main className="max-w-[1000px] mx-auto px-6 sm:px-10 py-14 space-y-10">
        {CLAUSES.map((clause) => (
          <section
            key={clause.title}
            className="space-y-3 pb-8 border-b border-slate-200 last:border-b-0"
          >
            <h2 className="text-xl font-bold text-[#0b0f17]">{clause.title}</h2>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              {clause.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </section>
        ))}

        <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div className="text-sm text-slate-700">
              Want to see how we handle and protect your telemetry data?
            </div>
          </div>
          <Link
            href="/privacy"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-emerald-700 hover:text-[#0b0f17] shrink-0"
          >
            Read Privacy Policy
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
