"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  ShieldAlert,
  KeyRound,
  CreditCard,
  Receipt,
  BookOpen,
  Settings,
  LifeBuoy,
  LogOut,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import type { QuotaInfo, UserProfile } from "@/types/dashboard";

interface ClientSidebarProps {
  user: UserProfile;
  quota: QuotaInfo;
  openAlertsCount?: number;
  mobileMenuOpen: boolean;
  onCloseMobile: () => void;
}

export function ClientSidebar({
  user,
  quota,
  openAlertsCount = 0,
  mobileMenuOpen,
  onCloseMobile,
}: ClientSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    {
      href: "/dashboard",
      label: "Command Center",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/consoles",
      label: "Admin Consoles",
      icon: Globe,
      badge: `${quota.used}/${quota.limit > 0 ? quota.limit : 1}`,
    },
    {
      href: "/dashboard/anomalies",
      label: "Login Anomaly Feed",
      icon: ShieldAlert,
      badge: openAlertsCount > 0 ? `${openAlertsCount}` : undefined,
      isAlert: true,
    },
    {
      href: "/dashboard/api-keys",
      label: "API Keys",
      icon: KeyRound,
    },
    {
      href: "/dashboard/payment-methods",
      label: "Payment Methods",
      icon: CreditCard,
    },
    {
      href: "/dashboard/invoices",
      label: "Invoices & Billing",
      icon: Receipt,
    },
    {
      href: "/dashboard/support",
      label: "Support Tickets",
      icon: LifeBuoy,
    },
    {
      href: "/dashboard/settings",
      label: "Account Settings",
      icon: Settings,
    },
  ];

  return (
    <aside
      className={`fixed lg:static top-0 left-0 z-40 h-screen w-72 shrink-0 flex flex-col justify-between border-r border-slate-200 bg-white p-5 overflow-y-auto transition-transform duration-200 ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onCloseMobile}
          >
            <BrandLogo size="sm" showTagline />
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#0b0f17] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100"
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <item.icon
                    className={`w-4 h-4 ${
                      active ? "text-[#c8ff2e]" : "text-slate-500"
                    }`}
                  />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      item.isAlert
                        ? "bg-red-600 text-white"
                        : active
                          ? "bg-white/15 text-[#c8ff2e]"
                          : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            href="/docs"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onCloseMobile}
            className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-all"
          >
            <span className="inline-flex items-center gap-3">
              <BookOpen className="w-4 h-4 text-slate-500" />
              Documentation
            </span>
          </Link>
        </nav>
      </div>

      {/* Bottom User Profile & Sign Out */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <div className="flex items-center gap-3 px-1">
          <div className="w-9 h-9 rounded-xl bg-[#0b0f17] flex items-center justify-center text-xs font-mono font-bold text-[#c8ff2e]">
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#0b0f17] truncate">
              {user.name}
            </div>
            <div className="text-xs text-slate-500 truncate">
              {user.organization || user.email}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:text-red-700 hover:border-red-300 hover:bg-red-50 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
