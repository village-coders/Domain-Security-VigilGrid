import React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Minus, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PricingSection } from "@/components/site/PricingSection";

export const dynamic = "force-dynamic";

const COMPARISON_ROWS: Array<{
  feature: string;
  starter: string | boolean;
  pro: string | boolean;
  business: string | boolean;
  enterprise: string | boolean;
}> = [
  {
    feature: "Admin Console Slots Included",
    starter: "1 Slot",
    pro: "2 Slots",
    business: "4 Slots",
    enterprise: "6 Slots",
  },
  {
    feature: "Real-Time IP & Country Anomaly Detection",
    starter: true,
    pro: true,
    business: true,
    enterprise: true,
  },
  {
    feature: "Impossible-Travel Geo-Velocity Scoring",
    starter: true,
    pro: true,
    business: true,
    enterprise: true,
  },
  {
    feature: "Per-Console Wrong-Login Block Threshold",
    starter: true,
    pro: true,
    business: true,
    enterprise: true,
  },
  {
    feature: "Isolated Per-Console API Key Rotation",
    starter: true,
    pro: true,
    business: true,
    enterprise: true,
  },
  {
    feature: "Tor Exit, VPN & Cloud ASN Detection",
    starter: false,
    pro: true,
    business: true,
    enterprise: true,
  },
  {
    feature: "Paranoid & Strict Sensitivity Profiles",
    starter: false,
    pro: true,
    business: true,
    enterprise: true,
  },
  {
    feature: "One-Click Session Revocation & Triage",
    starter: false,
    pro: true,
    business: true,
    enterprise: true,
  },
  {
    feature: "Encrypted Audit Ledger Retention",
    starter: "30 Days",
    pro: "1 Year",
    business: "2 Years",
    enterprise: "Unlimited",
  },
  {
    feature: "Webhook & SIEM Alert Routing",
    starter: "Email Only",
    pro: "Webhooks",
    business: "Priority SIEM",
    enterprise: "Custom Pipelines",
  },
  {
    feature: "Custom Risk Weights & Geo-Fence Rules",
    starter: false,
    pro: false,
    business: true,
    enterprise: true,
  },
  {
    feature: "Dedicated Onboarding & SLA Support",
    starter: "Standard",
    pro: "Priority",
    business: "Priority Desk",
    enterprise: "24/7 Dedicated",
  },
];

const BILLING_FAQS = [
  {
    q: "Can I switch between Monthly and Yearly billing later?",
    a: "Yes. You can switch your plan tier or billing cycle directly from Payment Methods in your dashboard at any time.",
  },
  {
    q: "How does yearly billing work?",
    a: "Choosing annual billing lets you pay once per year (12 months upfront) for uninterrupted Admin Console protection with a single consolidated invoice.",
  },
  {
    q: "Are my payment details stored securely?",
    a: "Card details are encrypted over 256-bit TLS and stored in a PCI-DSS Level 1 card vault so automatic renewals work without exposing raw card numbers.",
  },
  {
    q: "Can I pause automatic renewal?",
    a: "Yes. You can pause or resume auto-renew with one click inside Payment Methods, and your protection stays active through the end of your paid period.",
  },
];

function renderCell(value: string | boolean) {
  if (value === true) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
        <Check className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex items-center justify-center text-slate-300">
        <Minus className="w-4 h-4" />
      </span>
    );
  }
  return <span className="font-mono text-xs font-bold text-[#0b0f17]">{value}</span>;
}

export default async function PricingPage() {
  const [session, billing] = await Promise.all([
    getSession(),
    getLiveBillingSettings(),
  ]);
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* Pricing Cards Section */}
      <PricingSection tiers={billing.tiers} isAuthenticated={isAuthenticated} />

      {/* Full Feature Comparison Matrix */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 border-b border-slate-200">
        <div className="max-w-2xl space-y-2 mb-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            <ShieldCheck className="w-3.5 h-3.5" />
            PLAN MATRIX
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0b0f17]">
            Side-by-side capability breakdown.
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-mono text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-4 px-6 w-[38%]">Capability</th>
                  <th className="py-4 px-4 text-center">
                    <div className="text-[#0b0f17] font-bold">Starter</div>
                    <div className="text-[11px] text-slate-500 font-normal mt-0.5">
                      ${billing.tiers.starter.monthly.amount}/mo
                    </div>
                  </th>
                  <th className="py-4 px-4 text-center bg-[#0b0f17] text-white">
                    <div className="text-[#c8ff2e] font-bold">Pro</div>
                    <div className="text-[11px] text-slate-300 font-normal mt-0.5">
                      ${billing.tiers.pro.monthly.amount}/mo
                    </div>
                  </th>
                  <th className="py-4 px-4 text-center">
                    <div className="text-[#0b0f17] font-bold">Business</div>
                    <div className="text-[11px] text-slate-500 font-normal mt-0.5">
                      ${billing.tiers.business.monthly.amount}/mo
                    </div>
                  </th>
                  <th className="py-4 px-4 text-center">
                    <div className="text-[#0b0f17] font-bold">Enterprise</div>
                    <div className="text-[11px] text-slate-500 font-normal mt-0.5">
                      ${billing.tiers.enterprise.monthly.amount}/mo
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6 font-medium text-[#0b0f17]">
                      {row.feature}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {renderCell(row.starter)}
                    </td>
                    <td className="py-4 px-4 text-center bg-emerald-50/35">
                      {renderCell(row.pro)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {renderCell(row.business)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {renderCell(row.enterprise)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50/90 border-t border-slate-200">
                  <td className="py-4 px-6 text-xs font-mono font-bold uppercase text-slate-500">
                    Add Extra Admin Console Slots Anytime (+$19/mo)
                  </td>
                  {(["starter", "pro", "business", "enterprise"] as const).map(
                    (tierKey) => (
                      <td key={tierKey} className="py-4 px-4 text-center">
                        <Link
                          href={
                            isAuthenticated
                              ? `/dashboard/api-keys?plan=${tierKey}&cycle=monthly&checkout=1`
                              : `/signup?plan=${tierKey}&cycle=monthly`
                          }
                          className={`inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-[11px] font-mono font-bold uppercase transition-colors ${
                            tierKey === "pro"
                              ? "bg-[#0b0f17] text-[#c8ff2e] hover:bg-emerald-700 hover:text-white"
                              : "border border-slate-300 bg-white text-[#0b0f17] hover:border-[#0b0f17]"
                          }`}
                        >
                          Choose {billing.tiers[tierKey].name}
                        </Link>
                      </td>
                    )
                  )}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Billing FAQ */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
              BILLING FAQ
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b0f17]">
              Common questions on plans &amp; renewals.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every plan includes instant activation, automatic encrypted
              invoices, and full access to the Access Guards security console.
            </p>
          </div>

          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-5">
            {BILLING_FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 space-y-2.5"
              >
                <h3 className="text-base font-bold text-[#0b0f17]">{item.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#0b0f17] text-white">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              READY TO PROTECT YOUR DOMAINS?
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Deploy Access Guards in under two minutes.
            </h2>
          </div>
          <Link
            href={isAuthenticated ? "/dashboard/payment-methods" : "/signup"}
            className="inline-flex items-center gap-2 bg-[#c8ff2e] text-[#0b0f17] px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.15em] hover:bg-white transition-colors shrink-0"
          >
            {isAuthenticated ? "Manage Subscription" : "Create Portal Account"}
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
