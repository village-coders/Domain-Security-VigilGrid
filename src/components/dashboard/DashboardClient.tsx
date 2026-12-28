"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Globe,
  ShieldAlert,
  Plus,
  Radar,
  Activity,
  MapPin,
  Menu,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  CreditCard,
  Receipt,
} from "lucide-react";
import { ParticleField } from "@/components/ParticleField";
import { ClientSidebar } from "@/components/dashboard/ClientSidebar";
import type {
  DomainItem,
  LoginEventItem,
  QuotaInfo,
  UserProfile,
} from "@/types/dashboard";

interface DashboardClientProps {
  user: UserProfile;
  initialDomains: DomainItem[];
  recentEvents: LoginEventItem[];
  initialQuota: QuotaInfo;
  totalAnomalies: number;
  openHighRiskCount: number;
}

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
  recentEvents,
  initialQuota,
  totalAnomalies,
  openHighRiskCount,
}: DashboardClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeMonitorsCount = useMemo(
    () => initialDomains.filter((d) => d.status === "active").length,
    [initialDomains]
  );

  const apiKeysActiveCount = useMemo(
    () => initialDomains.filter((d) => Boolean(d.apiKey)).length,
    [initialDomains]
  );

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      <ParticleField count={34} linkDistance={115} opacity={0.55} theme="light" />

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <ClientSidebar
        user={user}
        quota={initialQuota}
        openAlertsCount={openHighRiskCount}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Overview Content */}
      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto flex flex-col bg-telemetry-grid relative z-10">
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
                  Command Overview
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

            <Link
              href="/dashboard/consoles"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Manage Admin Consoles
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* KPI Telemetry Strip */}
          <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <Link
              href="/dashboard/consoles"
              className="glass-panel rounded-2xl p-5 hover:border-slate-400 transition-all block"
            >
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>ADMIN CONSOLES</span>
                <Globe className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#0b0f17] font-mono">
                  {initialQuota.used}
                </span>
                <span className="text-sm font-mono text-slate-500">
                  / {initialQuota.limit > 0 ? initialQuota.limit : 1}{" "}
                  {(initialQuota.limit > 0 ? initialQuota.limit : 1) === 1
                    ? "slot"
                    : "slots"}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{
                    width:
                      initialQuota.limit > 0
                        ? `${Math.min(100, Math.round((initialQuota.used / initialQuota.limit) * 100))}%`
                        : "0%",
                  }}
                />
              </div>
            </Link>

            <Link
              href="/dashboard/api-keys"
              className="glass-panel rounded-2xl p-5 hover:border-slate-400 transition-all block"
            >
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
                {apiKeysActiveCount} of {initialDomains.length} consoles with
                live API keys
              </p>
            </Link>

            <Link
              href="/dashboard/anomalies"
              className="glass-panel rounded-2xl p-5 hover:border-slate-400 transition-all block"
            >
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>UNUSUAL LOGINS</span>
                <Activity className="w-4 h-4 text-amber-600" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#0b0f17] font-mono">
                  {totalAnomalies}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  DETECTED
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                Flagged across all registered admin consoles
              </p>
            </Link>

            <Link
              href="/dashboard/anomalies"
              className="glass-panel rounded-2xl p-5 hover:border-slate-400 transition-all block"
            >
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
                  : "All admin consoles look clean"}
              </p>
            </Link>
          </section>

          {/* Two-Column Brief Summaries */}
          <section className="grid lg:grid-cols-2 gap-6 items-start">
            {/* Brief: Admin Consoles Summary */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Admin Consoles Brief
                  </h2>
                  <p className="text-xs text-slate-500">
                    {initialQuota.used} of {initialQuota.limit} slots configured
                  </p>
                </div>
                <Link
                  href="/dashboard/consoles"
                  className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 hover:text-[#0b0f17] transition-colors"
                >
                  Open Page
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {initialDomains.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-3">
                  <p className="text-xs text-slate-600">
                    No admin consoles registered yet.
                  </p>
                  <Link
                    href="/dashboard/consoles"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b0f17] px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Admin Console
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {initialDomains.slice(0, 4).map((d) => (
                    <div
                      key={d.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              d.status === "active"
                                ? "bg-emerald-600"
                                : "bg-slate-400"
                            }`}
                          />
                          <span className="font-mono text-sm font-bold text-[#0b0f17] truncate">
                            {d.hostname}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          {d.environment.toUpperCase()} ·{" "}
                          {d.sensitivity.toUpperCase()} · {d.alertCount} alerts
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                          d.apiKey
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {d.apiKey ? "KEY ACTIVE" : "NO KEY"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Brief: Recent Login Anomalies Summary */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Recent Login Anomalies
                  </h2>
                  <p className="text-xs text-slate-500">
                    Latest geo-IP &amp; risk events
                  </p>
                </div>
                <Link
                  href="/dashboard/anomalies"
                  className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 hover:text-[#0b0f17] transition-colors"
                >
                  View Full Feed
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {recentEvents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-2">
                  <ShieldCheck className="w-6 h-6 text-emerald-700 mx-auto" />
                  <p className="text-xs text-slate-600">
                    No unusual login alerts recorded yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {recentEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                              ev.severity === "critical"
                                ? "bg-red-50 text-red-700 border-red-300"
                                : ev.severity === "high"
                                  ? "bg-amber-50 text-amber-800 border-amber-300"
                                  : "bg-emerald-50 text-emerald-800 border-emerald-200"
                            }`}
                          >
                            {ev.severity} · {ev.riskScore}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#0b0f17] truncate">
                            {ev.accountEmail}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 mt-1">
                          <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
                          <span className="truncate">
                            {ev.city}, {ev.country} · {ev.ipAddress}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {formatRelativeTime(ev.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Quick Workspace Shortcuts */}
          <section className="grid sm:grid-cols-3 gap-4">
            <Link
              href="/dashboard/api-keys"
              className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-3 hover:border-[#0b0f17] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0b0f17]">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0b0f17]">
                    API Keys
                  </div>
                  <div className="text-xs text-slate-500">
                    Generate &amp; rotate keys
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href="/dashboard/payment-methods"
              className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-3 hover:border-[#0b0f17] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0b0f17]">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0b0f17]">
                    Payment Methods
                  </div>
                  <div className="text-xs text-slate-500">
                    Manage saved cards
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href="/dashboard/invoices"
              className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-3 hover:border-[#0b0f17] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0b0f17]">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0b0f17]">
                    Invoices &amp; Billing
                  </div>
                  <div className="text-xs text-slate-500">
                    Download receipts &amp; CSV
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </section>
        </main>
      </div>
    </div>
  );
}
