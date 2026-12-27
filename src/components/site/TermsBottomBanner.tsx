"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, ShieldCheck, Check, X, ChevronDown, ChevronUp } from "lucide-react";

const STORAGE_KEY = "accessguard_terms_consent_v1";

export function TermsBottomBanner() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "accepted" || saved === "declined") {
        return;
      }
    } catch {
      // Ignore storage restrictions
    }

    setMounted(true);
    const enterTimer = window.setTimeout(() => {
      setVisible(true);
    }, 450);

    return () => window.clearTimeout(enterTimer);
  }, []);

  function handleDecision(choice: "accepted" | "declined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Ignore storage restrictions
    }

    // Slide back down smoothly before unmounting
    setVisible(false);
    window.setTimeout(() => {
      setMounted(false);
    }, 500);
  }

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-label="Terms and Conditions Consent"
      className={`fixed inset-x-0 bottom-0 z-50 px-4 sm:px-6 pb-4 sm:pb-6 pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible
          ? "translate-y-0 opacity-100"
          : "translate-y-[120%] opacity-0"
      }`}
    >
      <div className="max-w-[1120px] mx-auto pointer-events-auto rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-xl shadow-[0_-12px_40px_-12px_rgba(11,15,23,0.22)] overflow-hidden">
        {/* Top accent hairline */}
        <div className="h-1 w-full bg-gradient-to-r from-[#0b0f17] via-emerald-600 to-[#c8ff2e]" />

        <div className="p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Left Content */}
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0b0f17] text-[#c8ff2e] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                <FileText className="w-5 h-5" />
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-[#0b0f17]">
                    Terms &amp; Conditions and Privacy Policy
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-800">
                    <ShieldCheck className="w-3 h-3" />
                    UPDATED
                  </span>
                </div>

                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-2xl">
                  By continuing to use AccessGuard, you agree to our{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0b0f17] underline decoration-emerald-600 underline-offset-2 hover:text-emerald-700"
                  >
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0b0f17] underline decoration-emerald-600 underline-offset-2 hover:text-emerald-700"
                  >
                    Privacy Policy
                  </Link>
                  , including authorized login anomaly monitoring, essential
                  security cookies, and data protection terms.
                </p>

                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-700 hover:text-[#0b0f17] transition-colors cursor-pointer pt-0.5"
                >
                  {expanded ? (
                    <>
                      Hide key terms
                      <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      View key terms summary
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleDecision("declined")}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleDecision("accepted")}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#c8ff2e]" />
                Accept Terms
              </button>
            </div>
          </div>

          {/* Expandable Summary Drawer */}
          <div
            className={`grid transition-all duration-300 ease-out ${
              expanded
                ? "grid-rows-[1fr] opacity-100 mt-4 pt-4 border-t border-slate-200"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="grid sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="font-bold text-[#0b0f17] mb-1">
                    Authorized Security Use
                  </div>
                  Only register Admin Consoles you own or have explicit
                  permission to monitor for unusual logins.
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="font-bold text-[#0b0f17] mb-1">
                    Encrypted Telemetry
                  </div>
                  Login IPs, resolved locations, and audit logs are encrypted
                  and never sold to third parties.
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="font-bold text-[#0b0f17] mb-1">
                    Flexible Subscriptions
                  </div>
                  Paid plans auto-renew on your chosen cycle and can be paused
                  anytime in Payment Methods.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
