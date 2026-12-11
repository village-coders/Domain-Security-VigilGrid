import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="bg-[#08090a] border-t border-[#f4f3ee]/10">
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-14 grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <BrandLogo size="md" showTagline />
          <p className="text-xs text-[#f4f3ee]/50 leading-relaxed max-w-sm">
            Real-time domain security &amp; login defense platform engineered to
            expose unauthorized IP addresses, foreign locations, and
            impossible-travel sessions.
          </p>
        </div>

        <div className="lg:col-span-2 space-y-3 text-xs font-mono">
          <div className="text-[#f4f3ee]/40 uppercase tracking-widest">
            Explore
          </div>
          <ul className="space-y-2 text-[#f4f3ee]/70">
            <li>
              <Link href="/" className="hover:text-[#c8ff2e] transition-colors">
                Overview
              </Link>
            </li>
            <li>
              <Link
                href="/platform"
                className="hover:text-[#c8ff2e] transition-colors"
              >
                Platform
              </Link>
            </li>
            <li>
              <Link
                href="/integrations"
                className="hover:text-[#c8ff2e] transition-colors"
              >
                Integrations
              </Link>
            </li>
            <li>
              <Link
                href="/security"
                className="hover:text-[#c8ff2e] transition-colors"
              >
                Security
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-3 text-xs font-mono">
          <div className="text-[#f4f3ee]/40 uppercase tracking-widest">
            Portal
          </div>
          <ul className="space-y-2 text-[#f4f3ee]/70">
            <li>
              <Link
                href="/signup"
                className="hover:text-[#c8ff2e] transition-colors"
              >
                Create Account
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="hover:text-[#c8ff2e] transition-colors"
              >
                Operator Sign In
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="hover:text-[#c8ff2e] transition-colors"
              >
                Command Center
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3 text-xs font-mono">
          <div className="text-[#f4f3ee]/40 uppercase tracking-widest">
            Perimeter Status
          </div>
          <div className="border border-[#f4f3ee]/12 bg-[#0d0f12] p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-[#c8ff2e]">
              <span className="w-2 h-2 rounded-full bg-[#c8ff2e] animate-pulse" />
              ALL SENSORS NOMINAL
            </div>
            <div className="text-[11px] text-[#f4f3ee]/45">
              Encrypted Audit Ledger · Active
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#f4f3ee]/10">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-[#f4f3ee]/45">
          <span>
            © {new Date().getFullYear()} ACCESSGUARD DOMAIN SECURITY. ALL RIGHTS
            RESERVED.
          </span>
          <span>ZERO-TRUST DOMAIN SECURITY</span>
        </div>
      </div>
    </footer>
  );
}
