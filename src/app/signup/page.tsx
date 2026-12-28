"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";

export default function SignupPage() {
  const [step, setStep] = useState<"register" | "verify">("register");
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [verificationCode, setVerificationCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordStrong = password.length >= 8;

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!passwordStrong) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, organization, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        setLoading(false);
        return;
      }

      setDevCode(data.devCode || null);
      setInfo(
        data.message || `We sent a 6-digit verification code to ${email}.`
      );
      setStep("verify");
      setLoading(false);
    } catch {
      setError("Network error while creating account. Please try again.");
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, code: verificationCode }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Verification failed.");
        setLoading(false);
        return;
      }

      setInfo("Account verified! Redirecting to your dashboard...");
      window.location.assign("/dashboard");
    } catch {
      setError("Network error while verifying code.");
      setLoading(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to resend code.");
        return;
      }
      setDevCode(data.devCode || null);
      setInfo(data.message || "Fresh verification code sent.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthShell
      title={
        step === "verify"
          ? "Verify your email address"
          : "Create your domain security portal"
      }
      subtitle={
        step === "verify"
          ? `Enter the 6-digit verification code sent to ${email} to activate your account.`
          : "Provision your workspace and verify your email to start securing your admin consoles."
      }
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-emerald-700 hover:text-emerald-800 font-bold transition-colors"
          >
            Sign in instead
          </Link>
        </>
      }
    >
      {step === "verify" ? (
        <form onSubmit={handleVerify} className="space-y-4">
          {info && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 font-semibold">
              <MailCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{info}</span>
            </div>
          )}

          {devCode && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-mono text-amber-900">
              Dev Mode Verification Code: <strong>{devCode}</strong>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="verify-code"
              className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
            >
              6-Digit Verification Code
            </label>
            <input
              id="verify-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              autoFocus
              value={verificationCode}
              onChange={(e) =>
                setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-2xl font-bold tracking-[0.4em] text-center text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading || verificationCode.length !== 6}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying Account...
              </>
            ) : (
              <>
                Verify &amp; Enter Dashboard
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="flex items-center justify-between pt-2 text-xs">
            <span className="text-slate-500">Didn&apos;t receive the code?</span>
            <button
              type="button"
              disabled={resending}
              onClick={handleResend}
              className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:text-emerald-900 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
              />
              {resending ? "Sending..." : "Resend Code"}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSignup} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="organization"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
              >
                Organization
              </label>
              <input
                id="organization"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Acme Security"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
            >
              Work Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0b0f17] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-xs pt-0.5">
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  passwordStrong ? "text-emerald-600" : "text-slate-300"
                }`}
              />
              <span
                className={
                  passwordStrong
                    ? "text-emerald-700 font-semibold"
                    : "text-slate-500"
                }
              >
                At least 8 characters
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending Verification Code...
              </>
            ) : (
              <>
                Create Account &amp; Verify Email
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
