"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  AlertCircle,
  Smartphone,
  MailCheck,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";

export default function LoginPage() {
  const [step, setStep] = useState<"credentials" | "2fa" | "verify_email">(
    "credentials"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [totpCode, setTotpCode] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email,
          password,
          totpCode: step === "2fa" ? totpCode : undefined,
        }),
      });

      const data = await res.json();

      if (res.status === 403 && data.code === "EMAIL_NOT_VERIFIED") {
        setStep("verify_email");
        setError(data.error || "Please verify your email address first.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Unable to sign in.");
        setLoading(false);
        return;
      }

      if (data.requiresTwoFactor) {
        setStep("2fa");
        setTotpCode("");
        setLoading(false);
        return;
      }

      setSuccess("Signed in! Redirecting to your dashboard...");
      window.location.assign("/dashboard");
    } catch {
      setError("Network error while signing in. Please try again.");
      setLoading(false);
    }
  }

  async function handleVerifyEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, code: verifyCode }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid verification code.");
        setLoading(false);
        return;
      }

      setSuccess("Email verified! Redirecting to your dashboard...");
      window.location.assign("/dashboard");
    } catch {
      setError("Network error while verifying email.");
      setLoading(false);
    }
  }

  async function handleResendCode() {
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
        setError(data.error || "Unable to resend verification code.");
        return;
      }
      setDevCode(data.devCode || null);
      setSuccess(data.message || "A new 6-digit code was sent to your email.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthShell
      title={
        step === "2fa"
          ? "Two-Factor Authentication"
          : step === "verify_email"
            ? "Verify your email first"
            : "Welcome back"
      }
      subtitle={
        step === "2fa"
          ? "Enter the 6-digit code from your authenticator app to complete sign-in."
          : step === "verify_email"
            ? `Your account (${email}) must be verified before signing in.`
            : "Sign in to access your security console and anomaly feed."
      }
      footer={
        <>
          Don&apos;t have a workspace yet?{" "}
          <Link
            href="/signup"
            className="text-emerald-700 hover:text-emerald-800 font-bold transition-colors"
          >
            Create an account
          </Link>
        </>
      }
    >
      {step === "verify_email" ? (
        <form onSubmit={handleVerifyEmail} className="space-y-4">
          {success && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 font-semibold">
              <MailCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{success}</span>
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
              htmlFor="login-verify-code"
              className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
            >
              6-Digit Verification Code
            </label>
            <input
              id="login-verify-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              autoFocus
              value={verifyCode}
              onChange={(e) =>
                setVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-2xl font-bold tracking-[0.4em] text-center text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading || verifyCode.length !== 6}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                Verify Email &amp; Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="flex items-center justify-between pt-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setStep("credentials");
                setError(null);
              }}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-[#0b0f17] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </button>
            <button
              type="button"
              disabled={resending}
              onClick={handleResendCode}
              className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:text-emerald-900 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
              />
              {resending ? "Sending..." : "Resend Code"}
            </button>
          </div>
        </form>
      ) : step === "2fa" ? (
        <form onSubmit={handleLoginSubmit} className="space-y-5">
          {success && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800 font-semibold">
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-center gap-3 text-xs text-slate-600">
            <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              Open your authenticator app and enter the 6-digit code for{" "}
              <strong className="font-mono text-[#0b0f17]">{email}</strong>.
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="totp-code"
              className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
            >
              6-Digit Authenticator Code
            </label>
            <input
              id="totp-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              autoFocus
              value={totpCode}
              onChange={(e) =>
                setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-2xl font-bold tracking-[0.4em] text-center text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading || totpCode.length !== 6}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying 2FA...
              </>
            ) : (
              <>
                Verify &amp; Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep("credentials");
              setTotpCode("");
              setError(null);
            }}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0b0f17] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Use another account
          </button>
        </form>
      ) : (
        <form onSubmit={handleLoginSubmit} className="space-y-5">
          {success && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800 font-semibold">
              <span>{success}</span>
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
              placeholder="security@company.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="password"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-11 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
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
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                Sign In to Portal
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
