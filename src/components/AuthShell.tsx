import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Globe2, Lock, Check } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#08090a] text-[#f4f3ee] selection:bg-[#c8ff2e] selection:text-[#08090a] relative overflow-hidden">
      {/* Subtle ambient depth */}
      <div className="pointer-events-none absolute -top-48 -left-48 h-[520px] w-[520px] rounded-full bg-[#c8ff2e]/[0.04] blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-48 right-0 h-[460px] w-[460px] rounded-full bg-[#ff4d2e]/[0.05] blur-[140px]" />

      {/* Left Refined Architectural Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 xl:col-span-6 flex-col justify-between p-12 xl:p-16 border-r border-[#f4f3ee]/10 bg-[#0b0d10] relative overflow-hidden">
        {/* Subtle fine grid texture */}
        <div className="pointer-events-none absolute inset-0 bg-tactical-lines opacity-45" />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <BrandLogo size="sm" showTagline />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#f4f3ee]/50 hover:text-[#f4f3ee] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to site
          </Link>
        </div>

        {/* Center Calm Editorial & Orbital Composition */}
        <div className="relative z-10 my-auto max-w-md space-y-9">
          {/* Minimalist Animated Orbital Emblem */}
          <div className="relative w-28 h-28 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-[#f4f3ee]/10" />
            <div className="absolute inset-2 rounded-full border border-[#c8ff2e]/30 border-dashed animate-orbit-slow" />
            <div className="absolute inset-6 rounded-full border border-[#f4f3ee]/15 animate-orbit-reverse" />
            <div className="relative z-10 w-11 h-11 rounded-xl border border-[#c8ff2e]/40 bg-[#c8ff2e]/10 flex items-center justify-center shadow-[0_0_28px_rgba(200,255,46,0.12)]">
              <ShieldCheck className="w-5 h-5 text-[#c8ff2e]" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff2e]" />
              Operator Access Portal
            </div>
            <h2
              className="text-3xl xl:text-[38px] font-semibold tracking-[-0.03em] text-[#f4f3ee] leading-[1.12]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Zero-trust login defense for your domains.
            </h2>
            <p className="text-sm xl:text-[15px] text-[#f4f3ee]/55 leading-relaxed">
              Manage your secured domains, inspect flagged IP addresses
              and foreign locations, and triage anomalous sessions from one
              quiet, high-precision workspace.
            </p>
          </div>

          {/* Clean, Understated Capability List */}
          <ul className="space-y-3 pt-2 border-t border-[#f4f3ee]/10">
            {[
              "Isolated per-domain API keys & sensitivity rules",
              "Real-time geo-IP & impossible-travel scoring",
              "Instant session triage & revocable API keys",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm text-[#f4f3ee]/75"
              >
                <span className="w-5 h-5 rounded-md border border-[#c8ff2e]/30 bg-[#c8ff2e]/10 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#c8ff2e]" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Hairline Metadata */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-[#f4f3ee]/40 border-t border-[#f4f3ee]/10 pt-5">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#c8ff2e]" />
            HTTP-ONLY SESSION SECURITY
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5" />
            ENCRYPTED AUDIT LEDGER
          </span>
        </div>
      </aside>

      {/* Right Authentication Form Column */}
      <main className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 relative z-10">
        <div className="w-full max-w-[420px] mx-auto">
          <div className="lg:hidden flex items-center justify-between mb-10">
            <Link href="/">
              <BrandLogo size="sm" showTagline />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-mono text-[#f4f3ee]/55 hover:text-[#f4f3ee]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>

          <div className="mb-8 space-y-2">
            <h1
              className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#f4f3ee]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {title}
            </h1>
            <p className="text-sm text-[#f4f3ee]/55 leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="rounded-2xl border border-[#f4f3ee]/12 bg-[#0d0f12]/90 p-6 sm:p-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
            {children}
          </div>

          <div className="mt-6 text-center text-sm text-[#f4f3ee]/55">
            {footer}
          </div>
        </div>
      </main>
    </div>
  );
}
