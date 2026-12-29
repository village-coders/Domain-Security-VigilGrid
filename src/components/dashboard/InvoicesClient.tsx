"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  ShieldAlert,
  Receipt,
  LogOut,
  Plus,
  Search,
  Printer,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Menu,
  Eye,
  Loader2,
  CreditCard,
  BookOpen,
  Settings,
  KeyRound,
  LifeBuoy,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ParticleField } from "@/components/ParticleField";
import type { SerializedInvoice } from "@/lib/invoice-utils";
import type { QuotaInfo, UserProfile } from "@/types/dashboard";

interface InvoicesClientProps {
  user: UserProfile;
  initialInvoices: SerializedInvoice[];
  quota: QuotaInfo;
  isAdmin?: boolean;
}

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function InvoicesClient({
  user,
  initialInvoices,
  quota,
  isAdmin = false,
}: InvoicesClientProps) {
  const router = useRouter();
  const [invoices, setInvoices] = useState<SerializedInvoice[]>(initialInvoices);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoice, setSelectedInvoice] =
    useState<SerializedInvoice | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Create form state
  const [planName, setPlanName] = useState("Access Guards Pro — Monthly");
  const [billingPeriod, setBillingPeriod] = useState(
    new Date().toLocaleString("en-US", { month: "short", year: "numeric" })
  );
  const [description, setDescription] = useState(
    "Domain Security & Geo-IP Login Defense Subscription"
  );
  const [amount, setAmount] = useState("29");
  const [paymentMethod, setPaymentMethod] = useState("Visa •••• 4242");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }

  const totals = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let overdueCount = 0;
    for (const inv of invoices) {
      if (inv.status === "paid") paid += inv.total;
      else pending += inv.total;
      if (inv.status === "overdue") overdueCount += 1;
    }
    return { paid, pending, overdueCount };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.planName.toLowerCase().includes(q) ||
        inv.billingPeriod.toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, searchQuery]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleMarkPaid(invoice: SerializedInvoice) {
    setUpdatingId(invoice.id);
    try {
      const res = await fetch(`/api/invoices/${invoice.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "paid" }),
      });
      if (res.ok) {
        const data = await res.json();
        setInvoices((prev) =>
          prev.map((i) => (i.id === invoice.id ? data.invoice : i))
        );
        if (selectedInvoice?.id === invoice.id) {
          setSelectedInvoice(data.invoice);
        }
        showToast(`Invoice ${invoice.invoiceNumber} marked as paid.`);
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);

    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planName,
          billingPeriod,
          description,
          amount: Number(amount),
          paymentMethod,
          status: "pending",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Unable to create invoice.");
        setCreating(false);
        return;
      }

      setInvoices((prev) => [data.invoice, ...prev]);
      setCreateOpen(false);
      setCreating(false);
      showToast(`Generated invoice ${data.invoice.invoiceNumber}.`);
    } catch {
      setCreateError("Network error while creating invoice.");
      setCreating(false);
    }
  }

  function handleDownloadCsv(inv: SerializedInvoice) {
    const rows = [
      ["Invoice Number", inv.invoiceNumber],
      ["Status", inv.status.toUpperCase()],
      ["Billed To", `${user.name} (${user.email})`],
      ["Organization", user.organization || "—"],
      ["Plan", inv.planName],
      ["Billing Period", inv.billingPeriod],
      ["Issue Date", formatDate(inv.issueDate)],
      ["Due Date", formatDate(inv.dueDate)],
      ["Payment Method", inv.paymentMethod],
      [],
      ["Description", "Qty", "Unit Price", "Amount"],
      ...inv.items.map((item) => [
        item.description,
        String(item.quantity),
        formatCurrency(item.unitPrice, inv.currency),
        formatCurrency(item.amount, inv.currency),
      ]),
      [],
      ["Total", "", "", formatCurrency(inv.total, inv.currency)],
    ];

    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${inv.invoiceNumber}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      <ParticleField count={30} linkDistance={115} opacity={0.45} theme="light" />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-900 bg-[#0b0f17] px-4 py-3 text-sm text-white shadow-2xl print:hidden">
          <CheckCircle2 className="w-4 h-4 text-[#c8ff2e] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden print:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Static Left Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen w-72 shrink-0 flex flex-col justify-between border-r border-slate-200 bg-white p-5 overflow-y-auto transition-transform duration-200 print:hidden ${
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
            <div className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold bg-[#0b0f17] text-white shadow-xs">
              <span className="inline-flex items-center gap-3">
                <Receipt className="w-4 h-4 text-[#c8ff2e]" />
                Invoices &amp; Billing
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/15 text-[#c8ff2e]">
                {invoices.length}
              </span>
            </div>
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

          {/* Payment Method Summary Card */}
          <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
              <span>Billing Account</span>
              <CreditCard className="w-3.5 h-3.5 text-emerald-700" />
            </div>
            <div className="text-sm font-bold text-[#0b0f17]">
              {user.organization || user.name}
            </div>
            <div className="text-xs font-mono text-slate-500 truncate">
              {user.email}
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">Default Method</span>
              <span className="font-mono font-semibold text-[#0b0f17]">
                Visa •••• 4242
              </span>
            </div>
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

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto flex flex-col bg-telemetry-grid relative z-10 print:overflow-visible">
        {/* Top Header */}
        <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/90 backdrop-blur-xl print:hidden">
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
                  Invoices &amp; Billing
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300 shrink-0" />
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-mono font-bold text-slate-700 shrink-0">
                  MONTHLY STATEMENTS
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-all shadow-xs cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Generate Invoice
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-8 print:hidden">
          {/* KPI Summary Strip */}
          <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>TOTAL PAID</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="mt-3 text-3xl font-bold text-[#0b0f17] font-mono">
                {formatCurrency(totals.paid)}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Settled billing statements
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>BALANCE DUE</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div
                className={`mt-3 text-3xl font-bold font-mono ${
                  totals.pending > 0 ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                {formatCurrency(totals.pending)}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {totals.pending > 0
                  ? "Open balance awaiting settlement"
                  : "All invoices paid in full"}
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>TOTAL INVOICES</span>
                <Receipt className="w-4 h-4 text-sky-700" />
              </div>
              <div className="mt-3 text-3xl font-bold text-[#0b0f17] font-mono">
                {invoices.length}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Downloadable PDF &amp; CSV receipts
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                <span>ACCOUNT STANDING</span>
                <AlertCircle
                  className={`w-4 h-4 ${
                    totals.overdueCount > 0
                      ? "text-red-600"
                      : "text-emerald-700"
                  }`}
                />
              </div>
              <div
                className={`mt-3 text-2xl font-bold font-mono ${
                  totals.overdueCount > 0 ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {totals.overdueCount > 0 ? "OVERDUE" : "GOOD STANDING"}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {totals.overdueCount > 0
                  ? `${totals.overdueCount} invoice(s) past due`
                  : "No overdue billing items"}
              </p>
            </div>
          </section>

          {/* Invoices Table Section */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0b0f17]">
                  Billing Ledger
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Inspect itemized receipts, print PDF copies, or settle open
                  monthly invoices.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search invoice # or plan..."
                    className="rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>

            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Invoice #</th>
                      <th className="py-3.5 px-5">Plan &amp; Period</th>
                      <th className="py-3.5 px-5">Issued</th>
                      <th className="py-3.5 px-5">Due Date</th>
                      <th className="py-3.5 px-5">Amount</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-12 text-center text-sm text-slate-500"
                        >
                          No invoices match your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredInvoices.map((inv) => {
                        const badgeClass =
                          inv.status === "paid"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : inv.status === "overdue"
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-amber-50 text-amber-800 border-amber-200";

                        return (
                          <tr
                            key={inv.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-4 px-5 font-mono text-xs font-bold text-[#0b0f17]">
                              {inv.invoiceNumber}
                            </td>
                            <td className="py-4 px-5">
                              <div className="font-bold text-[#0b0f17] text-sm">
                                {inv.planName}
                              </div>
                              <div className="text-xs text-slate-500">
                                {inv.billingPeriod}
                              </div>
                            </td>
                            <td className="py-4 px-5 text-xs font-mono text-slate-600">
                              {formatDate(inv.issueDate)}
                            </td>
                            <td className="py-4 px-5 text-xs font-mono text-slate-600">
                              {formatDate(inv.dueDate)}
                            </td>
                            <td className="py-4 px-5 font-mono text-sm font-bold text-[#0b0f17]">
                              {formatCurrency(inv.total, inv.currency)}
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${badgeClass}`}
                              >
                                {inv.status}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <div className="inline-flex items-center gap-2">
                                {inv.status !== "paid" && (
                                  <button
                                    type="button"
                                    disabled={updatingId === inv.id}
                                    onClick={() => handleMarkPaid(inv)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 transition-colors cursor-pointer"
                                  >
                                    {updatingId === inv.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                    )}
                                    Mark Paid
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedInvoice(inv)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0b0f17] hover:border-[#0b0f17] transition-colors cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadCsv(inv)}
                                  title="Download CSV receipt"
                                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              </div>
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
        </main>
      </div>

      {/* Printable Invoice Receipt Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs overflow-y-auto print:static print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white text-[#0b0f17] shadow-2xl overflow-hidden print:border-0 print:shadow-none print:max-w-none">
            {/* Modal Action Bar (Hidden on Print) */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 print:hidden">
              <span className="font-mono text-xs font-bold text-slate-600">
                INVOICE PREVIEW · {selectedInvoice.invoiceNumber}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b0f17] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadCsv(selectedInvoice)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b0f17] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Sheet */}
            <div className="p-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-slate-200 pb-6">
                <div className="space-y-2">
                  <BrandLogo size="md" showTagline />
                  <p className="text-xs text-slate-500">
                    Access Guards Domain Security Systems
                    <br />
                    billing@accessguard.security
                  </p>
                </div>

                <div className="sm:text-right space-y-1.5">
                  <div className="text-2xl font-bold tracking-tight text-[#0b0f17]">
                    INVOICE
                  </div>
                  <div className="font-mono text-xs font-bold text-slate-600">
                    {selectedInvoice.invoiceNumber}
                  </div>
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${
                      selectedInvoice.status === "paid"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : selectedInvoice.status === "overdue"
                          ? "bg-red-50 text-red-700 border-red-300"
                          : "bg-amber-50 text-amber-800 border-amber-300"
                    }`}
                  >
                    {selectedInvoice.status}
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 text-xs">
                <div className="space-y-1">
                  <div className="font-mono font-bold uppercase tracking-wider text-slate-400">
                    Billed To
                  </div>
                  <div className="text-sm font-bold text-[#0b0f17]">
                    {user.organization || user.name}
                  </div>
                  <div className="text-slate-600">{user.name}</div>
                  <div className="font-mono text-slate-500">{user.email}</div>
                </div>

                <div className="sm:text-right space-y-1.5 font-mono">
                  <div>
                    <span className="text-slate-400">ISSUE DATE: </span>
                    <span className="font-semibold text-[#0b0f17]">
                      {formatDate(selectedInvoice.issueDate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">DUE DATE: </span>
                    <span className="font-semibold text-[#0b0f17]">
                      {formatDate(selectedInvoice.dueDate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">PERIOD: </span>
                    <span className="font-semibold text-[#0b0f17]">
                      {selectedInvoice.billingPeriod}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">METHOD: </span>
                    <span className="font-semibold text-[#0b0f17]">
                      {selectedInvoice.paymentMethod}
                    </span>
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-slate-500">
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4 text-right">Qty</th>
                      <th className="py-3 px-4 text-right">Unit Price</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {selectedInvoice.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-3.5 px-4 font-medium text-[#0b0f17]">
                          {item.description}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                          {item.quantity}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                          {formatCurrency(
                            item.unitPrice,
                            selectedInvoice.currency
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0b0f17]">
                          {formatCurrency(
                            item.amount,
                            selectedInvoice.currency
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-full sm:w-64 space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>
                      {formatCurrency(
                        selectedInvoice.subtotal,
                        selectedInvoice.currency
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tax</span>
                    <span>
                      {formatCurrency(
                        selectedInvoice.tax,
                        selectedInvoice.currency
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-[#0b0f17]">
                    <span>Total Due</span>
                    <span>
                      {formatCurrency(
                        selectedInvoice.total,
                        selectedInvoice.currency
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {selectedInvoice.notes && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                  <strong className="text-[#0b0f17]">Notes:</strong>{" "}
                  {selectedInvoice.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generate Invoice Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs print:hidden">
          <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Generate Monthly Invoice
                  </h2>
                  <p className="text-xs font-mono text-slate-500">
                    Create a new itemized billing statement
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-6 space-y-4">
              {createError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
                  Plan / Statement Title
                </label>
                <input
                  type="text"
                  required
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
                    Billing Period
                  </label>
                  <input
                    type="text"
                    required
                    value={billingPeriod}
                    onChange={(e) => setBillingPeriod(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
                    Amount (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
                  Line Item Description
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
                  Payment Method
                </label>
                <input
                  type="text"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Create Invoice
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
