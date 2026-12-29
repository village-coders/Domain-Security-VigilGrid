import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, ArrowRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata = {
  title: "Privacy Policy — Access Guards Domain Security",
  description:
    "How Access Guards collects, processes, protects, and retains account and login security telemetry data.",
};

const SECTIONS = [
  {
    id: "information-collected",
    title: "1. Information We Collect",
    body: [
      "Account Information: When you register an Access Guards workspace, we collect your name, work email address, organization name, and hashed authentication credentials.",
      "Security Telemetry: When your backend sends login events via your Admin Console API key, we process the login account email, source IP address, resolved city/country/ISP metadata, device or browser user-agent, and computed anomaly risk score.",
      "Billing Information: Payment card details are collected and vaulted directly through our PCI-DSS Level 1 payment processor. Access Guards never stores full card numbers or CVV codes—only non-sensitive card brand, last 4 digits, expiration date, and vault references for recurring billing.",
    ],
  },
  {
    id: "how-we-use",
    title: "2. How We Use Your Data",
    body: [
      "Deliver real-time login anomaly detection, impossible-travel scoring, unrecognized IP alerting, and session triage inside your dashboard.",
      "Send transactional security emails including signup verification codes, sign-in security alerts (with IP, location, and device), and password reset links.",
      "Process subscription billing, generate invoices, and maintain service availability, fraud prevention, and audit integrity.",
    ],
  },
  {
    id: "security-and-encryption",
    title: "3. Security & Encryption",
    body: [
      "All API and portal traffic is encrypted in transit using 256-bit TLS. Passwords are protected using salted cryptographic hashing, and operator sessions use HTTP-only signed tokens.",
      "Each Admin Console receives an isolated API key that can be rotated at any time from your dashboard, immediately revoking the prior credential.",
      "Optional Two-Factor Authentication (2FA) via TOTP authenticator apps is available to all users in Account Settings.",
    ],
  },
  {
    id: "data-retention",
    title: "4. Data Retention & Deletion",
    body: [
      "Login anomaly telemetry and audit logs are retained according to your active subscription plan (30 days on Starter, 1 year on Pro, or custom retention on Enterprise).",
      "Removing an Admin Console deletes its associated API key and stops further ingestion immediately. You may request full account deletion at any time by contacting our security team.",
    ],
  },
  {
    id: "cookies",
    title: "5. Essential Cookies",
    body: [
      "Access Guards uses strictly necessary HTTP-only session cookies to keep you signed in and protect against cross-site request forgery. We do not sell your personal information or use invasive third-party advertising trackers.",
    ],
  },
  {
    id: "your-rights",
    title: "6. Your Privacy Rights",
    body: [
      "Depending on your jurisdiction (including GDPR and CCPA), you have the right to access, correct, export, or delete your personal data, and to configure or disable optional email notifications from your Account Settings.",
    ],
  },
  {
    id: "contact",
    title: "7. Contact Us",
    body: [
      "For privacy inquiries, data access requests, or security disclosures, contact privacy@accessguard.io.",
    ],
  },
];

export default async function PrivacyPolicyPage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white">
      <SiteHeader isAuthenticated={isAuthenticated} />

      <section className="border-b border-slate-200 bg-[#f8fafc]">
        <div className="max-w-[1000px] mx-auto px-6 sm:px-10 py-16 space-y-4">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            <Lock className="w-3.5 h-3.5" />
            LEGAL &amp; DATA PROTECTION
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0b0f17]">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Access Guards is built to protect your infrastructure and your
            users&apos; trust. This policy explains what information we collect,
            how we safeguard it, and the controls available to you.
          </p>
          <div className="text-xs font-mono text-slate-500 pt-1">
            Effective Date: December 27, 2026 · Version 1.0
          </div>
        </div>
      </section>

      <main className="max-w-[1000px] mx-auto px-6 sm:px-10 py-14 space-y-10">
        {SECTIONS.map((sec) => (
          <section
            key={sec.id}
            id={sec.id}
            className="space-y-3 pb-8 border-b border-slate-200 last:border-b-0"
          >
            <h2 className="text-xl font-bold text-[#0b0f17]">{sec.title}</h2>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              {sec.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </section>
        ))}

        <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div className="text-sm text-slate-700">
              Looking for our service agreement and acceptable use rules?
            </div>
          </div>
          <Link
            href="/terms"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-emerald-700 hover:text-[#0b0f17] shrink-0"
          >
            Read Terms &amp; Conditions
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
