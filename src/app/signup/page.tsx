"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordStrong = password.length >= 8;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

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

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating account. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your domain security portal"
      subtitle="Provision your workspace and start securing your domains immediately."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[#c8ff2e] hover:text-[#d8ff66] font-medium transition-colors"
          >
            Sign in instead
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="name"
              className="block text-xs font-mono uppercase tracking-wider text-slate-400"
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
              className="w-full rounded-xl border border-[#f4f3ee]/12 bg-[#08090a] px-3.5 py-2.5 text-sm text-[#f4f3ee] placeholder-[#f4f3ee]/30 focus:border-[#c8ff2e]/70 focus:outline-none focus:ring-2 focus:ring-[#c8ff2e]/15 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="organization"
              className="block text-xs font-mono uppercase tracking-wider text-slate-400"
            >
              Organization
            </label>
            <input
              id="organization"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Acme Security"
              className="w-full rounded-xl border border-[#f4f3ee]/12 bg-[#08090a] px-3.5 py-2.5 text-sm text-[#f4f3ee] placeholder-[#f4f3ee]/30 focus:border-[#c8ff2e]/70 focus:outline-none focus:ring-2 focus:ring-[#c8ff2e]/15 transition-all"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-mono uppercase tracking-wider text-slate-400"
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
            placeholder="alex@company.com"
            className="w-full rounded-xl border border-[#f4f3ee]/12 bg-[#08090a] px-3.5 py-2.5 text-sm text-[#f4f3ee] placeholder-[#f4f3ee]/30 focus:border-[#c8ff2e]/70 focus:outline-none focus:ring-2 focus:ring-[#c8ff2e]/15 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-xs font-mono uppercase tracking-wider text-slate-400"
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
              className="w-full rounded-xl border border-[#f4f3ee]/12 bg-[#08090a] px-3.5 py-2.5 pr-11 text-sm text-[#f4f3ee] placeholder-[#f4f3ee]/30 focus:border-[#c8ff2e]/70 focus:outline-none focus:ring-2 focus:ring-[#c8ff2e]/15 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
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
                passwordStrong ? "text-[#c8ff2e]" : "text-[#f4f3ee]/25"
              }`}
            />
            <span
              className={passwordStrong ? "text-[#c8ff2e]" : "text-[#f4f3ee]/45"}
            >
              At least 8 characters
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#c8ff2e] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#08090a] hover:bg-[#d8ff66] disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Provisioning Workspace...
            </>
          ) : (
            <>
              Create Account &amp; Enter Dashboard
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
