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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-700/70">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h2
                className="text-base font-semibold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Telemetry Integration — {domain.hostname}
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Stream real login events to AccessGuard&apos;s anomaly engine
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* API Key Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                Domain Telemetry API Key
              </span>
              <button
                type="button"
                onClick={() => copyText(domain.apiKey, "key")}
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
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
            <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-4 py-2.5 font-mono text-xs text-emerald-300 break-all">
              {domain.apiKey}
            </div>
          </div>

          {/* DNS Verification Token */}
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Optional TXT Verification Record
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 font-mono text-xs text-slate-300">
              TXT @ &quot;{domain.verificationToken}&quot;
            </div>
          </div>

          {/* Code Snippet */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-400">
              <span>Server-Side Login Hook (Node / Next.js)</span>
              <button
                type="button"
                onClick={() => copyText(snippet, "snippet")}
                className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 cursor-pointer"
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
            <pre className="rounded-xl border border-slate-800 bg-slate-950/95 p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
