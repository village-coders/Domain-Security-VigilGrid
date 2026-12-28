"use client";

import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  Layers,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  PLAN_TIER_ORDER,
  type PlanTierKey,
  type TierPlanBundle,
} from "@/lib/billing-plans";
import type { QuotaInfo } from "@/types/dashboard";

interface SelectPackageModalProps {
  open: boolean;
  tiers: Record<PlanTierKey, TierPlanBundle>;
  onClose: () => void;
  onSelected: (tier: PlanTierKey, quota: QuotaInfo) => void;
}

export function SelectPackageModal({
  open,
  tiers,
  onClose,
  onSelected,
}: SelectPackageModalProps) {
  const [selectedTier, setSelectedTier] = useState<PlanTierKey>("pro");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleConfirm() {
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/account/select-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planTier: selectedTier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to select package.");
        setSaving(false);
        return;
      }
      setSaving(false);
      onSelected(selectedTier, data.quota);
    } catch {
      setError("Network error while saving package selection.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-5xl rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0b0f17] flex items-center justify-center text-[#c8ff2e]">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0b0f17]">
                Choose Your Admin Console Package
              </h2>
              <p className="text-xs font-mono text-slate-500">
                Select a package to set your Admin Console slot capacity — no
                payment required now
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLAN_TIER_ORDER.map((tierKey) => {
              const bundle = tiers[tierKey];
              const active = selectedTier === tierKey;

              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setSelectedTier(tierKey)}
                  className={`text-left rounded-2xl border p-5 flex flex-col justify-between transition-all cursor-pointer ${
                    active
                      ? "border-[#0b0f17] bg-[#0b0f17] text-white shadow-lg"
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
                        {bundle.name}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${
                          active
                            ? "bg-[#c8ff2e] text-[#0b0f17]"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {bundle.slotLimit}{" "}
                        {bundle.slotLimit === 1 ? "SLOT" : "SLOTS"}
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-bold font-mono">
                        ${bundle.monthly.amount}
                      </span>
                      <span
                        className={`text-xs font-mono ${
                          active ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        / month
                      </span>
                    </div>

                    <p
                      className={`mt-2.5 text-xs leading-snug ${
                        active ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {bundle.tagline}
                    </p>
                  </div>

                  <ul className="mt-4 pt-3 border-t border-current/10 space-y-1.5 text-[11px]">
                    <li
                      className={`flex items-start gap-1.5 font-bold ${
                        active ? "text-[#c8ff2e]" : "text-emerald-800"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        Up to {bundle.slotLimit} Admin{" "}
                        {bundle.slotLimit === 1 ? "Console" : "Consoles"}{" "}
                        included
                      </span>
                    </li>
                    {bundle.features.slice(0, 3).map((f) => (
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <div className="text-xs text-slate-600">
              Selected:{" "}
              <strong className="text-[#0b0f17]">
                {tiers[selectedTier].name} ({tiers[selectedTier].slotLimit}{" "}
                {tiers[selectedTier].slotLimit === 1 ? "slot" : "slots"})
              </strong>{" "}
              · You can add extra slots anytime (+$19/mo each).
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Setting Package...
                </>
              ) : (
                <>
                  Continue with {tiers[selectedTier].name}
                  <ArrowRight className="w-3.5 h-3.5 text-[#c8ff2e]" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
