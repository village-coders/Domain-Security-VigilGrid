"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  ShieldAlert,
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
  Zap,
  MapPin,
  CheckCircle2,
  Ban,
  Menu,
  X,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ParticleField } from "@/components/ParticleField";
import { AddDomainModal } from "@/components/dashboard/AddDomainModal";
import { SnippetModal } from "@/components/dashboard/SnippetModal";
import { VerifyDomainModal } from "@/components/dashboard/VerifyDomainModal";
import type {
  DomainItem,
  LoginEventItem,
  QuotaInfo,
  UserProfile,
} from "@/types/dashboard";

interface DashboardClientProps {
  user: UserProfile;
  initialDomains: DomainItem[];
  initialEvents: LoginEventItem[];
  initialQuota: QuotaInfo;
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
}: DashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [domains, setDomains] = useState<DomainItem[]>(initialDomains);
  const [events, setEvents] = useState<LoginEventItem[]>(initialEvents);
  const [quota, setQuota] = useState<QuotaInfo>(initialQuota);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [snippetDomain, setSnippetDomain] = useState<DomainItem | null>(null);
  const [verifyDomain, setVerifyDomain] = useState<DomainItem | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [simulatingId, setSimulatingId] = useState<string | null>(null);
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

  async function handleSimulateLogin(domain: DomainItem) {
    setSimulatingId(domain.id);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainId: domain.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setEvents((prev) => [data.event, ...prev]);
        setDomains((prev) =>
          prev.map((d) =>
            d.id === domain.id
              ? {
                  ...d,
                  alertCount: d.alertCount + (data.event.isAnomalous ? 1 : 0),
                  lastEventAt: data.event.createdAt,
                }
              : d
          )
        );
        showToast(
          `Flagged ${data.event.severity.toUpperCase()} login from ${data.event.city}, ${data.event.country} (${data.event.ipAddress})`
        );
      }
    } finally {
      setSimulatingId(null);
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
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#05070c] text-slate-200 flex relative">
      {/* Ambient Green Particle Field behind dark dashboard canvas */}
      <ParticleField count={42} linkDistance={120} opacity={0.75} />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-slate-950/95 px-4 py-3 text-sm text-emerald-200 shadow-2xl backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Static Left Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen w-72 shrink-0 flex flex-col justify-between border-r border-slate-800/80 bg-[#070a12]/95 backdrop-blur-xl p-5 overflow-y-auto transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-7">
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" showTagline />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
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
                  badge: openHighRiskCount > 0 ? `${openHighRiskCount}` : undefined,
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
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-emerald-500/12 text-emerald-300 border border-emerald-500/25"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-md ${
                        item.id === "alerts"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* 4-Domain Quota Gauge Card */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Domain Quota
              </span>
              <span
                className={`text-xs font-mono font-semibold ${
                  quota.used >= quota.limit
                    ? "text-amber-400"
                    : "text-emerald-400"
                }`}
              >
                {quota.used} / {quota.limit} USED
              </span>
            </div>

            {/* 4 Segmented Slots */}
            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: quota.limit }).map((_, idx) => {
                const filled = idx < quota.used;
                return (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all ${
                      filled
                        ? quota.used >= quota.limit
                          ? "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                          : "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                        : "bg-slate-800"
                    }`}
                  />
                );
              })}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {remainingSlots > 0
                ? `${remainingSlots} security ${
                    remainingSlots === 1 ? "slot" : "slots"
                  } available on your workspace.`
                : "Maximum 4 domains reached. Remove a domain to free a slot."}
            </p>

            <button
              type="button"
              disabled={remainingSlots === 0}
              onClick={() => setAddModalOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {remainingSlots > 0 ? "Add New Domain" : "4 / 4 Limit Reached"}
            </button>
          </div>
        </div>

        {/* Bottom User Profile & Sign Out */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/25 to-cyan-500/20 border border-emerald-500/30 flex items-center justify-center text-xs font-mono font-bold text-emerald-300">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">
                {user.name}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {user.organization || user.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 hover:text-rose-300 hover:border-rose-500/35 hover:bg-rose-500/10 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area (scrolls independently while sidebar stays static) */}
      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto flex flex-col bg-telemetry-grid relative z-10">
        {/* Top Command Header */}
        <header className="sticky top-0 z-30 shrink-0 border-b border-slate-800/80 bg-[#05070c]/85 backdrop-blur-xl">
          <div className="max-w-7xl w-full mx-auto px-5 lg:px-8 h-[68px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-white shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 min-w-0">
                <h1
                  className="text-base sm:text-lg font-semibold text-white tracking-tight truncate"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {activeTab === "overview"
                    ? "Domain Security Center"
                    : activeTab === "domains"
                      ? "Secured Domains"
                      : "Unusual Login Anomaly Feed"}
                </h1>

                <span className="hidden sm:block h-4 w-px bg-slate-800 shrink-0" />

                <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-mono tracking-wide text-emerald-300 shrink-0">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                  </span>
                  DEFENSE ACTIVE
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={remainingSlots === 0}
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(16,185,129,0.22)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {remainingSlots > 0
                  ? `Add Domain (${quota.used}/${quota.limit})`
                  : "Quota Full (4/4)"}
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* KPI Telemetry Strip */}
          <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>SECURED DOMAINS</span>
                <Globe className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className="text-3xl font-semibold text-white font-mono"
                  style={{ fontFamily: "var(--font-display)" }}
                >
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
                      i < quota.used ? "bg-emerald-400" : "bg-slate-800"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>ACTIVE SENSORS</span>
                <Radar className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className="text-3xl font-semibold text-white font-mono"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {activeMonitorsCount}
                </span>
                <span className="text-xs font-mono text-cyan-400">ONLINE</span>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                Real-time geo-IP &amp; device fingerprinting
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>UNUSUAL LOGINS</span>
                <Activity className="w-4 h-4 text-amber-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className="text-3xl font-semibold text-white font-mono"
                  style={{ fontFamily: "var(--font-display)" }}
                >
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
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>OPEN HIGH-RISK</span>
                <ShieldAlert className="w-4 h-4 text-rose-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className={`text-3xl font-semibold font-mono ${
                    openHighRiskCount > 0 ? "text-rose-400" : "text-emerald-400"
                  }`}
                  style={{ fontFamily: "var(--font-display)" }}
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

          {/* Monitored Domains Section */}
          {(activeTab === "overview" || activeTab === "domains") && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    className="text-lg font-semibold text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Secured Domains ({quota.used} / {quota.limit})
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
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
                      className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700/90 transition-all"
                    >
                      {/* Top Row */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                domain.status === "active"
                                  ? "bg-emerald-400 shadow-[0_0_10px_#10b981]"
                                  : "bg-slate-500"
                              }`}
                            />
                            <h3 className="font-mono text-sm sm:text-base font-semibold text-white truncate">
                              {domain.hostname}
                            </h3>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono">
                            <span className="rounded-md bg-slate-800/90 border border-slate-700/70 px-2 py-0.5 text-slate-300">
                              {domain.label}
                            </span>
                            <span className="rounded-md bg-cyan-500/10 border border-cyan-500/25 px-2 py-0.5 text-cyan-300 uppercase">
                              {domain.environment}
                            </span>
                            <span className="rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-emerald-300 uppercase">
                              {domain.sensitivity}
                            </span>
                            <button
                              type="button"
                              onClick={() => setVerifyDomain(domain)}
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 uppercase transition-colors cursor-pointer ${
                                domain.verified
                                  ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25"
                                  : "bg-amber-500/10 border-amber-500/35 text-amber-300 hover:bg-amber-500/20"
                              }`}
                            >
                              <ShieldCheck className="w-3 h-3" />
                              {domain.verified ? "Verified" : "Unverified"}
                            </button>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-mono uppercase ${
                              domain.status === "active"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : "bg-slate-800 text-slate-400 border border-slate-700"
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
                      <div className="rounded-xl bg-slate-950/80 border border-slate-800/80 px-3 py-2 flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-slate-300 truncate">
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
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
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
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-300 hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            {copiedId === domain.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Actions Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/70">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={simulatingId === domain.id}
                            onClick={() => handleSimulateLogin(domain)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/12 border border-amber-500/30 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            {simulatingId === domain.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Zap className="w-3.5 h-3.5" />
                            )}
                            Simulate Unusual Login
                          </button>

                          <button
                            type="button"
                            onClick={() => setVerifyDomain(domain)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              domain.verified
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20"
                                : "bg-cyan-500/12 border-cyan-500/35 text-cyan-300 hover:bg-cyan-500/20"
                            }`}
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {domain.verified ? "Verified" : "Verify Ownership"}
                          </button>

                          <button
                            type="button"
                            onClick={() => setSnippetDomain(domain)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 border border-slate-700/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300 transition-colors cursor-pointer"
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
                            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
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
                                className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
                              >
                                {deletingId === domain.id ? "..." : "Confirm"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(domain.id)}
                              title="Remove domain"
                              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/35 hover:bg-rose-500/10 transition-colors cursor-pointer"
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
                    onClick={() => setAddModalOpen(true)}
                    className="group min-h-[196px] rounded-2xl border border-dashed border-slate-700/80 bg-slate-950/40 hover:bg-emerald-500/[0.04] hover:border-emerald-500/45 p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-xl border border-slate-800 bg-slate-900/90 group-hover:border-emerald-500/40 group-hover:bg-emerald-500/10 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 transition-colors">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div className="mt-3 text-sm font-medium text-slate-200 group-hover:text-white">
                      Add Domain — Slot {quota.used + idx + 1} of {quota.limit}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 max-w-xs">
                      Register a hostname to protect against unusual IP addresses &amp;
                      location anomalies.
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
                  <h2
                    className="text-lg font-semibold text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Unusual Login &amp; Geo-IP Telemetry
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time log of logins flagged for unrecognized IP
                    addresses, foreign locations, or impossible travel.
                  </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={domainFilter}
                    onChange={(e) => setDomainFilter(e.target.value)}
                    className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-1.5 text-xs font-mono text-slate-200 focus:border-emerald-500/60 focus:outline-none"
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
                    className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-1.5 text-xs font-mono text-slate-200 focus:border-emerald-500/60 focus:outline-none"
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
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mx-auto">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-medium text-white">
                    No unusual login alerts recorded yet
                  </h3>
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    {domains.length === 0
                      ? "Add your first domain above to start receiving real-time IP and geo-location login telemetry."
                      : "Click “Simulate Unusual Login” on any secured domain card above to test live anomaly detection, or connect the webhook snippet."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredEvents.map((ev) => {
                    const severityStyle =
                      ev.severity === "critical"
                        ? "bg-rose-500/15 text-rose-300 border-rose-500/35"
                        : ev.severity === "high"
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                          : ev.severity === "medium"
                            ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/35"
                            : "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";

                    return (
                      <div
                        key={ev.id}
                        className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md border ${severityStyle}`}
                            >
                              {ev.severity} · Risk {ev.riskScore}
                            </span>
                            <span className="font-mono text-xs text-white font-medium">
                              {ev.accountEmail}
                            </span>
                            <span className="text-slate-600">on</span>
                            <span className="font-mono text-xs text-emerald-300">
                              {ev.hostname}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              · {formatRelativeTime(ev.createdAt)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 font-mono">
                            <span className="text-slate-200">
                              IP: {ev.ipAddress}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                              {ev.city}, {ev.country} ({ev.countryCode})
                            </span>
                            <span>{ev.isp}</span>
                            <span className="text-slate-500">{ev.device}</span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {ev.reasons.map((reason, idx) => (
                              <span
                                key={idx}
                                className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 text-[11px] text-slate-300"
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
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Mark Safe
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateEventStatus(ev.id, "revoked")
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                Flag &amp; Revoke
                              </button>
                            </>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-mono uppercase border ${
                                ev.status === "acknowledged"
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                  : "border-rose-500/30 bg-rose-500/10 text-rose-300"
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
      />

      <VerifyDomainModal
        domain={verifyDomain}
        onClose={() => setVerifyDomain(null)}
        onVerified={(updated) => {
          setDomains((prev) =>
            prev.map((d) => (d.id === updated.id ? updated : d))
          );
          setVerifyDomain(updated);
          showToast(`${updated.hostname} ownership verified.`);
        }}
      />
    </div>
  );
}
