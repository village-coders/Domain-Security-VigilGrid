"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  ShieldAlert,
  CreditCard,
  Receipt,
  BookOpen,
  LogOut,
  CheckCircle2,
  Trash2,
  Star,
  Plus,
  Menu,
  X,
  Loader2,
  ShieldCheck,
  Calendar,
  AlertCircle,
  ArrowRight,
  Settings,
  KeyRound,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ParticleField } from "@/components/ParticleField";
import { PayPalCardForm } from "@/components/dashboard/PayPalCardForm";
import {
  PLAN_TIER_ORDER,
  type BillingCycleKey,
  type PlanTierKey,
  type TierPlanBundle,
} from "@/lib/billing-plans";
import type {
  PaymentMethodItem,
  QuotaInfo,
  SubscriptionInfo,
  UserProfile,
} from "@/types/dashboard";

interface PaymentMethodsClientProps {
  user: UserProfile;
  quota: QuotaInfo;
  initialPaymentMethods: PaymentMethodItem[];
  initialSubscription: SubscriptionInfo | null;
  initialTiers: Record<PlanTierKey, TierPlanBundle>;
  initialSelectedTier?: PlanTierKey;
  initialSelectedCycle?: BillingCycleKey;
  isAdmin?: boolean;
}

export function PaymentMethodsClient({
  user,
  quota,
  initialPaymentMethods,
  initialSubscription,
  initialTiers,
  initialSelectedTier = "pro",
  initialSelectedCycle = "monthly",
  isAdmin = false,
}: PaymentMethodsClientProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>(
    initialPaymentMethods
  );
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(
    initialSubscription
  );

  const [selectedTier, setSelectedTier] =
    useState<PlanTierKey>(initialSelectedTier);
  const [selectedCycle, setSelectedCycle] =
    useState<BillingCycleKey>(initialSelectedCycle);
  const [addCardModalOpen, setAddCardModalOpen] = useState(false);
  const [subscribeModalOpen, setSubscribeModalOpen] = useState(false);
  const [chargingSavedId, setChargingSavedId] = useState<string | null>(null);
  const [busyCardId, setBusyCardId] = useState<string | null>(null);
  const [togglingRenew, setTogglingRenew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const selectedBundle = initialTiers[selectedTier];
  const plan = selectedBundle[selectedCycle];
  const hasActiveSub = Boolean(subscription?.isActive);
  const defaultCard =
    paymentMethods.find((c) => c.isDefault) || paymentMethods[0] || null;

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handlePayWithSavedCard(card: PaymentMethodItem) {
    setError(null);
    setChargingSavedId(card.id);
    try {
      const res = await fetch("/api/subscriptions/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethodId: card.id,
          planTier: selectedTier,
          billingCycle: selectedCycle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to process card payment.");
        return;
      }
      setSubscription(data.subscription);
      setSubscribeModalOpen(false);
      showToast(
        `${data.subscription.planName} activated! You can now add domains.`
      );
      router.refresh();
    } catch {
      setError("Network error while processing payment.");
    } finally {
      setChargingSavedId(null);
    }
  }

  async function handleSetDefault(card: PaymentMethodItem) {
    setBusyCardId(card.id);
    try {
      const res = await fetch(`/api/payment-methods/${card.id}`, {
        method: "PATCH",
      });
      if (res.ok) {
        setPaymentMethods((prev) =>
          prev.map((m) => ({ ...m, isDefault: m.id === card.id }))
        );
        showToast(`${card.brand} •••• ${card.last4} set as default card.`);
      }
    } finally {
      setBusyCardId(null);
    }
  }

  async function handleDeleteCard(card: PaymentMethodItem) {
    setBusyCardId(card.id);
    try {
      const res = await fetch(`/api/payment-methods/${card.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPaymentMethods((prev) => prev.filter((m) => m.id !== card.id));
        showToast(`Removed ${card.brand} •••• ${card.last4}.`);
      }
    } finally {
      setBusyCardId(null);
    }
  }

  async function handleToggleAutoRenew() {
    if (!subscription) return;
    setTogglingRenew(true);
    try {
      const res = await fetch("/api/subscriptions/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoRenew: !subscription.autoRenew }),
      });
      if (res.ok) {
        const data = await res.json();
        setSubscription(data.subscription);
        showToast(
          data.subscription.autoRenew
            ? "Automatic renewal re-enabled."
            : "Automatic renewal paused. Access remains active until period end."
        );
      }
    } finally {
      setTogglingRenew(false);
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
                Secured Domains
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
            <div className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold bg-[#0b0f17] text-white shadow-xs">
              <span className="inline-flex items-center gap-3">
                <CreditCard className="w-4 h-4 text-[#c8ff2e]" />
                Payment Methods
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/15 text-[#c8ff2e]">
                {paymentMethods.length}
              </span>
            </div>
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
                className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
              >
                <span className="inline-flex items-center gap-3">
                  <Settings className="w-4 h-4 text-emerald-700" />
                  Admin Panel
                </span>
              </Link>
            )}
          </nav>
        </div>

        {/* Bottom Profile */}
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
                  Payment Methods
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono font-bold ${
                    hasActiveSub
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  {hasActiveSub
                    ? `ACTIVE · ${subscription?.billingCycle.toUpperCase()}`
                    : "SUBSCRIPTION REQUIRED"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAddCardModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Card
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-5xl w-full mx-auto space-y-8">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Saved Payment Methods List (Primary Card) */}
          <section className="glass-panel rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0b0f17]">
                  Saved Cards
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Manage credit and debit cards used for subscriptions and
                  automatic renewals.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddCardModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add New Card
              </button>
            </div>

            {paymentMethods.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 mx-auto shadow-2xs">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="text-base font-bold text-[#0b0f17]">
                    No payment methods added yet
                  </div>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    Add a credit or debit card to your account now, or subscribe
                    to a plan below to save your card automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddCardModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Card
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {paymentMethods.map((card) => (
                  <div
                    key={card.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-9 rounded-lg bg-[#0b0f17] text-[#c8ff2e] flex items-center justify-center font-mono text-[10px] font-bold tracking-wider shrink-0">
                        {card.brand.slice(0, 4)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-sm font-bold text-[#0b0f17]">
                            {card.brand} •••• {card.last4}
                          </span>
                          {card.isDefault && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-800">
                              <Star className="w-2.5 h-2.5" />
                              DEFAULT
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">
                          {card.cardholderName
                            ? `${card.cardholderName} · `
                            : ""}
                          {card.expiry ? `Expires ${card.expiry}` : "Saved Card"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!card.isDefault && (
                        <button
                          type="button"
                          disabled={busyCardId === card.id}
                          onClick={() => handleSetDefault(card)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b0f17] hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyCardId === card.id}
                        onClick={() => handleDeleteCard(card)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-700 hover:border-red-300 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. Subscription Plan Section */}
          {hasActiveSub && subscription && (
            <section className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  Active Subscription
                </div>
                <h2 className="text-xl font-bold text-[#0b0f17]">
                  {subscription.planName} — ${subscription.amount}/
                  {subscription.billingCycle === "yearly" ? "year" : "month"}
                </h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Next automatic charge:{" "}
                    <strong className="text-[#0b0f17]">
                      {new Date(
                        subscription.nextBillingDate
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </strong>
                  </span>
                  <span>
                    Auto-Renew:{" "}
                    <strong
                      className={
                        subscription.autoRenew
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }
                    >
                      {subscription.autoRenew ? "ON" : "PAUSED"}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href="/dashboard"
                  className="rounded-xl bg-[#0b0f17] px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  disabled={togglingRenew}
                  onClick={handleToggleAutoRenew}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {togglingRenew
                    ? "Updating..."
                    : subscription.autoRenew
                      ? "Pause Auto-Renew"
                      : "Resume Auto-Renew"}
                </button>
              </div>
            </section>
          )}

          {/* 3. Choose / Upgrade Subscription Plan (3 Tiers + Monthly/Yearly) */}
          <section className="glass-panel rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                  {hasActiveSub ? "SWITCH OR UPGRADE PLAN" : "ACTIVATE WORKSPACE"}
                </div>
                <h2 className="text-lg font-bold text-[#0b0f17]">
                  {hasActiveSub
                    ? "Compare all three plans"
                    : "Choose a subscription plan to unlock domain protection"}
                </h2>
                <p className="text-xs text-slate-600">
                  Your card is automatically saved for seamless next-cycle
                  renewal. Cancel or pause auto-renew anytime.
                </p>
              </div>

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
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded ${
                      selectedCycle === "yearly"
                        ? "bg-[#c8ff2e] text-[#0b0f17]"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    SAVE
                  </span>
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {PLAN_TIER_ORDER.map((tierKey) => {
                const bundle = initialTiers[tierKey];
                const p = bundle[selectedCycle];
                const active = selectedTier === tierKey;
                const isCurrent =
                  hasActiveSub &&
                  subscription?.planTier === tierKey &&
                  subscription?.billingCycle === selectedCycle;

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
                          {bundle.name}
                        </span>
                        {isCurrent ? (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                            CURRENT
                          </span>
                        ) : bundle.badge ? (
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                              active
                                ? "bg-white/15 text-white"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {bundle.badge}
                          </span>
                        ) : null}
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
                        {selectedCycle === "yearly" && p.originalAmount && (
                          <span className="text-xs font-mono line-through text-slate-400 ml-1">
                            ${p.originalAmount}
                          </span>
                        )}
                      </div>

                      {selectedCycle === "yearly" && p.savingsBadge && (
                        <div className="mt-2">
                          <span
                            className={`inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                              active
                                ? "bg-[#c8ff2e] text-[#0b0f17]"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {p.savingsBadge}
                          </span>
                        </div>
                      )}

                      <p
                        className={`mt-2.5 text-xs leading-snug ${
                          active ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {bundle.tagline}
                      </p>
                    </div>

                    <ul className="mt-4 pt-3 border-t border-current/10 space-y-1.5 text-[11px]">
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

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
              <div className="text-xs text-slate-600">
                {defaultCard ? (
                  <span>
                    Selected:{" "}
                    <strong className="text-[#0b0f17]">{plan.name}</strong> ·
                    Ready to charge{" "}
                    <strong className="font-mono text-[#0b0f17]">
                      {defaultCard.brand} •••• {defaultCard.last4}
                    </strong>
                  </span>
                ) : (
                  <span>
                    Selected:{" "}
                    <strong className="text-[#0b0f17]">{plan.name}</strong> ·
                    Enter your card details on the next step.
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {defaultCard ? (
                  <>
                    <button
                      type="button"
                      disabled={chargingSavedId === defaultCard.id}
                      onClick={() => handlePayWithSavedCard(defaultCard)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {chargingSavedId === defaultCard.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          Pay ${plan.amount} &amp;{" "}
                          {hasActiveSub ? "Switch Plan" : "Subscribe"}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubscribeModalOpen(true)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] cursor-pointer"
                    >
                      Use Different Card
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSubscribeModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    Subscribe to {selectedBundle.name} — ${plan.amount}/
                    {selectedCycle === "yearly" ? "yr" : "mo"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Modal 1: Add Card Standalone (No Subscription Required) */}
      {addCardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Add Payment Card
                  </h2>
                  <p className="text-xs text-slate-500">
                    Save a card for future billing — no charge today
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddCardModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <PayPalCardForm
                mode="vault_only"
                submitLabel="Save Card"
                onSuccess={({ paymentMethod: pm }) => {
                  if (pm) {
                    setPaymentMethods((prev) => [
                      pm,
                      ...prev.filter((m) => m.id !== pm.id),
                    ]);
                  }
                  setAddCardModalOpen(false);
                  showToast("Card securely added to your Payment Methods.");
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Subscribe & Pay with Card (Auto-Saves Card) */}
      {subscribeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0b0f17] flex items-center justify-center text-[#c8ff2e]">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Complete Subscription
                  </h2>
                  <p className="text-xs font-mono text-slate-500">
                    {plan.name} · ${plan.amount}/
                    {selectedCycle === "yearly" ? "year" : "month"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubscribeModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <PayPalCardForm
                mode="subscribe"
                planTier={selectedTier}
                billingCycle={selectedCycle}
                submitLabel={`Pay $${plan.amount} & Activate ${selectedBundle.name}`}
                onSuccess={({ subscription: sub, paymentMethod: pm }) => {
                  if (sub) setSubscription(sub);
                  if (pm) {
                    setPaymentMethods((prev) => [
                      pm,
                      ...prev
                        .filter((m) => m.id !== pm.id)
                        .map((m) => ({ ...m, isDefault: false })),
                    ]);
                  }
                  setSubscribeModalOpen(false);
                  showToast(
                    "Payment successful! Card saved and domain access unlocked."
                  );
                  router.refresh();
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
