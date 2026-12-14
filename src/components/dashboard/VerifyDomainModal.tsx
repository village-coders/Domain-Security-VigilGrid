"use client";

import React, { useState } from "react";
import {
  X,
  Globe,
  Code2,
  Copy,
  Check,
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { DomainItem } from "@/types/dashboard";

interface VerifyDomainModalProps {
  domain: DomainItem | null;
  onClose: () => void;
  onVerified: (updated: DomainItem) => void;
}

type MethodTab = "dns_txt" | "meta_tag";

export function VerifyDomainModal({
  domain,
  onClose,
  onVerified,
}: VerifyDomainModalProps) {
  const [method, setMethod] = useState<MethodTab>("dns_txt");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (!domain) return null;

  const dnsHost = `_accessguard.${domain.hostname}`;
  const metaSnippet = `<meta name="accessguard-verification" content="${domain.verificationToken}" />`;

  async function copyValue(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleVerify() {
    if (!domain) return;
    setChecking(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/domains/${domain.id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Unable to verify domain ownership.",
        });
        return;
      }

      if (data.verified) {
        setFeedback({
          type: "success",
          message: data.detail || "Domain ownership verified successfully.",
        });
        if (data.domain) {
          onVerified(data.domain);
        }
      } else {
        setFeedback({
          type: "error",
          message:
            data.detail ||
            "Verification record not detected yet. Please check your configuration and try again.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while checking domain verification.",
      });
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
                domain.verified
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-amber-50 border-amber-200 text-amber-700"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0b0f17]">
                Verify Domain Ownership
              </h2>
              <p className="text-xs font-mono text-slate-500">
                {domain.hostname}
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
          {domain.verified && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Ownership verified via{" "}
                  <strong className="font-mono uppercase">
                    {domain.verificationMethod === "meta_tag"
                      ? "HTML Meta Tag"
                      : "DNS TXT Record"}
                  </strong>
                  .
                </span>
              </div>
              {domain.verifiedAt && (
                <span className="font-mono text-[11px] text-emerald-700 shrink-0">
                  {new Date(domain.verifiedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          )}

          {/* Method Selector Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMethod("dns_txt");
                setFeedback(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                method === "dns_txt"
                  ? "bg-white text-[#0b0f17] shadow-xs border border-slate-200"
                  : "text-slate-600 hover:text-[#0b0f17] border border-transparent"
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700" />
              DNS TXT Record
              <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                Recommended
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod("meta_tag");
                setFeedback(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                method === "meta_tag"
                  ? "bg-white text-[#0b0f17] shadow-xs border border-slate-200"
                  : "text-slate-600 hover:text-[#0b0f17] border border-transparent"
              }`}
            >
              <Code2 className="w-3.5 h-3.5 text-sky-700" />
              HTML Meta Tag
            </button>
          </div>

          {method === "dns_txt" ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Add the following{" "}
                <span className="font-mono font-bold text-[#0b0f17]">TXT</span>{" "}
                record at your DNS provider (Cloudflare, Namecheap, Route 53,
                GoDaddy). You may attach it to{" "}
                <span className="font-mono font-bold text-[#0b0f17]">
                  _accessguard
                </span>{" "}
                or your root record (
                <span className="font-mono font-bold text-[#0b0f17]">@</span>).
              </p>

              <div className="rounded-xl border border-slate-200 bg-slate-50 divide-y divide-slate-200 text-xs font-mono">
                <div className="flex items-center justify-between px-4 py-2.5 gap-3">
                  <span className="text-slate-500">TYPE</span>
                  <span className="text-emerald-800 font-bold">TXT</span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 gap-3">
                  <span className="text-slate-500 shrink-0">HOST / NAME</span>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[#0b0f17] font-semibold truncate">
                      {dnsHost}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue("host", dnsHost)}
                      className="text-slate-500 hover:text-emerald-700 shrink-0 cursor-pointer"
                      title="Copy host"
                    >
                      {copiedKey === "host" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 gap-3">
                  <span className="text-slate-500 shrink-0">VALUE</span>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-emerald-800 font-semibold truncate">
                      {domain.verificationToken}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyValue("token", domain.verificationToken)
                      }
                      className="text-slate-500 hover:text-emerald-700 shrink-0 cursor-pointer"
                      title="Copy value"
                    >
                      {copiedKey === "token" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Paste this{" "}
                <span className="font-mono font-bold text-[#0b0f17]">
                  &lt;meta&gt;
                </span>{" "}
                tag inside the{" "}
                <span className="font-mono font-bold text-[#0b0f17]">
                  &lt;head&gt;
                </span>{" "}
                section of your homepage at{" "}
                <span className="font-mono font-bold text-[#0b0f17]">
                  https://{domain.hostname}
                </span>
                , then click Verify Now.
              </p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-600">
                  <span>HTML HEAD TAG</span>
                  <button
                    type="button"
                    onClick={() => copyValue("meta", metaSnippet)}
                    className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  >
                    {copiedKey === "meta" ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Tag
                      </>
                    )}
                  </button>
                </div>
                <pre className="rounded-xl border border-slate-900 bg-[#0b0f17] p-3.5 text-xs font-mono text-[#c8ff2e] overflow-x-auto">
                  <code>{metaSnippet}</code>
                </pre>
              </div>
            </div>
          )}

          {feedback && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {feedback.type === "success" ? (
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              disabled={checking}
              onClick={handleVerify}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition-all cursor-pointer"
            >
              {checking ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Checking{" "}
                  {method === "dns_txt" ? "DNS Records..." : "HTML Head..."}
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  {domain.verified ? "Re-verify Now" : "Verify Now"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
