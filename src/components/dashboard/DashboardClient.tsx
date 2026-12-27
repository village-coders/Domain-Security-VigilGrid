"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  ShieldAlert,
  Receipt,
  Plus,
  LogOut,
  Radar,
  Activity,
  Copy,
  Check,
  Trash2,
  Pause,
  Play,
  Terminal,
  MapPin,
  CheckCircle2,
  Ban,
  Menu,
  X,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
  BookOpen,
  CreditCard,
  Lock,
  Settings,
  KeyRound,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ParticleField } from "@/components/ParticleField";
import { AddDomainModal } from "@/components/dashboard/AddDomainModal";
import { SnippetModal } from "@/components/dashboard/SnippetModal";
import type { BillingCycleKey, BillingPlanConfig } from "@/lib/billing-plans";
import type {
  DomainItem,
  LoginEventItem,
  QuotaInfo,
  SubscriptionInfo,
  UserProfile,
} from "@/types/dashboard";

interface DashboardClientProps {
  user: UserProfile;
  initialDomains: DomainItem[];
  initialEvents: LoginEventItem[];
  initialQuota: QuotaInfo;
  initialSubscription: SubscriptionInfo | null;
  initialPlans: Record<BillingCycleKey, BillingPlanConfig>;
  isAdmin?: boolean;
}

type NavTab = "overview" | "domains" | "alerts";

function formatRelativeTime(iso: string) {
  const diffSec = Math.max(
    1,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function DashboardClient({
  user,
  initialDomains,
  initialEvents,
  initialQuota,
  initialSubscription,
  initialPlans,
  isAdmin = false,
}: DashboardClientProps) {
  const router = useRouter();
  const hasActiveSubscription = Boolean(initialSubscription?.isActive);

  function handleOpenAddDomain() {
    if (!hasActiveSubscription) {
      router.push("/dashboard/payment-methods");
      return;
    }
    setAddModalOpen(true);
  }
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [domains, setDomains] = useState<DomainItem[]>(initialDomains);
  const [events, setEvents] = useState<LoginEventItem[]>(initialEvents);
  const [quota, setQuota] = useState<QuotaInfo>(initialQuota);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [snippetDomain, setSnippetDomain] = useState<DomainItem | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rotatingKeyId, setRotatingKeyId] = useState<string | null>(null);
  const [confirmRotateId, setConfirmRotateId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  const activeMonitorsCount = useMemo(
    () => domains.filter((d) => d.status === "active").length,
    [domains]
  );

  const openHighRiskCount = useMemo(
    () =>
      events.filter(
        (e) =>
          e.status === "open" &&
          (e.severity === "high" || e.severity === "critical")
      ).length,
    [events]
  );

  const totalAnomaliesCount = useMemo(
    () => events.filter((e) => e.isAnomalous).length,
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (severityFilter !== "all" && e.severity !== severityFilter) {
        return false;
      }
      if (domainFilter !== "all" && e.domainId !== domainFilter) {
        return false;
      }
      return true;
    });
  }, [events, severityFilter, domainFilter]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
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
        setEvents((prev) => prev.filter((e) => e.domainId !== domain.id));
        setQuota((prev) => {
          const used = Math.max(0, prev.used - 1);
          return {
            used,
            limit: prev.limit,
            remaining: Math.max(0, prev.limit - used),
          };
        });
        setConfirmDeleteId(null);
        showToast(`Removed ${domain.hostname}. 1 domain slot freed.`);
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function handleUpdateEventStatus(
    eventId: string,
    status: "acknowledged" | "revoked"
  ) {
    const res = await fetch(`/api/events/${eventId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, status } : e))
      );
      showToast(
        status === "acknowledged"
          ? "Login alert marked as verified & acknowledged."
          : "Session flagged & marked for revocation."
      );
    }
  }

  async function handleRotateApiKey(domain: DomainItem) {
    setRotatingKeyId(domain.id);
    try {
      const res = await fetch(`/api/domains/${domain.id}/rotate-key`, {
        method: "POST",
      });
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
        showToast(`Generated new API key for ${domain.hostname}.`);
      }
    } finally {
      setRotatingKeyId(null);
    }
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

  const remainingSlots = Math.max(0, quota.limit - quota.used);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      {/* Subtle Ambient Green Particle Field on Light Canvas */}
      <ParticleField count={34} linkDistance={115} opacity={0.55} theme="light" />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-900 bg-[#0b0f17] px-4 py-3 text-sm text-white shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-[#c8ff2e] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Static Left Sidebar (Crisp White) */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen w-72 shrink-0 flex flex-col justify-between border-r border-slate-200 bg-white p-5 overflow-y-auto transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-7">
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" showTagline />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-1.5">
            {(
              [
                {
                  id: "overview",
                  label: "Command Overview",
                  icon: LayoutDashboard,
                },
                {
                  id: "domains",
                  label: "Secured Domains",
                  icon: Globe,
                  badge: `${quota.used}/${quota.limit}`,
                },
                {
                  id: "alerts",
                  label: "Login Anomaly Feed",
                  icon: ShieldAlert,
                  badge:
                    openHighRiskCount > 0 ? `${openHighRiskCount}` : undefined,
                },
              ] as const
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#0b0f17] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100"
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <item.icon
                      className={`w-4 h-4 ${
                        active ? "text-[#c8ff2e]" : "text-slate-500"
                      }`}
                    />
                    {item.label}
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${
                        item.id === "alerts"
                          ? "bg-red-600 text-white"
                          : active
                            ? "bg-white/15 text-[#c8ff2e]"
                            : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <Link
              href="/dashboard/api-keys"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-slate-500" />
                API Keys
              </span>
            </Link>

            <Link
              href="/dashboard/payment-methods"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <CreditCard className="w-4 h-4 text-slate-500" />
                Payment Methods
              </span>
              {!hasActiveSubscription && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                  PAY
                </span>
              )}
            </Link>

            <Link
              href="/dashboard/invoices"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <Receipt className="w-4 h-4 text-slate-500" />
                Invoices &amp; Billing
              </span>
            </Link>

            <Link
              href="/docs"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-slate-500" />
                Documentation
              </span>
            </Link>

            {isAdmin && (
              <Link
                href="/dashboard/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
              >
                <span className="inline-flex items-center gap-3">
                  <Settings className="w-4 h-4 text-emerald-700" />
                  Admin Panel
                </span>
              </Link>
            )}
          </nav>

          {/* 4-Domain Quota Gauge Card */}
          <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                Domain Quota
              </span>
              <span
                className={`text-xs font-mono font-bold ${
                  quota.used >= quota.limit
                    ? "text-amber-700"
                    : "text-emerald-700"
                }`}
              >
                {quota.used} / {quota.limit} USED
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: quota.limit }).map((_, idx) => {
                const filled = idx < quota.used;
                return (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all ${
                      filled
                        ? quota.used >= quota.limit
                          ? "bg-amber-500"
                          : "bg-emerald-600"
                        : "bg-slate-200"
                    }`}
                  />
                );
              })}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {remainingSlots > 0
                ? `${remainingSlots} security ${
                    remainingSlots === 1 ? "slot" : "slots"
                  } available on your workspace.`
                : "Maximum 4 domains reached. Remove a domain to free a slot."}
            </p>

            <button
              type="button"
              disabled={remainingSlots === 0 && hasActiveSubscription}
              onClick={handleOpenAddDomain}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {hasActiveSubscription ? (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  {remainingSlots > 0 ? "Add Admin Console" : "4 / 4 Limit Reached"}
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  Subscribe to Add Domain
                </>
              )}
            </button>
          </div>
        </div>

        {/* Bottom User Profile & Sign Out */}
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

      {/* Main Content Area (scrolls independently while sidebar stays static) */}
      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto flex flex-col bg-telemetry-grid relative z-10">
        {/* Top Command Header */}
        <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
          <div className="max-w-7xl w-full mx-auto px-5 lg:px-8 h-[68px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:text-[#0b0f17] shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-[#0b0f17] tracking-tight truncate">
                  {activeTab === "overview"
                    ? "Domain Security Center"
                    : activeTab === "domains"
                      ? "Secured Domains"
                      : "Unusual Login Anomaly Feed"}
                </h1>

                <span className="hidden sm:block h-4 w-px bg-slate-300 shrink-0" />

                <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-mono font-bold tracking-wide text-emerald-800 shrink-0">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600" />
                  </span>
                  DEFENSE ACTIVE
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={remainingSlots === 0 && hasActiveSubscription}
                onClick={handleOpenAddDomain}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
              >
                {hasActiveSubscription ? (
                  <>
                    <Plus className="w-4 h-4" />
                    {remainingSlots > 0
                      ? `Add Admin Console (${quota.used}/${quota.limit})`
                      : "Quota Full (4/4)"}
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Subscribe to Add Domain
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Subscription Paywall Banner if not subscribed yet */}
          {!hasActiveSubscription && (
            <section className="rounded-2xl border border-slate-900 bg-[#0b0f17] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#c8ff2e]/15 border border-[#c8ff2e]/40 flex items-center justify-center text-[#c8ff2e] shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#c8ff2e]">
                    SUBSCRIPTION REQUIRED
                  </div>
                  <h2 className="text-base font-bold text-white">
                    Activate a Monthly (${initialPlans.monthly.amount}/mo) or
                    Yearly (${initialPlans.yearly.amount}/yr
                    {initialPlans.yearly.savingsBadge
                      ? ` — ${initialPlans.yearly.savingsBadge}`
                      : ""}
                    ) plan to add domains
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                    Pay securely by credit or debit card. Your card is
                    automatically saved to Payment Methods for seamless
                    automatic renewal.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/payment-methods"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c8ff2e] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-[#0b0f17] hover:bg-white transition-colors shrink-0"
              >
                <CreditCard className="w-4 h-4" />
                Subscribe Now
              </Link>
            </section>
          )}

          {/* KPI Telemetry Strip */}
          <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>SECURED DOMAINS</span>
                <Globe className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#0b0f17] font-mono">
                  {quota.used}
                </span>
                <span className="text-sm font-mono text-slate-500">
                  / {quota.limit} slots
                </span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {Array.from({ length: quota.limit }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full ${
                      i < quota.used ? "bg-emerald-600" : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>ACTIVE SENSORS</span>
                <Radar className="w-4 h-4 text-sky-700" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#0b0f17] font-mono">
                  {activeMonitorsCount}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700">
                  ONLINE
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                Real-time geo-IP &amp; device fingerprinting
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>UNUSUAL LOGINS</span>
                <Activity className="w-4 h-4 text-amber-600" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#0b0f17] font-mono">
                  {totalAnomaliesCount}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  DETECTED
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                Flagged across all registered domains
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>OPEN HIGH-RISK</span>
                <ShieldAlert className="w-4 h-4 text-red-600" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className={`text-3xl font-bold font-mono ${
                    openHighRiskCount > 0 ? "text-red-600" : "text-emerald-700"
                  }`}
                >
                  {openHighRiskCount}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  NEEDS TRIAGE
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                {openHighRiskCount > 0
                  ? "Review & acknowledge or revoke sessions"
                  : "All secured domains look clean"}
              </p>
            </div>
          </section>

          {/* Secured Domains Section */}
          {(activeTab === "overview" || activeTab === "domains") && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#0b0f17]">
                    Secured Domains ({quota.used} / {quota.limit})
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Each domain receives an isolated telemetry API key and
                    geo-velocity anomaly baseline.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {domains.map((domain) => {
                  const isRevealed = Boolean(revealedKeys[domain.id]);
                  const maskedKey = `${domain.apiKey.slice(0, 12)}••••••••••••${domain.apiKey.slice(-4)}`;

                  return (
                    <div
                      key={domain.id}
                      className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-400 transition-all"
                    >
                      {/* Top Row */}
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
                            title={
                              isRevealed ? "Hide API Key" : "Reveal API Key"
                            }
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
                                {rotatingKeyId === domain.id
                                  ? "..."
                                  : "Rotate"}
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

                      {/* Actions Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSnippetDomain(domain)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <Terminal className="w-3.5 h-3.5" />
                            Integrate
                          </button>
                        </div>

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
                              title="Remove domain"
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

                {/* Available Empty Slot Cards up to 4 */}
                {Array.from({ length: remainingSlots }).map((_, idx) => (
                  <button
                    key={`empty-slot-${idx}`}
                    type="button"
                    onClick={handleOpenAddDomain}
                    className="group min-h-[196px] rounded-2xl border-2 border-dashed border-slate-300 bg-white/70 hover:bg-emerald-50/50 hover:border-emerald-600 p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 group-hover:border-emerald-500 group-hover:bg-emerald-50 flex items-center justify-center text-slate-500 group-hover:text-emerald-700 transition-colors">
                      {hasActiveSubscription ? (
                        <Plus className="w-5 h-5" />
                      ) : (
                        <Lock className="w-5 h-5" />
                      )}
                    </div>
                    <div className="mt-3 text-sm font-bold text-[#0b0f17]">
                      {hasActiveSubscription
                        ? `Add Admin Console — Slot ${quota.used + idx + 1} of ${quota.limit}`
                        : "Subscribe to Unlock Domain Slot"}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 max-w-xs">
                      Register a hostname to protect against unusual IP
                      addresses &amp; location anomalies.
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Unusual Login Activity Feed */}
          {(activeTab === "overview" || activeTab === "alerts") && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#0b0f17]">
                    Unusual Login &amp; Geo-IP Telemetry
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Real-time log of logins flagged for unrecognized IP
                    addresses, foreign locations, or impossible travel.
                  </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={domainFilter}
                    onChange={(e) => setDomainFilter(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  >
                    <option value="all">All Domains</option>
                    {domains.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.hostname}
                      </option>
                    ))}
                  </select>

                  <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  >
                    <option value="all">All Severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              {filteredEvents.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mx-auto">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-[#0b0f17]">
                    No unusual login alerts recorded yet
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {domains.length === 0
                      ? "Add your first domain above to start receiving real-time IP and geo-location login telemetry."
                      : "Connect the webhook snippet from any secured domain card above to start receiving live login anomaly alerts."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredEvents.map((ev) => {
                    const severityStyle =
                      ev.severity === "critical"
                        ? "bg-red-50 text-red-700 border-red-300"
                        : ev.severity === "high"
                          ? "bg-amber-50 text-amber-800 border-amber-300"
                          : ev.severity === "medium"
                            ? "bg-sky-50 text-sky-800 border-sky-300"
                            : "bg-emerald-50 text-emerald-800 border-emerald-300";

                    return (
                      <div
                        key={ev.id}
                        className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md border ${severityStyle}`}
                            >
                              {ev.severity} · Risk {ev.riskScore}
                            </span>
                            <span className="font-mono text-xs text-[#0b0f17] font-bold">
                              {ev.accountEmail}
                            </span>
                            <span className="text-slate-400">on</span>
                            <span className="font-mono text-xs font-bold text-emerald-700">
                              {ev.hostname}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              · {formatRelativeTime(ev.createdAt)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-mono">
                            <span className="text-[#0b0f17] font-semibold">
                              IP: {ev.ipAddress}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                              {ev.city}, {ev.country} ({ev.countryCode})
                            </span>
                            <span>{ev.isp}</span>
                            <span className="text-slate-500">{ev.device}</span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {ev.reasons.map((reason, idx) => (
                              <span
                                key={idx}
                                className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] text-slate-700 font-medium"
                              >
                                {reason}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Triage Actions */}
                        <div className="flex items-center gap-2 shrink-0">
                          {ev.status === "open" ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateEventStatus(ev.id, "acknowledged")
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Mark Safe
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateEventStatus(ev.id, "revoked")
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                Flag &amp; Revoke
                              </button>
                            </>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-mono font-bold uppercase border ${
                                ev.status === "acknowledged"
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                  : "border-red-300 bg-red-50 text-red-700"
                              }`}
                            >
                              {ev.status === "acknowledged" ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <Ban className="w-3.5 h-3.5" />
                              )}
                              {ev.status}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* Modals */}
      <AddDomainModal
        open={addModalOpen}
        quota={quota}
        onClose={() => setAddModalOpen(false)}
        onCreated={(newDomain, nextQuota) => {
          setDomains((prev) => [newDomain, ...prev]);
          setQuota(nextQuota);
          showToast(`Added ${newDomain.hostname} to active domain security.`);
        }}
      />

      <SnippetModal
        domain={snippetDomain}
        onClose={() => setSnippetDomain(null)}
        onKeyRotated={(updated) => {
          setDomains((prev) =>
            prev.map((d) => (d.id === updated.id ? updated : d))
          );
          setSnippetDomain(updated);
          showToast(`Generated new API key for ${updated.hostname}.`);
        }}
      />
    </div>
  );
}
