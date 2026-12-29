"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Headphones,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestHumanHandoff?: boolean;
  quickLinks?: Array<{ label: string; href: string }>;
}

interface AiChatWidgetProps {
  user?: {
    name: string;
    email: string;
  } | null;
}

const STARTER_PROMPTS = [
  "How do I integrate my API key?",
  "Compare Starter, Pro & Enterprise pricing",
  "How does 2FA & login alerting work?",
  "Talk to a human agent",
];

function renderFormattedText(text: string) {
  return text.split("\n").map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : ""}>
        {parts.map((part, i) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={i} className="font-bold text-[#0b0f17]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={i}
                className="font-mono text-[11px] bg-slate-200/80 text-emerald-900 px-1 py-0.5 rounded"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={i}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

export function AiChatWidget({ user }: AiChatWidgetProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"chat" | "human" | "human_sent">("chat");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm **Access Guards AI**. Ask me about Admin Consoles, API key integration, anomaly detection, 2FA, or pricing—or click **Talk to Human** anytime to connect with a live engineer.",
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  // Human handoff form state
  const [hName, setHName] = useState(user?.name || "");
  const [hEmail, setHEmail] = useState(user?.email || "");
  const [hSubject, setHSubject] = useState("");
  const [hMessage, setHMessage] = useState("");
  const [hSubmitting, setHSubmitting] = useState(false);
  const [hError, setHError] = useState<string | null>(null);
  const [createdTicketNumber, setCreatedTicketNumber] = useState<string | null>(
    null
  );

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && mode === "chat") {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, thinking, open, mode]);

  // Hide floating chat on standalone Admin portal
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || thinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setThinking(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "I couldn't process that right now. Click **Talk to Human** to reach our team directly.",
          suggestHumanHandoff: Boolean(data.suggestHumanHandoff),
          quickLinks: Array.isArray(data.quickLinks)
            ? data.quickLinks
            : undefined,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            "Connection interrupted. Please try again or click **Talk to Human** to open a support ticket.",
          suggestHumanHandoff: true,
        },
      ]);
    } finally {
      setThinking(false);
    }
  }

  async function handleHumanSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHError(null);
    setHSubmitting(true);

    const transcript = messages
      .filter((m) => m.id !== "welcome")
      .slice(-8)
      .map((m) => `${m.role === "user" ? "User" : "AI"}: ${m.content}`)
      .join("\n");

    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "ai_handoff",
          name: hName,
          email: hEmail,
          subject: hSubject || "Live Human Support Request",
          message: hMessage,
          category: "general",
          priority: "high",
          transcript,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setHError(data.error || "Unable to connect to support right now.");
        setHSubmitting(false);
        return;
      }

      setCreatedTicketNumber(data.ticket?.ticketNumber || "AG-SUPPORT");
      setHSubject("");
      setHMessage("");
      setMode("human_sent");
    } catch {
      setHError("Network error while submitting your request.");
    } finally {
      setHSubmitting(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Window */}
      <div
        className={`mb-3 w-[calc(100vw-2.5rem)] sm:w-[395px] h-[560px] max-h-[calc(100vh-6.5rem)] rounded-2xl border border-slate-200 bg-white shadow-[0_24px_64px_-16px_rgba(11,15,23,0.3)] flex flex-col overflow-hidden origin-bottom-right transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-4 pointer-events-none hidden"
        }`}
      >
        {/* Header */}
        <div className="px-4 py-3.5 bg-[#0b0f17] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#c8ff2e] shrink-0">
              {mode === "chat" ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <Headphones className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight truncate">
                {mode === "chat" ? "Access Guards AI" : "Human Security Support"}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff2e] animate-pulse" />
                {mode === "chat"
                  ? "Trained on Access Guards"
                  : "Direct Engineer Escalation"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {mode === "chat" && (
              <button
                type="button"
                onClick={() => {
                  setHError(null);
                  setMode("human");
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-[#c8ff2e] hover:text-[#0b0f17] px-2.5 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#c8ff2e] transition-colors cursor-pointer"
              >
                <Headphones className="w-3 h-3" />
                Human
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {mode === "human" ? (
          <form
            onSubmit={handleHumanSubmit}
            className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-[#f8fafc]"
          >
            <button
              type="button"
              onClick={() => setMode("chat")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0b0f17] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to AI Chat
            </button>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#0b0f17]">
                Connect with a Human Engineer
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                We&apos;ll create a tracked support ticket and attach your AI
                chat transcript automatically.
              </p>
            </div>

            {hError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{hError}</span>
              </div>
            )}

            {!user && (
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={hName}
                  onChange={(e) => setHName(e.target.value)}
                  placeholder="Your Name"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={hEmail}
                  onChange={(e) => setHEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>
            )}

            <input
              type="text"
              required
              value={hSubject}
              onChange={(e) => setHSubject(e.target.value)}
              placeholder="Subject (e.g. Help with API integration)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
            />

            <textarea
              rows={4}
              required
              value={hMessage}
              onChange={(e) => setHMessage(e.target.value)}
              placeholder="Describe what you need help with..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none resize-none"
            />

            <button
              type="submit"
              disabled={hSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              {hSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Headphones className="w-4 h-4 text-[#c8ff2e]" />
                  Submit to Human Engineer
                </>
              )}
            </button>
          </form>
        ) : mode === "human_sent" ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4 bg-[#f8fafc]">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-mono font-bold uppercase text-emerald-700">
                TICKET {createdTicketNumber}
              </div>
              <h3 className="text-base font-bold text-[#0b0f17]">
                Escalated to Human Support
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-xs">
                A human security engineer has received your request along with
                your chat context and will respond shortly.
              </p>
            </div>
            <div className="flex flex-col w-full gap-2 pt-2">
              {user && (
                <Link
                  href="/dashboard/support"
                  onClick={() => setOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0b0f17] px-4 py-2.5 text-xs font-mono font-bold uppercase text-white hover:bg-emerald-700"
                >
                  View in Support Tickets
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMode("chat")}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0b0f17] hover:bg-slate-100 cursor-pointer"
              >
                Return to AI Chat
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#f8fafc]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#0b0f17] text-white rounded-br-sm"
                        : "bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-2xs"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <span>{msg.content}</span>
                    ) : (
                      renderFormattedText(msg.content)
                    )}
                  </div>

                  {/* Quick Links & Human Handoff CTA */}
                  {msg.role === "assistant" &&
                    (msg.quickLinks?.length || msg.suggestHumanHandoff) && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
                        {msg.suggestHumanHandoff && (
                          <button
                            type="button"
                            onClick={() => setMode("human")}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0b0f17] px-2.5 py-1.5 text-[11px] font-mono font-bold text-[#c8ff2e] hover:bg-emerald-700 hover:text-white transition-colors cursor-pointer"
                          >
                            <Headphones className="w-3 h-3" />
                            Connect to a Human
                          </button>
                        )}
                        {msg.quickLinks?.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0b0f17] hover:border-emerald-600 hover:text-emerald-700 transition-colors"
                          >
                            {link.label}
                            <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              {/* Starter Prompts on fresh chat */}
              {messages.length === 1 && !thinking && (
                <div className="pt-2 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-1">
                    SUGGESTED QUESTIONS
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#0b0f17] hover:text-[#0b0f17] transition-colors cursor-pointer text-left"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Typing Indicator */}
              {thinking && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-3 flex items-center gap-1.5 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Access Guards AI anything..."
                className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0b0f17] placeholder-slate-400 focus:bg-white focus:border-[#0b0f17] focus:outline-none"
              />
              <button
                type="submit"
                disabled={thinking || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-[#0b0f17] text-white flex items-center justify-center hover:bg-emerald-700 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Access Guards AI Chat" : "Open Access Guards AI Chat"}
        className="group inline-flex items-center gap-2.5 rounded-full bg-[#0b0f17] text-white pl-4 pr-5 py-3 shadow-[0_14px_34px_-8px_rgba(11,15,23,0.45)] hover:bg-emerald-700 transition-all cursor-pointer border border-white/10"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c8ff2e] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#c8ff2e]" />
        </span>
        {open ? (
          <X className="w-4 h-4" />
        ) : (
          <MessageSquare className="w-4 h-4 text-[#c8ff2e]" />
        )}
        <span className="text-xs font-mono font-bold uppercase tracking-wider">
          {open ? "Close" : "AI Support"}
        </span>
      </button>
    </div>
  );
}
