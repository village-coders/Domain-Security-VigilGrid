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
    q: "Can I test anomaly alerts before connecting a live production app?",
    a: "Yes. Inside the dashboard, every registered domain includes a one-click Simulate Unusual Login trigger that injects realistic foreign IP and impossible-travel events through the exact same scoring pipeline so you can verify triage workflows immediately.",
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
    <div className="divide-y divide-[#f4f3ee]/12 border-y border-[#f4f3ee]/12">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <span className="text-base font-medium text-[#f4f3ee] group-hover:text-[#c8ff2e] transition-colors">
                <span className="font-mono text-xs text-[#f4f3ee]/40 mr-3">
                  0{idx + 1}
                </span>
                {item.q}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#f4f3ee]/50 shrink-0 transition-transform ${
                  isOpen ? "rotate-180 text-[#c8ff2e]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="pb-5 pl-8 text-sm text-[#f4f3ee]/65 leading-relaxed max-w-2xl">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
