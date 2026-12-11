"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface SiteHeaderProps {
  isAuthenticated: boolean;
}

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/platform", label: "Platform" },
  { href: "/integrations", label: "Integrations" },
  { href: "/security", label: "Security" },
];

export function SiteHeader({ isAuthenticated }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#f4f3ee]/10 bg-[#08090a]/85 backdrop-blur-xl">
      <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-1 border-l border-[#f4f3ee]/10 pl-6">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-1.5 text-xs font-mono uppercase tracking-[0.14em] transition-all ${
                    active
                      ? "bg-[#f4f3ee]/10 text-[#c8ff2e] border border-[#c8ff2e]/30"
                      : "text-[#f4f3ee]/60 hover:text-[#f4f3ee] border border-transparent"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 bg-[#c8ff2e] text-[#08090a] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#d8ff66] transition-colors"
            >
              Open Console
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#f4f3ee]/75 hover:text-[#f4f3ee] border border-transparent hover:border-[#f4f3ee]/15 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-[#f4f3ee] text-[#08090a] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#c8ff2e] transition-colors"
              >
                Deploy Portal
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 border border-[#f4f3ee]/15 text-[#f4f3ee]/80 hover:text-white"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#f4f3ee]/10 bg-[#08090a] px-6 py-5 space-y-4">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2 text-xs font-mono uppercase tracking-[0.14em] ${
                    active
                      ? "bg-[#f4f3ee]/10 text-[#c8ff2e]"
                      : "text-[#f4f3ee]/70"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="flex gap-2 pt-3 border-t border-[#f4f3ee]/10">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center bg-[#c8ff2e] text-[#08090a] px-4 py-2.5 text-xs font-mono font-bold uppercase"
              >
                Open Console
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center border border-[#f4f3ee]/20 text-[#f4f3ee] px-4 py-2.5 text-xs font-mono uppercase"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center bg-[#c8ff2e] text-[#08090a] px-4 py-2.5 text-xs font-mono font-bold uppercase"
                >
                  Deploy Portal
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
