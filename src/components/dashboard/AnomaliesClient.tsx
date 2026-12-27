"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  CheckCircle2,
  Ban,
  Menu,
  ShieldCheck,
  Search,
  ArrowRight,
} from "lucide-react";
import { ParticleField } from "@/components/ParticleField";
import { ClientSidebar } from "@/components/dashboard/ClientSidebar";
import type {
  LoginEventItem,
  QuotaInfo,
  UserProfile,
} from "@/types/dashboard";

interface AnomaliesClientProps {
  user: UserProfile;
  quota: QuotaInfo;
  consoles: Array<{ id: string; hostname: string }>;
  initialEvents: LoginEventItem[];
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

export function AnomaliesClient({
  user,
  quota,
  consoles,
  initialEvents,
}: AnomaliesClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [events, setEvents] = useState<LoginEventItem[]>(initialEvents);
  const [search, setSearch] = useState("");
  const [consoleFilter, setConsoleFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  const openHighRiskCount = useMemo(
    () =>
      events.filter(
        (e) =>
          e.status === "open" &&
          (e.severity === "high" || e.severity === "critical")
      ).length,
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (consoleFilter !== "all" && e.domainId !== consoleFilter) return false;
      if (severityFilter !== "all" && e.severity !== severityFilter)
        return false;
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.accountEmail.toLowerCase().includes(q) ||
        e.hostname.toLowerCase().includes(q) ||
        e.ipAddress.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q)
      );
    });
  }, [events, consoleFilter, severityFilter, statusFilter, search]);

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
          ? "Login alert marked as verified & safe."
          : "Session flagged & marked for revocation."
      );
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
        openAlertsCount={openHighRiskCount}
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
                  Login Anomaly Feed
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span
                  className={`hidden sm:inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-mono font-bold ${
                    openHighRiskCount > 0
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {openHighRiskCount > 0
                    ? `${openHighRiskCount} OPEN HIGH-RISK`
                    : "ALL CLEAR"}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Filters Toolbar */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search email, IP address, city, country..."
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-xs text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={consoleFilter}
                onChange={(e) => setConsoleFilter(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
              >
                <option value="all">All Admin Consoles</option>
                {consoles.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.hostname}
                  </option>
                ))}
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="acknowledged">Acknowledged</option>
                <option value="revoked">Revoked</option>
              </select>
            </div>
          </div>

          {/* Events List */}
          {filteredEvents.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-[#0b0f17]">
                No login anomaly events match your filter
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {consoles.length === 0
                  ? "Add your first admin console to start tracking unusual IP addresses and geo-location anomalies."
                  : "Connect your admin console API key to stream real-time login telemetry here."}
              </p>
              <Link
                href="/dashboard/consoles"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700"
              >
                Manage Admin Consoles
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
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
        </main>
      </div>
    </div>
  );
}
