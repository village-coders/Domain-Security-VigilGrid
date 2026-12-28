"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, X, ArrowUpRight } from "lucide-react";

const STORAGE_KEY = "accessguard_terms_consent_v1";

export function TermsBottomBanner() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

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
    }, 400);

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
      className={`fixed inset-x-0 bottom-0 z-50 w-screen border-t border-slate-200 bg-white/95 backdrop-blur-xl shadow-[0_-8px_30px_-10px_rgba(11,15,23,0.16)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      }`}
    >
      <div className="w-full px-5 sm:px-8 py-5 sm:py-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Compact Message */}
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-bold text-[#0b0f17]">
              Terms &amp; Conditions and Privacy Notice
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              We use essential security cookies and require agreement to our{" "}
              <span className="font-semibold text-[#0b0f17]">
                Terms &amp; Conditions
              </span>{" "}
              and{" "}
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0b0f17] underline decoration-slate-300 underline-offset-2 hover:text-emerald-700 hover:decoration-emerald-600 transition-colors"
              >
                Privacy Policy
              </Link>
              .{" "}
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-bold text-emerald-700 hover:text-[#0b0f17] underline underline-offset-2 transition-colors"
              >
                Read more
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </p>
          </div>

          {/* Actions */}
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
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 transition-all cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-[#c8ff2e]" />
              Accept
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
