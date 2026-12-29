"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

interface TermsConsentModalProps {
  initialOpen: boolean;
}

export function TermsConsentModal({ initialOpen }: TermsConsentModalProps) {
  const [open, setOpen] = useState(initialOpen);
  const [accepting, setAccepting] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleAccept() {
    setError(null);
    setAccepting(true);
    try {
      const res = await fetch("/api/account/terms", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Unable to save acceptance. Please try again.");
        setAccepting(false);
        return;
      }
      setOpen(false);
    } catch {
      setError("Network error while saving your consent.");
      setAccepting(false);
    }
  }

  async function handleDecline() {
    setDeclining(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      window.location.assign("/");
    } catch {
      window.location.assign("/");
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0b0f17] flex items-center justify-center text-[#c8ff2e] shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="terms-modal-title"
                className="text-base sm:text-lg font-bold text-[#0b0f17]"
              >
                Terms &amp; Conditions and Privacy Policy
              </h2>
              <p className="text-xs font-mono text-slate-500">
                Please review and accept to continue using Access Guards
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-mono font-bold text-emerald-800">
            <ShieldCheck className="w-3 h-3" />
            v1.0
          </span>
        </div>

        {/* Scrollable Terms Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
            <div>
              <h3 className="font-bold text-[#0b0f17] mb-1">
                1. Authorized Monitoring Only
              </h3>
              <p>
                You confirm that you own or hold explicit authorization to
                monitor authentication activity for every Admin Console you
                register in Access Guards.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-[#0b0f17] mb-1">
                2. API Keys &amp; Account Security
              </h3>
              <p>
                You are responsible for keeping your password, Two-Factor
                Authentication device, and generated API keys confidential.
                Rotate any compromised API key immediately from your dashboard.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-[#0b0f17] mb-1">
                3. Subscriptions &amp; Recurring Billing
              </h3>
              <p>
                Paid plans renew automatically on your selected Monthly or
                Yearly billing cycle using your vaulted payment method until you
                pause auto-renewal in Payment Methods.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-[#0b0f17] mb-1">
                4. Privacy &amp; Telemetry Data
              </h3>
              <p>
                Access Guards processes login IP addresses, resolved geolocation,
                and device metadata strictly to detect anomalies, send security
                alerts, and maintain your encrypted audit ledger. We never sell
                your data.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-[#0b0f17] mb-1">
                5. Advisory Risk Scoring &amp; Liability
              </h3>
              <p>
                Anomaly scores and geo-velocity alerts assist your security
                operations and should be combined with your organization&apos;s
                own access controls.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:text-[#0b0f17] underline"
            >
              Read Full Terms &amp; Conditions
              <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:text-[#0b0f17] underline"
            >
              Read Full Privacy Policy
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Accept / Decline Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={accepting || declining}
            onClick={handleDecline}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-red-700 hover:bg-red-50 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {declining ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
            Decline &amp; Sign Out
          </button>

          <button
            type="button"
            disabled={accepting || declining}
            onClick={handleAccept}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-6 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {accepting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#c8ff2e]" />
            )}
            Accept &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
}
