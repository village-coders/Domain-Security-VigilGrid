"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Copy,
  Check,
  Trash2,
  Pause,
  Play,
  Terminal,
  CheckCircle2,
  Menu,
  Eye,
  EyeOff,
  RefreshCw,
  KeyRound,
} from "lucide-react";
import { ParticleField } from "@/components/ParticleField";
import { ClientSidebar } from "@/components/dashboard/ClientSidebar";
import { AddDomainModal } from "@/components/dashboard/AddDomainModal";
import { SnippetModal } from "@/components/dashboard/SnippetModal";
import { SubscribePlanModal } from "@/components/dashboard/SubscribePlanModal";
import type { PlanTierKey, TierPlanBundle } from "@/lib/billing-plans";
import type {
  DomainItem,
  PaymentMethodItem,
  QuotaInfo,
  UserProfile,
} from "@/types/dashboard";

interface ConsolesClientProps {
  user: UserProfile;
  initialDomains: DomainItem[];
  initialQuota: QuotaInfo;
  openAlertsCount: number;
  hasActiveSubscription: boolean;
  initialTiers: Record<PlanTierKey, TierPlanBundle>;
  initialPaymentMethods: PaymentMethodItem[];
}

export function ConsolesClient({
  user,
  initialDomains,
  initialQuota,
  openAlertsCount,
  hasActiveSubscription: initialHasSub,
  initialTiers,
  initialPaymentMethods,
}: ConsolesClientProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [domains, setDomains] = useState<DomainItem[]>(initialDomains);
  const [quota, setQuota] = useState<QuotaInfo>(initialQuota);
  const [hasActiveSubscription, setHasActiveSubscription] =
    useState(initialHasSub);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [snippetDomain, setSnippetDomain] = useState<DomainItem | null>(null);
  const [subscribeTarget, setSubscribeTarget] = useState<DomainItem | null>(
    null
  );

  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rotatingKeyId, setRotatingKeyId] = useState<string | null>(null);
  const [confirmRotateId, setConfirmRotateId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const remainingSlots = Math.max(0, quota.limit - quota.used);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  async function handleToggleStatus(domain: DomainItem) {
    const nextStatus = domain.status === "active" ? "paused" : "active";
    const res = await fetch(`/api/domains/${domain.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setDomains((prev) =>
        prev.map((d) => (d.id === domain.id ? data.domain : d))
      );
      showToast(
        `${domain.hostname} protection ${
          nextStatus === "active" ? "resumed" : "paused"
        }.`
      );
    }
  }

  async function handleDeleteDomain(domain: DomainItem) {
    setDeletingId(domain.id);
    try {
      const res = await fetch(`/api/domains/${domain.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDomains((prev) => prev.filter((d) => d.id !== domain.id));
        setQuota((prev) => {
          const used = Math.max(0, prev.used - 1);
          return {
            used,
            limit: prev.limit,
            remaining: Math.max(0, prev.limit - used),
          };
        });
        setConfirmDeleteId(null);
        showToast(`Removed ${domain.hostname}. 1 admin console slot freed.`);
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function generateKeyForConsole(domain: DomainItem) {
    setRotatingKeyId(domain.id);
    try {
      const res = await fetch(`/api/domains/${domain.id}/rotate-key`, {
        method: "POST",
      });
      if (res.status === 402) {
        setSubscribeTarget(domain);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setDomains((prev) =>
          prev.map((d) => (d.id === domain.id ? data.domain : d))
        );
        if (snippetDomain?.id === domain.id) {
          setSnippetDomain(data.domain);
        }
        setRevealedKeys((prev) => ({ ...prev, [domain.id]: true }));
        setConfirmRotateId(null);
        showToast(`Generated API key for ${domain.hostname}.`);
      }
    } finally {
      setRotatingKeyId(null);
    }
  }

  async function handleRotateApiKey(domain: DomainItem) {
    if (!hasActiveSubscription) {
      setSubscribeTarget(domain);
      return;
    }
    await generateKeyForConsole(domain);
  }

  async function copyApiKey(domain: DomainItem) {
    try {
      await navigator.clipboard.writeText(domain.apiKey);
      setCopiedId(domain.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      <ParticleField count={30} linkDistance={115} opacity={0.45} theme="light" />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-900 bg-[#0b0f17] px-4 py-3 text-sm text-white shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-[#c8ff2e] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <ClientSidebar
        user={user}
        quota={quota}
        openAlertsCount={openAlertsCount}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto flex flex-col bg-telemetry-grid relative z-10">
        <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
          <div className="max-w-7xl w-full mx-auto px-5 lg:px-8 h-[68px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3 min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-[#0b0f17] tracking-tight truncate">
                  Admin Consoles
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span className="hidden sm:inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-mono font-bold text-slate-700">
                  {quota.used} / {quota.limit} SLOTS USED
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={remainingSlots === 0}
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {remainingSlots > 0
                ? `Add Admin Console (${quota.used}/${quota.limit})`
                : "Quota Full (4/4)"}
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#0b0f17]">
              Registered Admin Consoles ({quota.used} / {quota.limit})
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Add your admin consoles, adjust anomaly sensitivity, and connect
              login telemetry to your backend.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {domains.map((domain) => {
              const hasApiKey = Boolean(domain.apiKey);
              const isRevealed = Boolean(revealedKeys[domain.id]);
              const maskedKey = hasApiKey
                ? `${domain.apiKey.slice(0, 12)}••••••••••••${domain.apiKey.slice(-4)}`
                : "";

              return (
                <div
                  key={domain.id}
                  className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-400 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            domain.status === "active"
                              ? "bg-emerald-600"
                              : "bg-slate-400"
                          }`}
                        />
                        <h3 className="font-mono text-sm sm:text-base font-bold text-[#0b0f17] truncate">
                          {domain.hostname}
                        </h3>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-slate-700 font-semibold">
                          {domain.label}
                        </span>
                        <span className="rounded-md bg-sky-50 border border-sky-200 px-2 py-0.5 text-sky-800 font-semibold uppercase">
                          {domain.environment}
                        </span>
                        <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-800 font-semibold uppercase">
                          {domain.sensitivity}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase ${
                          domain.status === "active"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {domain.status}
                      </span>
                      <div className="text-[11px] font-mono text-slate-500 mt-1.5">
                        {domain.alertCount}{" "}
                        {domain.alertCount === 1 ? "alert" : "alerts"}
                      </div>
                    </div>
                  </div>

                  {/* API Key Row */}
                  {hasApiKey ? (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-700 font-medium truncate">
                        {isRevealed ? domain.apiKey : maskedKey}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedKeys((prev) => ({
                              ...prev,
                              [domain.id]: !prev[domain.id],
                            }))
                          }
                          title={isRevealed ? "Hide API Key" : "Reveal API Key"}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 transition-colors cursor-pointer"
                        >
                          {isRevealed ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyApiKey(domain)}
                          title="Copy API Key"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
                        >
                          {copiedId === domain.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {confirmRotateId === domain.id ? (
                          <div className="inline-flex items-center gap-1 ml-1">
                            <button
                              type="button"
                              disabled={rotatingKeyId === domain.id}
                              onClick={() => handleRotateApiKey(domain)}
                              className="rounded-md bg-amber-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-amber-700 cursor-pointer"
                            >
                              {rotatingKeyId === domain.id ? "..." : "Rotate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRotateId(null)}
                              className="rounded-md bg-slate-200 px-1.5 py-1 text-[10px] text-slate-700 hover:bg-slate-300 cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRotateId(domain.id)}
                            title="Generate new API key"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <KeyRound className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        API key not generated yet
                      </span>
                      <button
                        type="button"
                        disabled={rotatingKeyId === domain.id}
                        onClick={() => handleRotateApiKey(domain)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b0f17] px-3 py-1.5 text-[11px] font-mono font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                      >
                        <KeyRound className="w-3 h-3 text-[#c8ff2e]" />
                        {rotatingKeyId === domain.id
                          ? "Generating..."
                          : "Generate API Key"}
                      </button>
                    </div>
                  )}

                  {/* Actions Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setSnippetDomain(domain)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      Integrate
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(domain)}
                        title={
                          domain.status === "active"
                            ? "Pause protection"
                            : "Resume protection"
                        }
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        {domain.status === "active" ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {confirmDeleteId === domain.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={deletingId === domain.id}
                            onClick={() => handleDeleteDomain(domain)}
                            className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
                          >
                            {deletingId === domain.id ? "..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(domain.id)}
                          title="Remove admin console"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:border-red-300 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Available Empty Slot Cards */}
            {Array.from({ length: remainingSlots }).map((_, idx) => (
              <button
                key={`empty-slot-${idx}`}
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="group min-h-[196px] rounded-2xl border-2 border-dashed border-slate-300 bg-white/70 hover:bg-emerald-50/50 hover:border-emerald-600 p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 group-hover:border-emerald-500 group-hover:bg-emerald-50 flex items-center justify-center text-slate-500 group-hover:text-emerald-700 transition-colors">
                  <Plus className="w-5 h-5" />
                </div>
                <div className="mt-3 text-sm font-bold text-[#0b0f17]">
                  Add Admin Console — Slot {quota.used + idx + 1} of{" "}
                  {quota.limit}
                </div>
                <p className="mt-1 text-xs text-slate-500 max-w-xs">
                  Register an admin console to monitor unusual IP addresses
                  &amp; location anomalies.
                </p>
              </button>
            ))}
          </div>
        </main>
      </div>

      <AddDomainModal
        open={addModalOpen}
        quota={quota}
        onClose={() => setAddModalOpen(false)}
        onCreated={(newDomain, nextQuota) => {
          setDomains((prev) => [newDomain, ...prev]);
          setQuota(nextQuota);
          showToast(`Added ${newDomain.hostname} as an admin console.`);
        }}
      />

      <SnippetModal
        domain={snippetDomain}
        hasActiveSubscription={hasActiveSubscription}
        onClose={() => setSnippetDomain(null)}
        onRequireSubscription={(d) => {
          setSnippetDomain(null);
          setSubscribeTarget(d);
        }}
        onKeyRotated={(updated) => {
          setDomains((prev) =>
            prev.map((d) => (d.id === updated.id ? updated : d))
          );
          setSnippetDomain(updated);
          showToast(`Generated API key for ${updated.hostname}.`);
        }}
      />

      <SubscribePlanModal
        open={Boolean(subscribeTarget)}
        consoleHostname={subscribeTarget?.hostname}
        tiers={initialTiers}
        savedCards={initialPaymentMethods}
        onClose={() => setSubscribeTarget(null)}
        onSubscribed={async () => {
          const target = subscribeTarget;
          setHasActiveSubscription(true);
          setSubscribeTarget(null);
          if (target) {
            await generateKeyForConsole(target);
          }
          router.refresh();
        }}
      />
    </div>
  );
}
