"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Loader2,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Mail,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send reset link.");
        setLoading(false);
        return;
      }

      setSubmittedMessage(
        data.message ||
          "If an account exists for that email, a password reset link has been sent."
      );
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
      setLoading(false);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your work email and we'll send you a secure one-time reset link."
      footer={
        <>
          Remembered your password?{" "}
          <Link
            href="/login"
            className="text-emerald-700 hover:text-emerald-800 font-bold transition-colors"
          >
            Back to Sign In
          </Link>
        </>
      }
    >
      {submittedMessage ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Check your inbox</div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                {submittedMessage}
              </p>
            </div>
          </div>

          {devResetUrl && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-xs">
              <div className="font-mono font-bold uppercase text-amber-800">
                Local Development Reset Link
              </div>
              <p className="text-amber-900">
                No email provider configured yet. Click below to continue
                testing the reset flow:
              </p>
              <Link
                href={devResetUrl}
                className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-800 underline break-all"
              >
                Open Password Reset Page →
              </Link>
            </div>
          )}

          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 transition-all"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="reset-email"
              className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
            >
              Work Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="security@company.com"
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending Reset Link...
              </>
            ) : (
              <>
                Send Reset Link
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
