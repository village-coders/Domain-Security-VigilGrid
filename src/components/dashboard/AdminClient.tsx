"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  LogOut,
  Users,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  Menu,
  X,
  Percent,
  Bell,
  UserCheck,
  Search,
  Radio,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ParticleField } from "@/components/ParticleField";
import {
  buildBillingTiers,
  PLAN_TIER_ORDER,
  type PlanTierKey,
  type TierPricingMap,
} from "@/lib/billing-plans";
import type { QuotaInfo, UserProfile } from "@/types/dashboard";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  organization: string;
  domainCount: number;
  subscriptionStatus: string;
  billingCycle: string | null;
  lastLoginIp: string;
  lastLoginAt: string | null;
  lastActiveAt: string | null;
  createdAt: string;
}

export interface AdminNotificationItem {
  id: string;
  type: "user_login" | "user_signup";
  userId: string;
  userName: string;
  userEmail: string;
  ipAddress: string;
  userAgent: string;
  read: boolean;
  createdAt: string;
}

interface AdminClientProps {
  user: UserProfile;
  quota: QuotaInfo;
  initialPricing: {
    tierPricing: TierPricingMap;
    currency: string;
    updatedBy: string;
    updatedAt: string | null;
  };
  stats: {
    totalUsers: number;
    activeSubscriptions: number;
    totalDomains: number;
    totalRevenue: number;
  };
  usersList: AdminUserRow[];
  initialOnlineUserIds: string[];
  initialNotifications: AdminNotificationItem[];
  initialUnreadCount: number;
}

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

export function AdminClient({
  user,
  quota,
  initialPricing,
  stats,
  usersList,
  initialOnlineUserIds,
  initialNotifications,
  initialUnreadCount,
}: AdminClientProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Pricing state (all 3 tiers)
  const [tierInputs, setTierInputs] = useState<
    Record<PlanTierKey, { monthlyPrice: string; yearlyPrice: string }>
  >({
    starter: {
      monthlyPrice: String(initialPricing.tierPricing.starter.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.starter.yearlyPrice),
    },
    pro: {
      monthlyPrice: String(initialPricing.tierPricing.pro.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.pro.yearlyPrice),
    },
    business: {
      monthlyPrice: String(initialPricing.tierPricing.business.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.business.yearlyPrice),
    },
    enterprise: {
      monthlyPrice: String(initialPricing.tierPricing.enterprise.monthlyPrice),
      yearlyPrice: String(initialPricing.tierPricing.enterprise.yearlyPrice),
    },
  });
  const [lastUpdatedBy, setLastUpdatedBy] = useState(initialPricing.updatedBy);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(initialPricing.updatedAt);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live Presence & Notifications state
  const [onlineUserIds, setOnlineUserIds] =
    useState<string[]>(initialOnlineUserIds);
  const [notifications, setNotifications] =
    useState<AdminNotificationItem[]>(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const latestNotifIdRef = useRef<string | null>(
    initialNotifications[0]?.id || null
  );

  // Users search, filter, and impersonation
  const [userSearch, setUserSearch] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [impersonatingId, setImpersonatingId] = useState<string | null>(null);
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
      },
      pro: {
        monthlyPrice:
          Number(tierInputs.pro.monthlyPrice) ||
          initialPricing.tierPricing.pro.monthlyPrice,
        yearlyPrice:
          Number(tierInputs.pro.yearlyPrice) ||
          initialPricing.tierPricing.pro.yearlyPrice,
      },
      business: {
        monthlyPrice:
          Number(tierInputs.business.monthlyPrice) ||
          initialPricing.tierPricing.business.monthlyPrice,
        yearlyPrice:
          Number(tierInputs.business.yearlyPrice) ||
          initialPricing.tierPricing.business.yearlyPrice,
      },
      enterprise: {
        monthlyPrice:
          Number(tierInputs.enterprise.monthlyPrice) ||
          initialPricing.tierPricing.enterprise.monthlyPrice,
        yearlyPrice:
          Number(tierInputs.enterprise.yearlyPrice) ||
          initialPricing.tierPricing.enterprise.yearlyPrice,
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

  // Poll live online users & incoming login notifications every 8 seconds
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
              newest.ipAddress ? ` from ${newest.ipAddress}` : ""
            }`
          );
        }
        if (incoming.length > 0) {
          latestNotifIdRef.current = incoming[0].id;
        }
      } catch {
        // ignore transient poll errors
      }
    }

    const timer = setInterval(poll, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  function applyDiscount(tier: PlanTierKey, percent: number) {
    const m = Number(tierInputs[tier].monthlyPrice);
    if (!Number.isFinite(m) || m <= 0) return;
    const discounted = Math.round(m * 12 * (1 - percent / 100));
    setTierInputs((prev) => ({
      ...prev,
      [tier]: { ...prev[tier], yearlyPrice: String(Math.max(1, discounted)) },
    }));
  }

  async function handleSavePricing(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        tiers: {
          starter: {
            monthlyPrice: Number(tierInputs.starter.monthlyPrice),
            yearlyPrice: Number(tierInputs.starter.yearlyPrice),
          },
          pro: {
            monthlyPrice: Number(tierInputs.pro.monthlyPrice),
            yearlyPrice: Number(tierInputs.pro.yearlyPrice),
          },
          business: {
            monthlyPrice: Number(tierInputs.business.monthlyPrice),
            yearlyPrice: Number(tierInputs.business.yearlyPrice),
          },
          enterprise: {
            monthlyPrice: Number(tierInputs.enterprise.monthlyPrice),
            yearlyPrice: Number(tierInputs.enterprise.yearlyPrice),
          },
        },
      };

      const res = await fetch("/api/admin/pricing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save pricing.");
        setSaving(false);
        return;
      }

      if (data.tierPricing) {
        setTierInputs({
          starter: {
            monthlyPrice: String(data.tierPricing.starter.monthlyPrice),
            yearlyPrice: String(data.tierPricing.starter.yearlyPrice),
          },
          pro: {
            monthlyPrice: String(data.tierPricing.pro.monthlyPrice),
            yearlyPrice: String(data.tierPricing.pro.yearlyPrice),
          },
          business: {
            monthlyPrice: String(data.tierPricing.business.monthlyPrice),
            yearlyPrice: String(data.tierPricing.business.yearlyPrice),
          },
          enterprise: {
            monthlyPrice: String(data.tierPricing.enterprise.monthlyPrice),
            yearlyPrice: String(data.tierPricing.enterprise.yearlyPrice),
          },
        });
      }
      setLastUpdatedBy(data.updatedBy || user.email);
      setLastUpdatedAt(data.updatedAt || new Date().toISOString());
      setSaving(false);
      showToast("Live pricing updated across Landing, Pricing & Checkout!");
      router.refresh();
    } catch {
      setError("Network error while saving pricing.");
      setSaving(false);
    }
  }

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
      showToast(data.error || "Unable to login as user.");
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

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      <ParticleField count={28} linkDistance={115} opacity={0.4} theme="light" />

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

      {/* Static Left Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen w-72 shrink-0 flex flex-col justify-between border-r border-slate-200 bg-white p-5 overflow-y-auto transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-7">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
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
                Command Overview
              </span>
            </Link>
            <Link
              href="/dashboard"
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
              href="/dashboard"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <ShieldAlert className="w-4 h-4 text-slate-500" />
                Login Anomaly Feed
              </span>
            </Link>
            <Link
              href="/dashboard/api-keys"
              className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
            >
              <span className="inline-flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-slate-500" />
                API Keys
              </span>
            </Link>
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
            <div className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold bg-[#0b0f17] text-white shadow-xs">
              <span className="inline-flex items-center gap-3">
                <Settings className="w-4 h-4 text-[#c8ff2e]" />
                Admin Panel
              </span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-red-600 text-white">
                  {unreadCount}
                </span>
              )}
            </div>
          </nav>
        </div>

        {/* Profile Footer */}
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
              <div className="text-xs text-slate-500 truncate">Admin</div>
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
                  Admin Control Panel
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {onlineUserIds.length} ONLINE NOW
                </span>
              </div>
            </div>

            {/* Notification Bell Trigger */}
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
                      Live Login Notifications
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
                        No login notifications yet.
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
                          {n.ipAddress && (
                            <div className="font-mono text-[10px] text-slate-400">
                              IP: {n.ipAddress}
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
          {/* KPI Strip */}
          <section className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>ONLINE NOW</span>
                <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
              </div>
              <div className="mt-3 text-3xl font-bold font-mono text-emerald-700">
                {onlineUserIds.length}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>TOTAL USERS</span>
                <Users className="w-4 h-4 text-slate-700" />
              </div>
              <div className="mt-3 text-3xl font-bold font-mono text-[#0b0f17]">
                {stats.totalUsers}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>ACTIVE PLANS</span>
                <CreditCard className="w-4 h-4 text-sky-700" />
              </div>
              <div className="mt-3 text-3xl font-bold font-mono text-[#0b0f17]">
                {stats.activeSubscriptions}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>ADMIN CONSOLES</span>
                <Globe className="w-4 h-4 text-amber-600" />
              </div>
              <div className="mt-3 text-3xl font-bold font-mono text-[#0b0f17]">
                {stats.totalDomains}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>PAID REVENUE</span>
                <DollarSign className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="mt-3 text-3xl font-bold font-mono text-emerald-700">
                ${stats.totalRevenue.toLocaleString("en-US")}
              </div>
            </div>
          </section>

          {/* All Users Directory + Online Status + Impersonate */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0b0f17]">
                  All Users ({filteredUsers.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  View live online status and impersonate any user account to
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
                      <th className="py-3.5 px-5">User</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5">Admin Consoles</th>
                      <th className="py-3.5 px-5">Subscription</th>
                      <th className="py-3.5 px-5">Last Seen</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 text-center text-slate-500"
                        >
                          No users match your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => {
                        const isOnline = onlineSet.has(u.id);
                        const isSelf = u.id === user.id;

                        return (
                          <tr key={u.id} className="hover:bg-slate-50">
                            <td className="py-3.5 px-5">
                              <div className="font-bold text-[#0b0f17] text-sm">
                                {u.name}
                                {isSelf && (
                                  <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                                    YOU
                                  </span>
                                )}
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
                            <td className="py-3.5 px-5 font-mono font-bold text-[#0b0f17]">
                              {u.domainCount} / 4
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
                                {u.billingCycle ? ` · ${u.billingCycle}` : ""}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 font-mono text-slate-500">
                              {formatTimeAgo(u.lastActiveAt || u.lastLoginAt)}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              {isSelf ? (
                                <span className="font-mono text-[11px] text-slate-400">
                                  Current Session
                                </span>
                              ) : (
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
                              )}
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

          {/* Live Subscription Pricing Editor (All 3 Plans) */}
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
                      Save All 3 Plans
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

              <div className="grid lg:grid-cols-3 gap-5">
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
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-slate-500 mr-0.5">
                          <Percent className="w-3 h-3" />
                          Yearly:
                        </span>
                        {[10, 15, 20].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => applyDiscount(tierKey, pct)}
                            className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700 hover:border-[#0b0f17] cursor-pointer"
                          >
                            {pct}% off
                          </button>
                        ))}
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
        </main>
      </div>
    </div>
  );
}
