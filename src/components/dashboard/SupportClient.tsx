"use client";

import React, { useMemo, useState } from "react";
import {
  Menu,
  Plus,
  LifeBuoy,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  Headphones,
  MessageSquare,
} from "lucide-react";
import { ParticleField } from "@/components/ParticleField";
import { ClientSidebar } from "@/components/dashboard/ClientSidebar";
import type { QuotaInfo, UserProfile } from "@/types/dashboard";

export interface SupportTicketItem {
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

interface SupportClientProps {
  user: UserProfile;
  quota: QuotaInfo;
  openAlertsCount: number;
  initialTickets: SupportTicketItem[];
}

const CATEGORY_LABELS: Record<string, string> = {
  general: "General Question",
  api_integration: "API & Webhook Integration",
  billing: "Billing & Subscriptions",
  security_incident: "Security Incident",
  account_2fa: "Account & 2FA",
};

function statusBadgeStyle(status: string) {
  switch (status) {
    case "open":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "in_progress":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "awaiting_user":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "resolved":
    case "closed":
      return "bg-slate-100 text-slate-600 border-slate-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export function SupportClient({
  user,
  quota,
  openAlertsCount,
  initialTickets,
}: SupportClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tickets, setTickets] = useState<SupportTicketItem[]>(initialTickets);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTickets[0]?.id || null
  );
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Create Ticket Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("api_integration");
  const [priority, setPriority] = useState("medium");
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Reply box
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  const filteredTickets = useMemo(() => {
    if (statusFilter === "all") return tickets;
    return tickets.filter((t) => t.status === statusFilter);
  }, [tickets, statusFilter]);

  const activeTicket = useMemo(
    () =>
      tickets.find((t) => t.id === selectedId) || filteredTickets[0] || null,
    [tickets, selectedId, filteredTickets]
  );

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);

    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "dashboard",
          subject,
          category,
          priority,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Unable to create ticket.");
        setCreating(false);
        return;
      }

      setTickets((prev) => [data.ticket, ...prev]);
      setSelectedId(data.ticket.id);
      setSubject("");
      setMessage("");
      setCategory("api_integration");
      setPriority("medium");
      setCreateOpen(false);
      showToast(`Ticket ${data.ticket.ticketNumber} created.`);
    } catch {
      setCreateError("Network error while creating ticket.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSendingReply(true);

    try {
      const res = await fetch(`/api/support/tickets/${activeTicket.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyText }),
      });
      const data = await res.json();
      if (res.ok && data.ticket) {
        setTickets((prev) =>
          prev.map((t) => (t.id === data.ticket.id ? data.ticket : t))
        );
        setReplyText("");
      }
    } finally {
      setSendingReply(false);
    }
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
                  Support Tickets
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-800">
                  <Headphones className="w-3.5 h-3.5" />
                  HUMAN ENGINEERING DESK
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Support Ticket
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: "All Tickets" },
                { id: "open", label: "Open" },
                { id: "in_progress", label: "In Progress" },
                { id: "awaiting_user", label: "Awaiting Reply" },
                { id: "resolved", label: "Resolved" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-mono font-bold transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? "bg-[#0b0f17] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-[#0b0f17]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono text-slate-500">
              {filteredTickets.length}{" "}
              {filteredTickets.length === 1 ? "ticket" : "tickets"}
            </span>
          </div>

          {tickets.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto">
                <LifeBuoy className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#0b0f17]">
                  No support tickets yet
                </h2>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Need help integrating an Admin Console, configuring 2FA, or
                  investigating an unusual login? Create a ticket to reach a
                  human security engineer directly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Support Ticket
              </button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Left Ticket List */}
              <div className="lg:col-span-5 space-y-2.5">
                {filteredTickets.map((t) => {
                  const selected = activeTicket?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedId(t.id)}
                      className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                        selected
                          ? "border-[#0b0f17] bg-[#0b0f17] text-white shadow-md"
                          : "border-slate-200 bg-white text-[#0b0f17] hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            selected ? "text-[#c8ff2e]" : "text-emerald-700"
                          }`}
                        >
                          {t.ticketNumber}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                            selected
                              ? "bg-white/15 text-white border-white/20"
                              : statusBadgeStyle(t.status)
                          }`}
                        >
                          {t.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm font-bold truncate">
                        {t.subject}
                      </div>
                      <div
                        className={`mt-1.5 flex items-center justify-between text-[11px] font-mono ${
                          selected ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        <span>{CATEGORY_LABELS[t.category] || t.category}</span>
                        <span className="uppercase">{t.priority}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Ticket Conversation Thread */}
              <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden flex flex-col min-h-[460px]">
                {activeTicket ? (
                  <>
                    <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-emerald-700">
                            {activeTicket.ticketNumber}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${statusBadgeStyle(
                              activeTicket.status
                            )}`}
                          >
                            {activeTicket.status.replace("_", " ")}
                          </span>
                          <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-slate-700">
                            {activeTicket.priority}
                          </span>
                        </div>
                        <h2 className="text-base font-bold text-[#0b0f17]">
                          {activeTicket.subject}
                        </h2>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                          <Clock className="w-3 h-3" />
                          Opened{" "}
                          {new Date(activeTicket.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px] bg-white">
                      {activeTicket.messages.map((m, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl p-3.5 text-xs leading-relaxed ${
                            m.sender === "user"
                              ? "bg-slate-50 border border-slate-200 ml-6"
                              : m.sender === "admin"
                                ? "bg-emerald-50 border border-emerald-200 mr-6"
                                : "bg-slate-100/70 border border-slate-200 text-slate-500 italic"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5 font-mono text-[10px]">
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

                    {activeTicket.status !== "closed" && (
                      <form
                        onSubmit={handleSendReply}
                        className="p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a follow-up reply..."
                          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={sendingReply || !replyText.trim()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0f17] px-4 py-2.5 text-xs font-mono font-bold uppercase text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                        >
                          {sendingReply ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5 text-[#c8ff2e]" />
                          )}
                          Send
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-10 text-slate-500 text-xs gap-2">
                    <MessageSquare className="w-6 h-6 text-slate-400" />
                    Select a ticket to view the conversation.
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Create Support Ticket Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0b0f17] flex items-center justify-center text-[#c8ff2e]">
                  <LifeBuoy className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Create Support Ticket
                  </h2>
                  <p className="text-xs text-slate-500">
                    Reach our human security engineering team directly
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

            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              {createError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Need help integrating Next.js login webhook"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  >
                    <option value="api_integration">
                      API &amp; Webhook Integration
                    </option>
                    <option value="security_incident">Security Incident</option>
                    <option value="billing">Billing &amp; Subscriptions</option>
                    <option value="account_2fa">Account &amp; 2FA</option>
                    <option value="general">General Question</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share relevant details, console hostname, or error messages..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                >
                  {creating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 text-[#c8ff2e]" />
                  )}
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
