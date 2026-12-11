"use client";

import React, { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";

const SNIPPETS = {
  nextjs: `// Next.js App Router — city, country & ISP are auto-resolved from ipAddress
const verdict = await fetch("https://your-accessguard-host/api/ingest/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.ACCESSGUARD_DOMAIN_KEY!,
  },
  body: JSON.stringify({
    accountEmail: user.email,
    ipAddress: req.headers.get("x-forwarded-for") ?? "0.0.0.0",
    device: req.headers.get("user-agent"),
  }),
}).then((r) => r.json());

if (verdict.severity === "critical") {
  // Challenge with MFA or block session
}`,
  express: `// Express / Node.js — location & ISP resolved automatically from req.ip
await fetch("https://your-accessguard-host/api/ingest/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.ACCESSGUARD_DOMAIN_KEY,
  },
  body: JSON.stringify({
    accountEmail: req.body.email,
    ipAddress: req.ip,
    device: req.get("user-agent"),
  }),
});`,
  python: `# FastAPI / Django — location & ISP resolved automatically from IP
import os, requests

res = requests.post(
    "https://your-accessguard-host/api/ingest/login",
    headers={"x-api-key": os.environ["ACCESSGUARD_DOMAIN_KEY"]},
    json={
        "accountEmail": user.email,
        "ipAddress": request.client.host,
        "device": request.headers.get("user-agent"),
    },
    timeout=3,
)
verdict = res.json()`,
  curl: `curl -X POST https://your-accessguard-host/api/ingest/login \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ag_live_9f8a7b6c5d4e3f2a1b0c..." \\
  -d '{
    "accountEmail": "admin@yourdomain.com",
    "ipAddress": "185.220.101.47",
    "device": "Linux x86_64 · Firefox 132"
  }'`,
};

const SAMPLE_VERDICT = `{
  "eventId": "evt_67b9f4e2a10c9d31",
  "hostname": "admin.yourcompany.com",
  "riskScore": 94,
  "severity": "critical",
  "isAnomalous": true,
  "reasons": [
    "Unusual country detected (Germany)",
    "Impossible travel from San Francisco, United States within 14m",
    "Unrecognized IP address (185.220.101.47)"
  ]
}`;

type LangKey = keyof typeof SNIPPETS;

export function IntegrationsPlayground() {
  const [lang, setLang] = useState<LangKey>("nextjs");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SNIPPETS[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="grid lg:grid-cols-12 border border-[#f4f3ee]/12 bg-[#0b0d10]">
      {/* Request Snippet */}
      <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#f4f3ee]/12 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-[#f4f3ee]/10 bg-[#08090a]">
          <div className="flex flex-wrap gap-1">
            {(
              [
                ["nextjs", "Next.js"],
                ["express", "Express"],
                ["python", "Python"],
                ["curl", "cURL"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLang(key)}
                className={`px-3 py-1 text-[11px] font-mono uppercase cursor-pointer transition-colors ${
                  lang === key
                    ? "bg-[#c8ff2e] text-[#08090a] font-bold"
                    : "text-[#f4f3ee]/55 hover:text-[#f4f3ee]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#f4f3ee]/65 hover:text-[#c8ff2e] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#c8ff2e]" /> COPIED
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> COPY
              </>
            )}
          </button>
        </div>

        <pre className="p-6 text-xs font-mono text-[#f4f3ee]/85 overflow-x-auto leading-relaxed flex-1 bg-[#060708]">
          <code>{SNIPPETS[lang]}</code>
        </pre>
      </div>

      {/* JSON Verdict Response */}
      <div className="lg:col-span-5 flex flex-col bg-[#08090a]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#f4f3ee]/10">
          <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#f4f3ee]/65">
            <Terminal className="w-3.5 h-3.5 text-[#ff4d2e]" />
            Instant JSON Verdict
          </span>
          <span className="text-[10px] font-mono text-[#c8ff2e]">
            201 CREATED · 34ms
          </span>
        </div>
        <pre className="p-6 text-xs font-mono text-[#ff9b85] overflow-x-auto leading-relaxed flex-1">
          <code>{SAMPLE_VERDICT}</code>
        </pre>
      </div>
    </div>
  );
}
