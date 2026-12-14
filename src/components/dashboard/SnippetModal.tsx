"use client";

import React, { useState } from "react";
import { X, Copy, Check, Terminal, KeyRound } from "lucide-react";
import type { DomainItem } from "@/types/dashboard";

interface SnippetModalProps {
  domain: DomainItem | null;
  onClose: () => void;
}

export function SnippetModal({ domain, onClose }: SnippetModalProps) {
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  if (!domain) return null;

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";

  const snippet = `// Send login telemetry from ${domain.hostname} on every authentication
// City, country, and ISP are automatically resolved from ipAddress
await fetch("${origin}/api/ingest/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "${domain.apiKey}"
  },
  body: JSON.stringify({
    accountEmail: user.email,
    ipAddress: req.headers.get("x-forwarded-for") ?? req.ip,
    device: req.headers.get("user-agent")
  })
});`;

  async function copyText(text: string, type: "key" | "snippet") {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "key") {
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 1800);
      } else {
        setCopiedSnippet(true);
        setTimeout(() => setCopiedSnippet(false), 1800);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0b0f17]">
                Telemetry Integration — {domain.hostname}
              </h2>
              <p className="text-xs font-mono text-slate-500">
                Stream real login events to AccessGuard&apos;s anomaly engine
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* API Key Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-emerald-700" />
                Domain Telemetry API Key
              </span>
              <button
                type="button"
                onClick={() => copyText(domain.apiKey, "key")}
                className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                {copiedKey ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Key
                  </>
                )}
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-xs text-emerald-800 font-semibold break-all">
              {domain.apiKey}
            </div>
          </div>

          {/* DNS Verification Token */}
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
              DNS TXT Verification Record
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-xs text-slate-700 break-all">
              TXT _accessguard.{domain.hostname} &quot;{domain.verificationToken}&quot;
            </div>
          </div>

          {/* High-Contrast Dark Code Snippet */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
              <span>Server-Side Login Hook (Node / Next.js)</span>
              <button
                type="button"
                onClick={() => copyText(snippet, "snippet")}
                className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                {copiedSnippet ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Snippet
                  </>
                )}
              </button>
            </div>
            <pre className="rounded-xl border border-slate-900 bg-[#0b0f17] p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
