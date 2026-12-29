"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrong = password.length >= 8;
  const passwordsMatch =
    password.length > 0 && password === confirmPassword;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Reset token is missing. Please request a new reset link.");
      return;
    }
    if (!passwordStrong) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        router.push("/login");
      }, 2200);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">Password updated</div>
            <p className="text-xs text-emerald-800">
              Your password has been reset successfully. Redirecting you to Sign
              In...
            </p>
          </div>
        </div>
        <Link
          href="/login"
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 transition-all"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!token && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            No reset token found in this link.{" "}
            <Link href="/forgot-password" className="font-bold underline">
              Request a new link
            </Link>
            .
          </span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="new-password"
          className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
        >
          New Password
        </label>
        <div className="relative">
          <input
            id="new-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-11 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0b0f17] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirm-password"
          className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
        >
          Confirm New Password
        </label>
        <input
          id="confirm-password"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your new password"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
        />
      </div>

      <div className="space-y-1 text-xs pt-0.5">
        <div className="flex items-center gap-1.5">
          <CheckCircle2
            className={`w-3.5 h-3.5 ${
              passwordStrong ? "text-emerald-600" : "text-slate-300"
            }`}
          />
          <span
            className={
              passwordStrong ? "text-emerald-700 font-semibold" : "text-slate-500"
            }
          >
            At least 8 characters
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2
            className={`w-3.5 h-3.5 ${
              passwordsMatch ? "text-emerald-600" : "text-slate-300"
            }`}
          />
          <span
            className={
              passwordsMatch ? "text-emerald-700 font-semibold" : "text-slate-500"
            }
          >
            Passwords match
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !token}
        className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Updating Password...
          </>
        ) : (
          <>
            Save New Password
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password for your Access Guards operator account."
      footer={
        <>
          Need a new reset link?{" "}
          <Link
            href="/forgot-password"
            className="text-emerald-700 hover:text-emerald-800 font-bold transition-colors"
          >
            Request another
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 py-4">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading reset form...
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
