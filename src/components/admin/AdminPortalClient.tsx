"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Users,
  Globe,
  ShieldAlert,
  DollarSign,
  CreditCard,
  Bell,
  Radio,
  Search,
  UserCheck,
  Loader2,
  LogOut,
  Save,
  AlertCircle,
  LayoutDashboard,
  KeyRound,
  MapPin,
  Menu,
  X,
  LifeBuoy,
  Send,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ParticleField } from "@/components/ParticleField";
import {
  buildBillingTiers,
  PLAN_TIER_ORDER,
  type PlanTierKey,
  type TierPricingMap,
} from "@/lib/billing-plans";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  organization: string;
  consoleCount: number;
  subscriptionStatus: string;
  billingCycle: string | null;
  planTier: string | null;
  lastLoginIp: string;
  lastLoginLocation: string;
  lastLoginAt: string | null;
  lastActiveAt: string | null;
  createdAt: string;
}

interface SystemConsoleRow {
  id: string;
  hostname: string;
  label: string;
  environment: string;
  sensitivity: string;
  status: string;
  hasApiKey: boolean;
  alertCount: number;
  ownerName: string;
  ownerEmail: string;
  createdAt: string;
}

interface SystemEventRow {
  id: string;
  hostname: string;
  accountEmail: string;
  ownerName: string;
  ipAddress: string;
  city: string;
  country: string;
  countryCode: string;
  riskScore: number;
  severity: "low" | "medium" | "high" | "critical";
  status: string;
  createdAt: string;
}

interface AdminNotificationItem {
  id: string;
  type: "user_login" | "user_signup";
  userId: string;
  userName: string;
  userEmail: string;
  ipAddress: string;
  location: string;
  userAgent: string;
  read: boolean;
  createdAt: string;
}

interface AdminTicketItem {
  id: string;
  ticketNumber: string;
  requesterName: string;
  requesterEmail: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  source: string;
  messages: Array<{
    sender: string;
    senderName: string;
    body: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface AdminPortalClientProps {
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  initialPricing: {
    tierPricing: TierPricingMap;
    currency: string;
    updatedBy: string;
    updatedAt: string | null;
  };
  stats: {
    totalUsers: number;
    activeSubscriptions: number;
    totalConsoles: number;
    totalAnomalies: number;
    totalRevenue: number;
  };
  usersList: AdminUserRow[];
  consolesList: SystemConsoleRow[];
  systemEvents: SystemEventRow[];
  initialOnlineUserIds: string[];
  initialNotifications: AdminNotificationItem[];
  initialUnreadCount: number;
  initialTickets: AdminTicketItem[];
}

type AdminTab =
  | "overview"
  | "users"
  | "consoles"
  | "anomalies"
  | "tickets"
  | "pricing";

function formatTimeAgo(iso: string | null) {
  if (!iso) return "Never";
  const sec = Math.max(
    1,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

export function AdminPortalClient({
  admin,
  initialPricing,
  stats,
  usersList,
  consolesList,
  systemEvents,
  initialOnlineUserIds,
  initialNotifications,
  initialUnreadCount,
  initialTickets,
}: AdminPortalClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Support Tickets state
  const [tickets, setTickets] = useState<AdminTicketItem[]>(initialTickets);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    initialTickets[0]?.id || null
  );
  const [adminReply, setAdminReply] = useState("");
  const [sendingAdminReply, setSendingAdminReply] = useState(false);

  // Live Presence & Notifications
  const [onlineUserIds, setOnlineUserIds] =
    useState<string[]>(initialOnlineUserIds);
  const [notifications, setNotifications] =
    useState<AdminNotificationItem[]>(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const latestNotifIdRef = useRef<string | null>(
    initialNotifications[0]?.id || null
  );

  // Users search & impersonation
  const [userSearch, setUserSearch] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [impersonatingId, setImpersonatingId] = useState<string | null>(null);

  // Pricing editor
  const [tierInputs, setTierInputs] = useState<
    Record<
      PlanTierKey,
      { monthlyPrice: string; yearlyPrice: string; freeTrialDays: string }
    >
  >({
    starter: {
      monthlyPrice: String(initialPricing.tierPricing.starter.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.starter.yearlyPrice),
      freeTrialDays: String(initialPricing.tierPricing.starter.freeTrialDays ?? 0),
    },
    pro: {
      monthlyPrice: String(initialPricing.tierPricing.pro.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.pro.yearlyPrice),
      freeTrialDays: String(initialPricing.tierPricing.pro.freeTrialDays ?? 0),
    },
    business: {
      monthlyPrice: String(initialPricing.tierPricing.business.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.business.yearlyPrice),
      freeTrialDays: String(initialPricing.tierPricing.business.freeTrialDays ?? 0),
    },
    enterprise: {
      monthlyPrice: String(initialPricing.tierPricing.enterprise.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.enterprise.yearlyPrice),
      freeTrialDays: String(
        initialPricing.tierPricing.enterprise.freeTrialDays ?? 0
      ),
    },
  });
  const [lastUpdatedBy, setLastUpdatedBy] = useState(initialPricing.updatedBy);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(initialPricing.updatedAt);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const onlineSet = useMemo(() => new Set(onlineUserIds), [onlineUserIds]);

  const previewTiers = useMemo(() => {
    const parsed: TierPricingMap = {
      starter: {
        monthlyPrice:
          Number(tierInputs.starter.monthlyPrice) ||
          initialPricing.tierPricing.starter.monthlyPrice,
        yearlyPrice:
          Number(tierInputs.starter.yearlyPrice) ||
          initialPricing.tierPricing.starter.yearlyPrice,
        freeTrialDays: Math.max(
          0,
          Math.floor(Number(tierInputs.starter.freeTrialDays) || 0)
        ),
      },
      pro: {
        monthlyPrice:
          Number(tierInputs.pro.monthlyPrice) ||
          initialPricing.tierPricing.pro.monthlyPrice,
        yearlyPrice:
          Number(tierInputs.pro.yearlyPrice) ||
          initialPricing.tierPricing.pro.yearlyPrice,
        freeTrialDays: Math.max(
          0,
          Math.floor(Number(tierInputs.pro.freeTrialDays) || 0)
        ),
      },
      business: {
        monthlyPrice:
          Number(tierInputs.business.monthlyPrice) ||
          initialPricing.tierPricing.business.monthlyPrice,
        yearlyPrice:
          Number(tierInputs.business.yearlyPrice) ||
          initialPricing.tierPricing.business.yearlyPrice,
        freeTrialDays: Math.max(
          0,
          Math.floor(Number(tierInputs.business.freeTrialDays) || 0)
        ),
      },
      enterprise: {
        monthlyPrice:
          Number(tierInputs.enterprise.monthlyPrice) ||
          initialPricing.tierPricing.enterprise.monthlyPrice,
        yearlyPrice:
          Number(tierInputs.enterprise.yearlyPrice) ||
          initialPricing.tierPricing.enterprise.yearlyPrice,
        freeTrialDays: Math.max(
          0,
          Math.floor(Number(tierInputs.enterprise.freeTrialDays) || 0)
        ),
      },
    };
    return buildBillingTiers(parsed);
  }, [tierInputs, initialPricing]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      if (onlineOnly && !onlineSet.has(u.id)) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organization.toLowerCase().includes(q)
      );
    });
  }, [usersList, userSearch, onlineOnly, onlineSet]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4500);
  }

  // Real-time 8s poll for online presence + client login notifications
  useEffect(() => {
    let active = true;
    async function poll() {
      if (!active || document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/admin/notifications", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        setOnlineUserIds(data.onlineUserIds || []);
        setUnreadCount(data.unreadCount || 0);
        const incoming: AdminNotificationItem[] = data.notifications || [];
        setNotifications(incoming);

        if (
          incoming.length > 0 &&
          latestNotifIdRef.current &&
          incoming[0].id !== latestNotifIdRef.current
        ) {
          const newest = incoming[0];
          const action =
            newest.type === "user_signup" ? "signed up" : "just logged in";
          showToast(
            `${newest.userName} (${newest.userEmail}) ${action}${
              newest.ipAddress ? ` · IP ${newest.ipAddress}` : ""
            }${newest.location ? ` (${newest.location})` : ""}`
          );
        }
        if (incoming.length > 0) {
          latestNotifIdRef.current = incoming[0].id;
        }
      } catch {
        // ignore transient errors
      }
    }

    const timer = setInterval(poll, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  async function handleImpersonate(target: AdminUserRow) {
    setImpersonatingId(target.id);
    try {
      const res = await fetch("/api/admin/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: target.id }),
      });
      if (res.ok) {
        window.location.assign("/dashboard");
        return;
      }
      const data = await res.json();
      showToast(data.error || "Unable to impersonate user.");
    } finally {
      setImpersonatingId(null);
    }
  }

  async function handleMarkAllRead() {
    const res = await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  }

  async function handleSavePricing(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/pricing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tiers: {
            starter: {
              monthlyPrice: Number(tierInputs.starter.monthlyPrice),
              yearlyPrice: Number(tierInputs.starter.yearlyPrice),
              freeTrialDays: Math.max(
                0,
                Math.floor(Number(tierInputs.starter.freeTrialDays) || 0)
              ),
            },
            pro: {
              monthlyPrice: Number(tierInputs.pro.monthlyPrice),
              yearlyPrice: Number(tierInputs.pro.yearlyPrice),
              freeTrialDays: Math.max(
                0,
                Math.floor(Number(tierInputs.pro.freeTrialDays) || 0)
              ),
            },
            business: {
              monthlyPrice: Number(tierInputs.business.monthlyPrice),
              yearlyPrice: Number(tierInputs.business.yearlyPrice),
              freeTrialDays: Math.max(
                0,
                Math.floor(Number(tierInputs.business.freeTrialDays) || 0)
              ),
            },
            enterprise: {
              monthlyPrice: Number(tierInputs.enterprise.monthlyPrice),
              yearlyPrice: Number(tierInputs.enterprise.yearlyPrice),
              freeTrialDays: Math.max(
                0,
                Math.floor(Number(tierInputs.enterprise.freeTrialDays) || 0)
              ),
            },
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save pricing.");
        setSaving(false);
        return;
      }
      setLastUpdatedBy(data.updatedBy || admin.email);
      setLastUpdatedAt(data.updatedAt || new Date().toISOString());
      setSaving(false);
      showToast("Live pricing updated across Landing, Pricing & Checkout!");
      router.refresh();
    } catch {
      setError("Network error while saving pricing.");
      setSaving(false);
    }
  }

  async function handleAdminTicketReply(
    ticketId: string,
    nextStatus?: string
  ) {
    if (!adminReply.trim() && !nextStatus) return;
    setSendingAdminReply(true);
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: adminReply.trim() || undefined,
          status: nextStatus,
          asAdmin: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ticket) {
        setTickets((prev) =>
          prev.map((t) => (t.id === data.ticket.id ? data.ticket : t))
        );
        setAdminReply("");
        showToast(
          nextStatus
            ? `Ticket ${data.ticket.ticketNumber} marked ${nextStatus}.`
            : `Reply sent to ${data.ticket.requesterEmail}.`
        );
      }
    } finally {
      setSendingAdminReply(false);
    }
  }

  async function handleAdminLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    window.location.assign("/admin/login");
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      <ParticleField count={26} linkDistance={115} opacity={0.4} theme="light" />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-900 bg-[#0b0f17] px-4 py-3 text-sm text-white shadow-2xl">
          <Bell className="w-4 h-4 text-[#c8ff2e] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Dedicated Standalone Admin Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen w-72 shrink-0 flex flex-col justify-between border-r border-slate-200 bg-white p-5 overflow-y-auto transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-7">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <BrandLogo size="sm" />
              <span className="inline-flex items-center gap-1 rounded bg-[#0b0f17] px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#c8ff2e]">
                <ShieldCheck className="w-3 h-3" />
                SYSTEM ADMIN
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {(
              [
                {
                  id: "overview",
                  label: "Control Center",
                  icon: LayoutDashboard,
                },
                {
                  id: "users",
                  label: "All Clients",
                  icon: Users,
                  badge: `${stats.totalUsers}`,
                },
                {
                  id: "consoles",
                  label: "All Admin Consoles",
                  icon: Globe,
                  badge: `${stats.totalConsoles}`,
                },
                {
                  id: "anomalies",
                  label: "System Anomalies",
                  icon: ShieldAlert,
                  badge: `${stats.totalAnomalies}`,
                },
                {
                  id: "tickets",
                  label: "Support Tickets",
                  icon: LifeBuoy,
                  badge: `${tickets.filter((t) => t.status === "open" || t.status === "in_progress").length}`,
                },
                {
                  id: "pricing",
                  label: "Subscription Pricing",
                  icon: DollarSign,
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
                        active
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
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 rounded-xl bg-[#0b0f17] flex items-center justify-center text-xs font-mono font-bold text-[#c8ff2e]">
              {admin.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#0b0f17] truncate">
                {admin.name}
              </div>
              <div className="text-xs text-emerald-700 font-mono uppercase truncate">
                {admin.role}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdminLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:text-red-700 hover:border-red-300 hover:bg-red-50 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out Admin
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
                  {activeTab === "overview"
                    ? "System-Wide Administration"
                    : activeTab === "users"
                      ? "All Registered Clients"
                      : activeTab === "consoles"
                        ? "All Client Admin Consoles"
                        : activeTab === "anomalies"
                          ? "System-Wide Login Anomalies"
                          : activeTab === "tickets"
                            ? "Client Support & AI Escalation Desk"
                            : "Subscription Plans Pricing"}
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {onlineUserIds.length} CLIENTS ONLINE
                </span>
              </div>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((v) => !v)}
                className="relative inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="hidden sm:inline">Login Alerts</span>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-mono font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <span className="text-xs font-mono font-bold uppercase text-slate-600">
                      Live Client Login Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-200">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No client login notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs space-y-1 ${
                            n.read ? "bg-white" : "bg-emerald-50/50"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0b0f17]">
                              {n.userName}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500">
                              {formatTimeAgo(n.createdAt)}
                            </span>
                          </div>
                          <div className="text-slate-600">
                            {n.type === "user_signup"
                              ? "Created a new account"
                              : "Logged in"}{" "}
                            ·{" "}
                            <span className="font-mono">{n.userEmail}</span>
                          </div>
                          {(n.ipAddress || n.location) && (
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-slate-500">
                              {n.ipAddress && <span>IP: {n.ipAddress}</span>}
                              {n.location && (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                  <MapPin className="w-2.5 h-2.5" />
                                  {n.location}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* System KPI Strip */}
          {activeTab === "overview" && (
            <section className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-500">
                  <span>ONLINE NOW</span>
                  <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
                </div>
                <div className="mt-3 text-3xl font-bold font-mono text-emerald-700">
                  {onlineUserIds.length}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-500">
                  <span>TOTAL CLIENTS</span>
                  <Users className="w-4 h-4 text-slate-700" />
                </div>
                <div className="mt-3 text-3xl font-bold font-mono text-[#0b0f17]">
                  {stats.totalUsers}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-500">
                  <span>ACTIVE PLANS</span>
                  <CreditCard className="w-4 h-4 text-sky-700" />
                </div>
                <div className="mt-3 text-3xl font-bold font-mono text-[#0b0f17]">
                  {stats.activeSubscriptions}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-500">
                  <span>CONSOLES</span>
                  <Globe className="w-4 h-4 text-amber-600" />
                </div>
                <div className="mt-3 text-3xl font-bold font-mono text-[#0b0f17]">
                  {stats.totalConsoles}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-500">
                  <span>ANOMALIES</span>
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                </div>
                <div className="mt-3 text-3xl font-bold font-mono text-red-600">
                  {stats.totalAnomalies}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-500">
                  <span>PAID REVENUE</span>
                  <DollarSign className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="mt-3 text-3xl font-bold font-mono text-emerald-700">
                  ${stats.totalRevenue.toLocaleString("en-US")}
                </div>
              </div>
            </section>
          )}

          {/* All Clients Table (Overview + Users tab) */}
          {(activeTab === "overview" || activeTab === "users") && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#0b0f17]">
                    All Clients ({filteredUsers.length})
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Monitor live client presence and impersonate any account to
                    inspect their workspace.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search name or email..."
                      className="rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setOnlineOnly((v) => !v)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-mono font-bold transition-colors cursor-pointer ${
                      onlineOnly
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-[#0b0f17]"
                    }`}
                  >
                    ● Online Only ({onlineUserIds.length})
                  </button>
                </div>
              </div>

              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[820px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Client</th>
                        <th className="py-3.5 px-5">Status</th>
                        <th className="py-3.5 px-5">Login IP &amp; Location</th>
                        <th className="py-3.5 px-5">Consoles</th>
                        <th className="py-3.5 px-5">Subscription</th>
                        <th className="py-3.5 px-5">Last Seen</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-10 text-center text-slate-500"
                          >
                            No clients match your filter.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const isOnline = onlineSet.has(u.id);
                          return (
                            <tr key={u.id} className="hover:bg-slate-50">
                              <td className="py-3.5 px-5">
                                <div className="font-bold text-[#0b0f17] text-sm">
                                  {u.name}
                                </div>
                                <div className="font-mono text-slate-500">
                                  {u.email}
                                </div>
                              </td>
                              <td className="py-3.5 px-5">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                    isOnline
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                      : "bg-slate-100 text-slate-500 border-slate-200"
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isOnline
                                        ? "bg-emerald-600 animate-pulse"
                                        : "bg-slate-400"
                                    }`}
                                  />
                                  {isOnline ? "Online" : "Offline"}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 font-mono">
                                <div className="text-[#0b0f17] font-semibold">
                                  {u.lastLoginIp || "—"}
                                </div>
                                <div className="inline-flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                                  <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
                                  <span>
                                    {u.lastLoginLocation || "Location pending"}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-5 font-mono font-bold text-[#0b0f17]">
                                {u.consoleCount} / 4
                              </td>
                              <td className="py-3.5 px-5">
                                <span
                                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                    u.subscriptionStatus === "active"
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                      : "bg-slate-100 text-slate-600 border-slate-200"
                                  }`}
                                >
                                  {u.subscriptionStatus}
                                  {u.planTier && u.subscriptionStatus === "active"
                                    ? ` · ${u.planTier}`
                                    : ""}
                                  {u.billingCycle ? ` (${u.billingCycle})` : ""}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 font-mono text-slate-500">
                                {formatTimeAgo(u.lastActiveAt || u.lastLoginAt)}
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <button
                                  type="button"
                                  disabled={impersonatingId === u.id}
                                  onClick={() => handleImpersonate(u)}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b0f17] px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                  {impersonatingId === u.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <UserCheck className="w-3.5 h-3.5" />
                                  )}
                                  Login as User
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* All System Admin Consoles */}
          {(activeTab === "overview" || activeTab === "consoles") && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#0b0f17]">
                  System-Wide Admin Consoles ({consolesList.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Every admin console registered across all client workspaces.
                </p>
              </div>
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Console Hostname</th>
                        <th className="py-3.5 px-5">Owner</th>
                        <th className="py-3.5 px-5">API Key</th>
                        <th className="py-3.5 px-5">Alerts</th>
                        <th className="py-3.5 px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {consolesList.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-10 text-center text-slate-500"
                          >
                            No admin consoles registered yet.
                          </td>
                        </tr>
                      ) : (
                        consolesList.map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50">
                            <td className="py-3.5 px-5">
                              <div className="font-mono font-bold text-[#0b0f17]">
                                {c.hostname}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {c.label} · {c.environment} · {c.sensitivity}
                              </div>
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="font-bold text-[#0b0f17]">
                                {c.ownerName}
                              </div>
                              <div className="font-mono text-slate-500">
                                {c.ownerEmail}
                              </div>
                            </td>
                            <td className="py-3.5 px-5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                  c.hasApiKey
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                    : "bg-slate-100 text-slate-500 border-slate-200"
                                }`}
                              >
                                <KeyRound className="w-3 h-3" />
                                {c.hasApiKey ? "Active Key" : "No Key"}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 font-mono font-bold text-[#0b0f17]">
                              {c.alertCount}
                            </td>
                            <td className="py-3.5 px-5 font-mono uppercase text-slate-700">
                              {c.status}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* System-Wide Login Anomalies */}
          {(activeTab === "overview" || activeTab === "anomalies") && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#0b0f17]">
                  System-Wide Login Telemetry ({systemEvents.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Recent unusual logins and risk events across all protected
                  admin consoles.
                </p>
              </div>
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[820px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Severity</th>
                        <th className="py-3.5 px-5">Account &amp; Console</th>
                        <th className="py-3.5 px-5">IP &amp; Location</th>
                        <th className="py-3.5 px-5">Client Owner</th>
                        <th className="py-3.5 px-5">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {systemEvents.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-10 text-center text-slate-500"
                          >
                            No login anomaly events recorded across the system
                            yet.
                          </td>
                        </tr>
                      ) : (
                        systemEvents.map((ev) => (
                          <tr key={ev.id} className="hover:bg-slate-50">
                            <td className="py-3.5 px-5">
                              <span
                                className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                  ev.severity === "critical"
                                    ? "bg-red-50 text-red-700 border-red-300"
                                    : ev.severity === "high"
                                      ? "bg-amber-50 text-amber-800 border-amber-300"
                                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                                }`}
                              >
                                {ev.severity} · {ev.riskScore}
                              </span>
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="font-mono font-bold text-[#0b0f17]">
                                {ev.accountEmail}
                              </div>
                              <div className="font-mono text-emerald-700">
                                {ev.hostname}
                              </div>
                            </td>
                            <td className="py-3.5 px-5 font-mono text-slate-600">
                              <div className="text-[#0b0f17] font-semibold">
                                {ev.ipAddress}
                              </div>
                              <div className="inline-flex items-center gap-1 text-[11px]">
                                <MapPin className="w-3 h-3 text-emerald-700" />
                                {ev.city}, {ev.country}
                              </div>
                            </td>
                            <td className="py-3.5 px-5 font-semibold text-slate-700">
                              {ev.ownerName}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-slate-500">
                              {formatTimeAgo(ev.createdAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Support Tickets Desk */}
          {activeTab === "tickets" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#0b0f17]">
                  Support Tickets &amp; Human Escalations ({tickets.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Respond directly to client tickets and AI-to-human handoff
                  requests.
                </p>
              </div>

              {tickets.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-xs text-slate-500">
                  No support tickets submitted yet.
                </div>
              ) : (
                <div className="grid lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 space-y-2.5">
                    {tickets.map((t) => {
                      const active =
                        (selectedTicketId || tickets[0]?.id) === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTicketId(t.id)}
                          className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                            active
                              ? "border-[#0b0f17] bg-[#0b0f17] text-white"
                              : "border-slate-200 bg-white text-[#0b0f17] hover:border-slate-400"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-[11px] font-bold ${
                                active ? "text-[#c8ff2e]" : "text-emerald-700"
                              }`}
                            >
                              {t.ticketNumber}
                              {t.source === "ai_handoff" ? " · AI HANDOFF" : ""}
                            </span>
                            <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-white/15 border border-current/20">
                              {t.status.replace("_", " ")}
                            </span>
                          </div>
                          <div className="mt-1.5 text-sm font-bold truncate">
                            {t.subject}
                          </div>
                          <div
                            className={`mt-1 text-[11px] font-mono truncate ${
                              active ? "text-slate-300" : "text-slate-500"
                            }`}
                          >
                            {t.requesterName} ({t.requesterEmail})
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const activeTicket =
                      tickets.find((t) => t.id === selectedTicketId) ||
                      tickets[0];
                    if (!activeTicket) return null;
                    return (
                      <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden flex flex-col">
                        <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="font-mono text-xs font-bold text-emerald-700">
                              {activeTicket.ticketNumber} ·{" "}
                              {activeTicket.requesterEmail}
                            </div>
                            <h3 className="text-base font-bold text-[#0b0f17] mt-0.5">
                              {activeTicket.subject}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {(["in_progress", "resolved", "closed"] as const).map(
                              (st) => (
                                <button
                                  key={st}
                                  type="button"
                                  disabled={sendingAdminReply}
                                  onClick={() =>
                                    handleAdminTicketReply(activeTicket.id, st)
                                  }
                                  className={`rounded-lg border px-2.5 py-1 text-[10px] font-mono font-bold uppercase cursor-pointer ${
                                    activeTicket.status === st
                                      ? "border-[#0b0f17] bg-[#0b0f17] text-white"
                                      : "border-slate-300 bg-white text-slate-700 hover:border-[#0b0f17]"
                                  }`}
                                >
                                  {st.replace("_", " ")}
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        <div className="p-5 space-y-3 max-h-[380px] overflow-y-auto bg-white">
                          {activeTicket.messages.map((m, i) => (
                            <div
                              key={i}
                              className={`rounded-xl p-3.5 text-xs leading-relaxed ${
                                m.sender === "admin"
                                  ? "bg-emerald-50 border border-emerald-200 ml-6"
                                  : m.sender === "user"
                                    ? "bg-slate-50 border border-slate-200 mr-6"
                                    : "bg-slate-100 text-slate-500 italic"
                              }`}
                            >
                              <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                                <span className="font-bold text-[#0b0f17]">
                                  {m.senderName}
                                </span>
                                <span className="text-slate-400">
                                  {new Date(m.createdAt).toLocaleString()}
                                </span>
                              </div>
                              <div className="whitespace-pre-wrap text-slate-700">
                                {m.body}
                              </div>
                            </div>
                          ))}
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleAdminTicketReply(activeTicket.id);
                          }}
                          className="p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={adminReply}
                            onChange={(e) => setAdminReply(e.target.value)}
                            placeholder="Reply as Human Security Engineer..."
                            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={sendingAdminReply || !adminReply.trim()}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0f17] px-4 py-2.5 text-xs font-mono font-bold uppercase text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                          >
                            {sendingAdminReply ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5 text-[#c8ff2e]" />
                            )}
                            Reply
                          </button>
                        </form>
                      </div>
                    );
                  })()}
                </div>
              )}
            </section>
          )}

          {/* 3-Plan Pricing Editor */}
          {(activeTab === "overview" || activeTab === "pricing") && (
            <section className="space-y-4">
              <form
                onSubmit={handleSavePricing}
                className="glass-panel rounded-2xl p-6 sm:p-7 space-y-6"
              >
                <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#0b0f17]">
                      Edit Subscription Plans Pricing
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Updates the Landing Page, Pricing Page, Checkout, and
                      automatic renewals immediately.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save All 4 Plans
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {PLAN_TIER_ORDER.map((tierKey) => {
                    const bundle = previewTiers[tierKey];
                    const inputs = tierInputs[tierKey];
                    return (
                      <div
                        key={tierKey}
                        className={`rounded-xl border p-5 space-y-4 ${
                          bundle.highlighted
                            ? "border-[#0b0f17] bg-slate-50"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#0b0f17]">
                            {bundle.name} Plan
                          </span>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label
                              htmlFor={`${tierKey}-monthly`}
                              className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600"
                            >
                              Monthly (USD)
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-slate-500">
                                $
                              </span>
                              <input
                                id={`${tierKey}-monthly`}
                                type="number"
                                min="1"
                                step="0.01"
                                required
                                value={inputs.monthlyPrice}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const num = Number(raw);
                                  const autoYearly =
                                    raw !== "" && Number.isFinite(num) && num > 0
                                      ? String(Number((num * 12).toFixed(2)))
                                      : "";
                                  setTierInputs((prev) => ({
                                    ...prev,
                                    [tierKey]: {
                                      ...prev[tierKey],
                                      monthlyPrice: raw,
                                      yearlyPrice: autoYearly,
                                    },
                                  }));
                                }}
                                className="w-full rounded-xl border border-slate-300 bg-white pl-7 pr-3 py-2 font-mono text-sm font-bold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor={`${tierKey}-yearly`}
                              className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600"
                            >
                              Yearly (USD)
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-slate-500">
                                $
                              </span>
                              <input
                                id={`${tierKey}-yearly`}
                                type="number"
                                min="1"
                                step="0.01"
                                required
                                value={inputs.yearlyPrice}
                                onChange={(e) =>
                                  setTierInputs((prev) => ({
                                    ...prev,
                                    [tierKey]: {
                                      ...prev[tierKey],
                                      yearlyPrice: e.target.value,
                                    },
                                  }))
                                }
                                className="w-full rounded-xl border border-slate-300 bg-white pl-7 pr-3 py-2 font-mono text-sm font-bold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-slate-200">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={`${tierKey}-trial`}
                                className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600"
                              >
                                Free Trial (Days)
                              </label>
                              {bundle.freeTrialDays > 0 && (
                                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                  {bundle.freeTrialDays}D FREE
                                </span>
                              )}
                            </div>
                            <input
                              id={`${tierKey}-trial`}
                              type="number"
                              min="0"
                              max="365"
                              step="1"
                              value={inputs.freeTrialDays}
                              onChange={(e) =>
                                setTierInputs((prev) => ({
                                  ...prev,
                                  [tierKey]: {
                                    ...prev[tierKey],
                                    freeTrialDays: e.target.value,
                                  },
                                }))
                              }
                              placeholder="0 (No free trial)"
                              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                            />
                            <div className="flex flex-wrap items-center gap-1">
                              {[0, 7, 14, 30].map((days) => (
                                <button
                                  key={days}
                                  type="button"
                                  onClick={() =>
                                    setTierInputs((prev) => ({
                                      ...prev,
                                      [tierKey]: {
                                        ...prev[tierKey],
                                        freeTrialDays: String(days),
                                      },
                                    }))
                                  }
                                  className={`rounded-md border px-2 py-0.5 text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                                    Number(inputs.freeTrialDays || 0) === days
                                      ? "border-[#0b0f17] bg-[#0b0f17] text-white"
                                      : "border-slate-300 bg-white text-slate-600 hover:border-[#0b0f17]"
                                  }`}
                                >
                                  {days === 0 ? "None" : `${days}d`}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-[11px] font-mono text-slate-500 pt-2 border-t border-slate-200">
                  {lastUpdatedAt
                    ? `Last updated ${new Date(
                        lastUpdatedAt
                      ).toLocaleDateString()} by ${lastUpdatedBy || "admin"}`
                    : "Using default workspace pricing"}
                </div>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
