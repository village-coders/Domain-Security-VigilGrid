"use client";

import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import {
  calculateExtraSlotsCharge,
  EXTRA_SLOT_MONTHLY_PRICE,
  PLAN_TIER_ORDER,
  type BillingCycleKey,
  type PlanTierKey,
  type TierPlanBundle,
} from "@/lib/billing-plans";
import { PayPalCardForm } from "@/components/dashboard/PayPalCardForm";
import type {
  PaymentMethodItem,
  SubscriptionInfo,
} from "@/types/dashboard";

interface SubscribePlanModalProps {
  open: boolean;
  consoleHostname?: string;
  tiers: Record<PlanTierKey, TierPlanBundle>;
  savedCards: PaymentMethodItem[];
  extraSlots?: number;
  initialTier?: PlanTierKey;
  initialCycle?: BillingCycleKey;
  onClose: () => void;
  onSubscribed: (subscription: SubscriptionInfo) => void;
}

export function SubscribePlanModal({
  open,
  consoleHostname,
  tiers,
  savedCards,
  extraSlots = 0,
  initialTier = "pro",
  initialCycle = "monthly",
  onClose,
  onSubscribed,
}: SubscribePlanModalProps) {
  const [selectedTier, setSelectedTier] = useState<PlanTierKey>(initialTier);
  const [selectedCycle, setSelectedCycle] =
    useState<BillingCycleKey>(initialCycle);
  const [step, setStep] = useState<"plans" | "card">("plans");
  const [chargingSaved, setChargingSaved] = useState(false);
  const [startingTrial, setStartingTrial] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const bundle = tiers[selectedTier];
  const plan = bundle[selectedCycle];
  const extraCost = calculateExtraSlotsCharge(extraSlots, selectedCycle);
  const totalAmount = Number((plan.amount + extraCost).toFixed(2));
  const defaultCard =
    savedCards.find((c) => c.isDefault) || savedCards[0] || null;

  async function handleStartFreeTrial() {
    setError(null);
    setStartingTrial(true);
    try {
      const res = await fetch("/api/subscriptions/start-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planTier: selectedTier,
          billingCycle: selectedCycle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to start free trial.");
        return;
      }
      onSubscribed(data.subscription);
    } catch {
      setError("Network error while starting free trial.");
    } finally {
      setStartingTrial(false);
    }
  }

  async function handlePayWithSavedCard() {
    if (!defaultCard) return;
    setError(null);
    setChargingSaved(true);
    try {
      const res = await fetch("/api/subscriptions/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethodId: defaultCard.id,
          planTier: selectedTier,
          billingCycle: selectedCycle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete card payment.");
        return;
      }
      onSubscribed(data.subscription);
    } catch {
      setError("Network error while processing payment.");
    } finally {
      setChargingSaved(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div
        className={`w-full ${
          step === "plans" ? "max-w-5xl" : "max-w-md"
        } rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl my-auto transition-all`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0b0f17] flex items-center justify-center text-[#c8ff2e]">
              {step === "plans" ? (
                <KeyRound className="w-4 h-4" />
              ) : (
                <CreditCard className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0b0f17]">
                {step === "plans"
                  ? "Activate a Plan to Generate Your API Key"
                  : `Complete ${bundle.name} Subscription`}
              </h2>
              <p className="text-xs font-mono text-slate-500">
                {step === "plans"
                  ? consoleHostname
                    ? `Connect ${consoleHostname} to your backend with live telemetry`
                    : "Choose a plan to generate live API keys for your admin consoles"
                  : `${plan.name}${
                      extraSlots > 0 ? ` + ${extraSlots} Extra Slot(s)` : ""
                    } · $${totalAmount}/${
                      selectedCycle === "yearly" ? "year" : "month"
                    }`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setStep("plans");
              setError(null);
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === "plans" ? (
            <>
              {/* Monthly / Yearly Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  Your card is saved automatically for seamless renewals. Cancel
                  or pause auto-renew anytime.
                </p>
                <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-100 p-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCycle("monthly")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                      selectedCycle === "monthly"
                        ? "bg-[#0b0f17] text-white"
                        : "text-slate-600 hover:text-[#0b0f17]"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCycle("yearly")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                      selectedCycle === "yearly"
                        ? "bg-[#0b0f17] text-white"
                        : "text-slate-600 hover:text-[#0b0f17]"
                    }`}
                  >
                    Yearly
                  </button>
                </div>
              </div>

              {/* 4 Plan Cards */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {PLAN_TIER_ORDER.map((tierKey) => {
                  const b = tiers[tierKey];
                  const p = b[selectedCycle];
                  const active = selectedTier === tierKey;

                  return (
                    <button
                      key={tierKey}
                      type="button"
                      onClick={() => setSelectedTier(tierKey)}
                      className={`text-left rounded-xl border p-5 flex flex-col justify-between transition-all cursor-pointer ${
                        active
                          ? "border-[#0b0f17] bg-[#0b0f17] text-white shadow-md"
                          : "border-slate-200 bg-slate-50 text-[#0b0f17] hover:border-slate-400"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-mono font-bold uppercase ${
                              active ? "text-[#c8ff2e]" : "text-emerald-700"
                            }`}
                          >
                            {b.name}
                          </span>
                          {b.badge && (
                            <span
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                                active
                                  ? "bg-white/15 text-white"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {b.badge}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
                          <span className="text-3xl font-bold font-mono">
                            ${p.amount}
                          </span>
                          <span
                            className={`text-xs font-mono ${
                              active ? "text-slate-300" : "text-slate-500"
                            }`}
                          >
                            / {selectedCycle === "yearly" ? "year" : "month"}
                          </span>
                        </div>

                        {b.freeTrialDays > 0 && (
                          <div className="mt-2">
                            <span
                              className={`inline-block text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                                active
                                  ? "bg-[#c8ff2e] text-[#0b0f17]"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {b.freeTrialDays}-Day Free Trial
                            </span>
                          </div>
                        )}

                        <p
                          className={`mt-2.5 text-xs leading-snug ${
                            active ? "text-slate-300" : "text-slate-600"
                          }`}
                        >
                          {b.tagline}
                        </p>
                      </div>

                      <ul className="mt-4 pt-3 border-t border-current/10 space-y-1.5 text-[11px]">
                        {b.features.slice(0, 3).map((f) => (
                          <li
                            key={f}
                            className={`flex items-start gap-1.5 ${
                              active ? "text-slate-200" : "text-slate-600"
                            }`}
                          >
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                active ? "text-[#c8ff2e]" : "text-emerald-700"
                              }`}
                            />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <div className="text-xs text-slate-600">
                  Selected:{" "}
                  <strong className="text-[#0b0f17]">{plan.name}</strong>
                  {extraSlots > 0 && (
                    <span>
                      {" "}
                      + {extraSlots} extra{" "}
                      {extraSlots === 1 ? "slot" : "slots"} ($
                      {EXTRA_SLOT_MONTHLY_PRICE}/mo each)
                    </span>
                  )}
                  {defaultCard && (
                    <span>
                      {" "}
                      · Default card{" "}
                      <strong className="font-mono text-[#0b0f17]">
                        {defaultCard.brand} •••• {defaultCard.last4}
                      </strong>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {bundle.freeTrialDays > 0 && (
                    <button
                      type="button"
                      disabled={startingTrial || chargingSaved}
                      onClick={handleStartFreeTrial}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {startingTrial ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          Start {bundle.freeTrialDays}-Day Free Trial ($0 Today)
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  )}

                  {defaultCard ? (
                    <>
                      <button
                        type="button"
                        disabled={chargingSaved || startingTrial}
                        onClick={handlePayWithSavedCard}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {chargingSaved ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            Pay ${totalAmount} &amp; Generate Key
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep("card")}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] cursor-pointer"
                      >
                        Use New Card
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStep("card")}
                      className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        bundle.freeTrialDays > 0
                          ? "border border-slate-300 bg-white text-[#0b0f17] hover:border-[#0b0f17]"
                          : "bg-[#0b0f17] text-white hover:bg-emerald-700"
                      }`}
                    >
                      {bundle.freeTrialDays > 0
                        ? `Pay Now — $${totalAmount}/${
                            selectedCycle === "yearly" ? "yr" : "mo"
                          }`
                        : `Continue to Payment — $${totalAmount}/${
                            selectedCycle === "yearly" ? "yr" : "mo"
                          }`}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep("plans");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0b0f17] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change Plan
              </button>

              <PayPalCardForm
                mode="subscribe"
                planTier={selectedTier}
                billingCycle={selectedCycle}
                submitLabel={`Pay $${totalAmount} & Generate API Key`}
                onSuccess={({ subscription: sub }) => {
                  if (sub) {
                    setStep("plans");
                    onSubscribed(sub);
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
