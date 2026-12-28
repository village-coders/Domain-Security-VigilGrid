"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  ShieldAlert,
  KeyRound,
  CreditCard,
  Receipt,
  BookOpen,
  Settings,
  LifeBuoy,
  LogOut,
  Eye,
  EyeOff,
  Copy,
  Check,
  RefreshCw,
  Terminal,
  Menu,
  X,
  CheckCircle2,
  Plus,
  Lock,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ParticleField } from "@/components/ParticleField";
import { SnippetModal } from "@/components/dashboard/SnippetModal";
import { SubscribePlanModal } from "@/components/dashboard/SubscribePlanModal";
import type {
  BillingCycleKey,
  PlanTierKey,
  TierPlanBundle,
} from "@/lib/billing-plans";
import type {
  DomainItem,
  PaymentMethodItem,
  QuotaInfo,
  UserProfile,
} from "@/types/dashboard";

interface ApiKeysClientProps {
  user: UserProfile;
  quota: QuotaInfo;
  initialDomains: DomainItem[];
  initialTiers: Record<PlanTierKey, TierPlanBundle>;
  initialPaymentMethods: PaymentMethodItem[];
  hasActiveSubscription: boolean;
  initialPlanTier?: PlanTierKey;
  initialBillingCycle?: BillingCycleKey;
  openCheckoutOnLoad?: boolean;
  isAdmin?: boolean;
}

export function ApiKeysClient({
  user,
  quota,
  initialDomains,
  initialTiers,
  initialPaymentMethods,
  hasActiveSubscription: initialHasSub,
  initialPlanTier = "pro",
  initialBillingCycle = "monthly",
  openCheckoutOnLoad = false,
  isAdmin = false,
}: ApiKeysClientProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [domains, setDomains] = useState<DomainItem[]>(initialDomains);
  const [hasActiveSubscription, setHasActiveSubscription] =
    useState(initialHasSub);
  const [subscribeModalOpen, setSubscribeModalOpen] =
    useState(openCheckoutOnLoad);
  const [subscribeTarget, setSubscribeTarget] = useState<DomainItem | null>(
    null
  );
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmRotateId, setConfirmRotateId] = useState<string | null>(null);
  const [rotatingId, setRotatingId] = useState<string | null>(null);
  const [snippetDomain, setSnippetDomain] = useState<DomainItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleCopy(domain: DomainItem) {
    try {
      await navigator.clipboard.writeText(domain.apiKey);
      setCopiedId(domain.id);
      setTimeout(() => setCopiedId(null), 1600);
      showToast(`Copied API key for ${domain.hostname}.`);
    } catch {
      // ignore
    }
  }

  async function generateKeyForConsole(domain: DomainItem) {
    setRotatingId(domain.id);
    try {
      const res = await fetch(`/api/domains/${domain.id}/rotate-key`, {
        method: "POST",
      });
      if (res.status === 402) {
        setSubscribeTarget(domain);
        setSubscribeModalOpen(true);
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
        setRevealed((prev) => ({ ...prev, [domain.id]: true }));
        setConfirmRotateId(null);
        showToast(`Generated API key for ${domain.hostname}.`);
      }
    } finally {
      setRotatingId(null);
    }
  }

  async function handleRotateKey(domain: DomainItem) {
    if (!hasActiveSubscription) {
      setSubscribeTarget(domain);
      setSubscribeModalOpen(true);
      return;
    }
    await generateKeyForConsole(domain);
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      <ParticleField count={28} linkDistance={115} opacity={0.45} theme="light" />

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

      {/* Static Left Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen w-72 shrink-0 flex flex-col justify-between border-r border-slate-200 bg-white p-5 overflow-y-auto transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-7">
          <div className="flex items-center justify-between">
            <Link href="/" target="_blank" rel="noopener noreferrer">
              <BrandLogo size="sm" showTagline />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            <Link
              href="/dashboard"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <LayoutDashboard className="w-4 h-4 text-slate-500" />
                Command Center
              </span>
            </Link>
            <Link
              href="/dashboard/consoles"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <Globe className="w-4 h-4 text-slate-500" />
                Admin Consoles
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">
                {quota.used}/{quota.limit}
              </span>
            </Link>
            <Link
              href="/dashboard/anomalies"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <ShieldAlert className="w-4 h-4 text-slate-500" />
                Login Anomaly Feed
              </span>
            </Link>
            <div className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold bg-[#0b0f17] text-white shadow-xs">
              <span className="inline-flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-[#c8ff2e]" />
                API Keys
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/15 text-[#c8ff2e]">
                {domains.length}
              </span>
            </div>
            <Link
              href="/dashboard/payment-methods"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <CreditCard className="w-4 h-4 text-slate-500" />
                Payment Methods
              </span>
            </Link>
            <Link
              href="/dashboard/invoices"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <Receipt className="w-4 h-4 text-slate-500" />
                Invoices &amp; Billing
              </span>
            </Link>
            <Link
              href="/dashboard/support"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <LifeBuoy className="w-4 h-4 text-slate-500" />
                Support Tickets
              </span>
            </Link>
            <Link
              href="/dashboard/settings"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <Settings className="w-4 h-4 text-slate-500" />
                Account Settings
              </span>
            </Link>
            <Link
              href="/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-slate-500" />
                Documentation
              </span>
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 rounded-xl bg-[#0b0f17] flex items-center justify-center text-xs font-mono font-bold text-[#c8ff2e]">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#0b0f17] truncate">
                {user.name}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {user.organization || user.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:text-red-700 hover:border-red-300 hover:bg-red-50 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto flex flex-col bg-telemetry-grid relative z-10">
        <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
          <div className="max-w-7xl w-full mx-auto px-5 lg:px-8 h-[68px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3">
                <h1 className="text-base sm:text-lg font-bold text-[#0b0f17] tracking-tight">
                  API Keys
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-800">
                  PER-CONSOLE CREDENTIALS
                </span>
              </div>
            </div>

            <Link
              href="/docs#live-tester"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <Terminal className="w-4 h-4" />
              Open Live API Tester
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-5xl w-full mx-auto space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
              AUTHENTICATION HEADER
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pass your admin console&apos;s secret{" "}
              <code className="font-mono font-bold text-[#0b0f17] bg-slate-100 px-1.5 py-0.5 rounded">
                ag_live_...
              </code>{" "}
              key in the{" "}
              <code className="font-mono font-bold text-[#0b0f17] bg-slate-100 px-1.5 py-0.5 rounded">
                x-api-key
              </code>{" "}
              header when calling{" "}
              <code className="font-mono text-emerald-800">
                POST /api/ingest/login
              </code>
              . Rotating a key immediately revokes the previous one.
            </p>
          </div>

          {domains.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto">
                <KeyRound className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#0b0f17]">
                  No admin consoles added yet
                </h2>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Add your first admin console from the dashboard, then generate
                  its API key here.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700"
              >
                <Plus className="w-4 h-4" />
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {domains.map((domain) => {
                const hasApiKey = Boolean(domain.apiKey);
                const isShown = Boolean(revealed[domain.id]);
                const masked = hasApiKey
                  ? `${domain.apiKey.slice(0, 12)}••••••••••••••••${domain.apiKey.slice(-4)}`
                  : "";

                return (
                  <div
                    key={domain.id}
                    className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              domain.status === "active"
                                ? "bg-emerald-600"
                                : "bg-slate-400"
                            }`}
                          />
                          <h2 className="font-mono text-base font-bold text-[#0b0f17]">
                            {domain.hostname}
                          </h2>
                          <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-slate-700">
                            {domain.environment}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Created{" "}
                          {new Date(domain.createdAt).toLocaleDateString()} ·
                          Status:{" "}
                          <strong className="uppercase">{domain.status}</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSnippetDomain(domain)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] cursor-pointer"
                        >
                          <Terminal className="w-3.5 h-3.5" />
                          Integration Snippet
                        </button>

                        {hasApiKey ? (
                          confirmRotateId === domain.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={rotatingId === domain.id}
                                onClick={() => handleRotateKey(domain)}
                                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                              >
                                {rotatingId === domain.id
                                  ? "Generating..."
                                  : "Confirm New Key"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRotateId(null)}
                                className="rounded-lg bg-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRotateId(domain.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              Generate New Key
                            </button>
                          )
                        ) : (
                          <button
                            type="button"
                            disabled={rotatingId === domain.id}
                            onClick={() => handleRotateKey(domain)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b0f17] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-[#c8ff2e]" />
                            {rotatingId === domain.id
                              ? "Generating..."
                              : "Generate API Key"}
                          </button>
                        )}
                      </div>
                    </div>

                    {hasApiKey ? (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between gap-3">
                        <code className="font-mono text-xs sm:text-sm font-semibold text-emerald-800 break-all">
                          {isShown ? domain.apiKey : masked}
                        </code>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealed((prev) => ({
                                ...prev,
                                [domain.id]: !prev[domain.id],
                              }))
                            }
                            title={isShown ? "Hide key" : "Reveal key"}
                            className="p-2 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 cursor-pointer"
                          >
                            {isShown ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(domain)}
                            title="Copy API key"
                            className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-slate-200/70 cursor-pointer"
                          >
                            {copiedId === domain.id ? (
                              <Check className="w-4 h-4 text-emerald-700" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <KeyRound className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          No API key generated yet. Click{" "}
                          <strong className="text-[#0b0f17]">
                            Generate API Key
                          </strong>{" "}
                          above to issue a live key for your backend.
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      <SnippetModal
        domain={snippetDomain}
        hasActiveSubscription={hasActiveSubscription}
        onClose={() => setSnippetDomain(null)}
        onRequireSubscription={(d) => {
          setSnippetDomain(null);
          setSubscribeTarget(d);
          setSubscribeModalOpen(true);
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
        open={subscribeModalOpen}
        consoleHostname={subscribeTarget?.hostname}
        tiers={initialTiers}
        savedCards={initialPaymentMethods}
        extraSlots={quota.extraSlots || 0}
        initialTier={initialPlanTier}
        initialCycle={initialBillingCycle}
        onClose={() => {
          setSubscribeModalOpen(false);
          setSubscribeTarget(null);
        }}
        onSubscribed={async () => {
          const target = subscribeTarget;
          setHasActiveSubscription(true);
          setSubscribeModalOpen(false);
          setSubscribeTarget(null);
          if (target) {
            await generateKeyForConsole(target);
          } else {
            showToast(
              "Subscription activated! You can now generate API keys."
            );
          }
          router.refresh();
        }}
      />
    </div>
  );
}
