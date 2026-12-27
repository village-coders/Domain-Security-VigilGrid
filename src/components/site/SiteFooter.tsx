import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="bg-[#f8fafc] border-t border-slate-200 text-[#0b0f17]">
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-14 grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <BrandLogo size="md" showTagline />
          <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
            Real-time domain security &amp; login defense platform engineered to
            expose unauthorized IP addresses, foreign locations, and
            impossible-travel sessions.
          </p>
        </div>

        <div className="lg:col-span-2 space-y-3 text-xs font-mono">
          <div className="text-slate-500 font-semibold uppercase tracking-widest">
            Explore
          </div>
          <ul className="space-y-2 text-slate-700">
            <li>
              <Link href="/" className="hover:text-emerald-700 transition-colors">
                Overview
              </Link>
            </li>
            <li>
              <Link
                href="/platform"
                className="hover:text-emerald-700 transition-colors"
              >
                Platform
              </Link>
            </li>
            <li>
              <Link
                href="/pricing"
                className="hover:text-emerald-700 transition-colors"
              >
                Pricing
              </Link>
            </li>
            <li>
              <Link
                href="/integrations"
                className="hover:text-emerald-700 transition-colors"
              >
                Integrations
              </Link>
            </li>
            <li>
              <Link
                href="/docs"
                className="hover:text-emerald-700 transition-colors"
              >
                Docs
              </Link>
            </li>
            <li>
              <Link
                href="/security"
                className="hover:text-emerald-700 transition-colors"
              >
                Security
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-3 text-xs font-mono">
          <div className="text-slate-500 font-semibold uppercase tracking-widest">
            Portal
          </div>
          <ul className="space-y-2 text-slate-700">
            <li>
              <Link
                href="/signup"
                className="hover:text-emerald-700 transition-colors"
              >
                Create Account
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="hover:text-emerald-700 transition-colors"
              >
                Operator Sign In
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="hover:text-emerald-700 transition-colors"
              >
                Command Center
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3 text-xs font-mono">
          <div className="text-slate-500 font-semibold uppercase tracking-widest">
            Perimeter Status
          </div>
          <div className="border border-slate-200 bg-white p-3.5 space-y-1.5 shadow-xs">
            <div className="flex items-center gap-2 text-emerald-700 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              ALL SENSORS NOMINAL
            </div>
            <div className="text-[11px] text-slate-500">
              Encrypted Audit Ledger · Active
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-slate-500">
          <span>
            © {new Date().getFullYear()} ACCESSGUARD DOMAIN SECURITY. ALL RIGHTS
            RESERVED.
          </span>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="hover:text-emerald-700 transition-colors"
            >
              PRIVACY POLICY
            </Link>
            <Link
              href="/terms"
              className="hover:text-emerald-700 transition-colors"
            >
              TERMS &amp; CONDITIONS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
