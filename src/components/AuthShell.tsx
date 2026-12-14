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
    <div className="min-h-screen grid lg:grid-cols-12 bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white relative overflow-hidden">
      {/* Left High-Contrast Architectural Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 xl:p-16 border-r border-slate-200 bg-[#0b0f17] text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -left-40 h-[460px] w-[460px] rounded-full bg-[#c8ff2e]/[0.06] blur-[130px]" />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <BrandLogo size="sm" showTagline inverted />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to site
          </Link>
        </div>

        {/* Center Calm Editorial & Orbital Composition */}
        <div className="relative z-10 my-auto max-w-md space-y-9">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-slate-700" />
            <div className="absolute inset-2 rounded-full border border-[#c8ff2e]/35 border-dashed animate-orbit-slow" />
            <div className="absolute inset-6 rounded-full border border-slate-600 animate-orbit-reverse" />
            <div className="relative z-10 w-11 h-11 rounded-xl border border-[#c8ff2e]/45 bg-[#c8ff2e]/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#c8ff2e]" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff2e]" />
              Operator Access Portal
            </div>
            <h2 className="text-3xl xl:text-[38px] font-bold tracking-[-0.025em] text-white leading-[1.12]">
              Zero-trust login defense for your domains.
            </h2>
            <p className="text-sm xl:text-[15px] text-slate-300 leading-relaxed">
              Manage your secured domains, inspect flagged IP addresses and
              foreign locations, and triage anomalous sessions from one quiet,
              high-precision workspace.
            </p>
          </div>

          <ul className="space-y-3 pt-2 border-t border-slate-800">
            {[
              "Isolated per-domain API keys & sensitivity rules",
              "Real-time geo-IP & impossible-travel scoring",
              "Instant session triage & revocable API keys",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm text-slate-200"
              >
                <span className="w-5 h-5 rounded-md border border-[#c8ff2e]/35 bg-[#c8ff2e]/10 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#c8ff2e]" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Hairline Metadata */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-800 pt-5">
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

      {/* Right Crisp White Authentication Form Column */}
      <main className="lg:col-span-6 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 bg-[#f8fafc] relative z-10">
        <div className="w-full max-w-[430px] mx-auto">
          <div className="lg:hidden flex items-center justify-between mb-10">
            <Link href="/">
              <BrandLogo size="sm" showTagline />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-mono text-slate-600 hover:text-[#0b0f17]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>

          <div className="mb-8 space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0b0f17]">
              {title}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{subtitle}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {children}
          </div>

          <div className="mt-6 text-center text-sm text-slate-600">
            {footer}
          </div>
        </div>
      </main>
    </div>
  );
}
