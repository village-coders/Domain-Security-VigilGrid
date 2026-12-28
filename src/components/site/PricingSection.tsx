"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { ScrollReveal } from "@/components/site/ScrollReveal";
import {
  BillingCycleKey,
  PLAN_TIER_ORDER,
  PlanTierKey,
  TierPlanBundle,
} from "@/lib/billing-plans";

interface PricingSectionProps {
  tiers: Record<PlanTierKey, TierPlanBundle>;
  isAuthenticated: boolean;
  compact?: boolean;
}

export function PricingSection({
  tiers,
  isAuthenticated,
  compact = false,
}: PricingSectionProps) {
  const [cycle, setCycle] = useState<BillingCycleKey>("monthly");

  const proYearlyBadge = tiers.pro.yearly.savingsBadge;

  return (
    <section
      id="pricing"
      className={
        compact
          ? "border-b border-slate-200 bg-white"
          : "border-b border-slate-200 bg-[#f8fafc]"
      }
    >
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        {/* Header + Cycle Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              SUBSCRIPTION PLANS
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-[#0b0f17] leading-[1.06]">
              Security plans built for every stage.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Choose the protection tier that matches your infrastructure. Switch
              between monthly or discounted annual billing anytime.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-3 shrink-0">
            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setCycle("monthly")}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  cycle === "monthly"
                    ? "bg-[#0b0f17] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0b0f17]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setCycle("yearly")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  cycle === "yearly"
                    ? "bg-[#0b0f17] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0b0f17]"
                }`}
              >
                Yearly
                {proYearlyBadge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      cycle === "yearly"
                        ? "bg-[#c8ff2e] text-[#0b0f17]"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    SAVE
                  </span>
                )}
              </button>
            </div>
            {compact && (
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 hover:text-[#0b0f17] transition-colors"
              >
                Compare all plan features
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* 4 Plan Cards */}
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {PLAN_TIER_ORDER.map((tierKey, idx) => {
            const bundle = tiers[tierKey];
            const plan = bundle[cycle];
            const isHighlighted = Boolean(bundle.highlighted);
            const ctaHref = isAuthenticated
              ? `/dashboard/api-keys?plan=${tierKey}&cycle=${cycle}&checkout=1`
              : `/signup?plan=${tierKey}&cycle=${cycle}`;

            return (
              <ScrollReveal
                key={tierKey}
                direction="up"
                delayMs={idx * 90}
                className="flex"
              >
                <div
                  className={`w-full rounded-2xl border p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 ${
                    isHighlighted
                      ? "border-[#0b0f17] bg-[#0b0f17] text-white shadow-xl lg:-translate-y-1"
                      : "border-slate-200 bg-white text-[#0b0f17] shadow-xs hover:border-slate-400 hover:shadow-md"
                  }`}
                >
                <div className="space-y-6">
                  {/* Top Title + Badge */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-mono font-bold uppercase tracking-[0.16em] ${
                          isHighlighted ? "text-[#c8ff2e]" : "text-emerald-700"
                        }`}
                      >
                        {bundle.name}
                      </span>
                      {bundle.badge && (
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                            isHighlighted
                              ? "bg-[#c8ff2e] text-[#0b0f17]"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {bundle.badge}
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-sm leading-relaxed ${
                        isHighlighted ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {bundle.tagline}
                    </p>
                  </div>

                  {/* Price Display */}
                  <div
                    className={`pb-6 border-b ${
                      isHighlighted ? "border-slate-800" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-4xl sm:text-5xl font-bold font-mono tracking-tight">
                        ${plan.amount}
                      </span>
                      <span
                        className={`text-xs font-mono ${
                          isHighlighted ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        / {cycle === "yearly" ? "year" : "month"}
                      </span>
                      {cycle === "yearly" && plan.originalAmount && (
                        <span className="text-xs font-mono line-through text-slate-400 ml-1">
                          ${plan.originalAmount}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 min-h-[22px]">
                      {cycle === "yearly" && plan.monthlyEquivalent ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-mono ${
                              isHighlighted
                                ? "text-slate-300"
                                : "text-slate-600"
                            }`}
                          >
                            ${plan.monthlyEquivalent}/mo billed annually
                          </span>
                          {plan.savingsBadge && (
                            <span
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                                isHighlighted
                                  ? "bg-emerald-500/20 text-[#c8ff2e] border border-emerald-500/30"
                                  : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              }`}
                            >
                              {plan.savingsBadge}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span
                          className={`text-xs font-mono ${
                            isHighlighted ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          Auto-renews monthly · Cancel anytime
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Features List */}
                  <ul className="space-y-3">
                    {bundle.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm leading-snug"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isHighlighted
                              ? "text-[#c8ff2e]"
                              : "text-emerald-700"
                          }`}
                        />
                        <span
                          className={
                            isHighlighted ? "text-slate-200" : "text-slate-700"
                          }
                        >
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <div className="pt-8">
                  <Link
                    href={ctaHref}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.14em] transition-all ${
                      isHighlighted
                        ? "bg-[#c8ff2e] text-[#0b0f17] hover:bg-white"
                        : "bg-[#0b0f17] text-white hover:bg-emerald-700"
                    }`}
                  >
                    {isAuthenticated ? `Choose ${bundle.name}` : bundle.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
