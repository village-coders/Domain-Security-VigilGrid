"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "How does AccessGuard detect unusual logins across my domains?",
    a: "Every domain you register builds an isolated per-account behavioral baseline in our encrypted audit ledger. When a login arrives, our scoring engine compares the IP address, city, country, device fingerprint, and elapsed time since the previous session to detect unrecognized IPs, foreign locations, and physically impossible travel.",
  },
  {
    q: "How are multiple domains isolated inside a workspace?",
    a: "Each domain receives dedicated perimeter isolation, its own revocable API key, independent sensitivity rules (Balanced, Strict, or Paranoid), and a separate alert stream so security teams can manage production, admin, and staging surfaces cleanly.",
  },
  {
    q: "How do I verify ownership of my domains?",
    a: "Every domain you add can be verified in seconds using either a DNS TXT record (_accessguard.yourdomain.com) or an HTML <meta name=\"accessguard-verification\"> tag in your site's <head>.",
  },
  {
    q: "Does AccessGuard ever see my users' passwords or session tokens?",
    a: "Never. Your backend authenticates the user first and sends only minimal telemetry (accountEmail, ipAddress, and device). Passwords, MFA codes, and session cookies never leave your infrastructure.",
  },
  {
    q: "What if my server doesn't have IP geolocation set up?",
    a: "You don't need a geo-IP library. When you send only accountEmail and ipAddress to /api/ingest/login, AccessGuard automatically resolves the city, country, country code, and network ISP server-side before scoring.",
  },
  {
    q: "How is my portal authentication and audit telemetry protected?",
    a: "Portal accounts use salted password hashing and signed HTTP-only session cookies enforced at the edge. All domains, API keys, and login triage records are stored in an encrypted, isolated audit ledger.",
  },
];

export function SecurityFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 border-y border-slate-200">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <span className="text-base font-bold text-[#0b0f17] group-hover:text-emerald-700 transition-colors">
                <span className="font-mono text-xs text-slate-400 mr-3">
                  0{idx + 1}
                </span>
                {item.q}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                  isOpen ? "rotate-180 text-emerald-700" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="pb-5 pl-8 text-sm text-slate-600 leading-relaxed max-w-2xl">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
