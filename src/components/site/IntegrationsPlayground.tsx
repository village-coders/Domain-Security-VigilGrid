"use client";

import React, { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";
import { getPublicIngestEndpoint } from "@/lib/api-url";

function buildSnippets(ingestUrl: string) {
  return {
    nextjs: `// Next.js App Router — city, country & ISP are auto-resolved from ipAddress
const verdict = await fetch("${ingestUrl}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.ACCESSGUARD_API_KEY!,
  },
  body: JSON.stringify({
    accountEmail: user.email,
    ipAddress: req.headers.get("x-forwarded-for") ?? "0.0.0.0",
    device: req.headers.get("user-agent"),
    outcome: passwordValid ? "success" : "failed",
  }),
}).then((r) => r.json());

if (verdict.blocked || verdict.severity === "critical") {
  // Challenge with MFA or block session
}`,
    express: `// Express / Node.js — location & ISP resolved automatically from req.ip
const verdict = await fetch("${ingestUrl}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.ACCESSGUARD_API_KEY,
  },
  body: JSON.stringify({
    accountEmail: req.body.email,
    ipAddress: req.ip,
    device: req.get("user-agent"),
    outcome: passwordValid ? "success" : "failed",
  }),
}).then((r) => r.json());`,
    python: `# FastAPI / Django — location & ISP resolved automatically from IP
import os, requests

res = requests.post(
    "${ingestUrl}",
    headers={"x-api-key": os.environ["ACCESSGUARD_API_KEY"]},
    json={
        "accountEmail": user.email,
        "ipAddress": request.client.host,
        "device": request.headers.get("user-agent"),
        "outcome": "success" if password_valid else "failed",
    },
    timeout=3,
)
verdict = res.json()`,
    curl: `curl -X POST ${ingestUrl} \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ag_live_9f8a7b6c5d4e3f2a1b0c..." \\
  -d '{
    "accountEmail": "admin@yourdomain.com",
    "ipAddress": "185.220.101.47",
    "device": "Linux x86_64 · Firefox 132",
    "outcome": "failed"
  }'`,
  };
}

const SAMPLE_VERDICT = `{
  "eventId": "evt_67b9f4e2a10c9d31",
  "hostname": "admin.yourcompany.com",
  "riskScore": 99,
  "severity": "critical",
  "isAnomalous": true,
  "outcome": "failed",
  "blocked": true,
  "failedAttempts": 5,
  "maxFailedAttempts": 5,
  "reasons": [
    "Blocked: Exceeded 5 wrong-credential attempts (5/5) — locked for 30m",
    "Unusual country detected (Germany)",
    "Unrecognized IP address (185.220.101.47)"
  ]
}`;

type LangKey = keyof ReturnType<typeof buildSnippets>;

export function IntegrationsPlayground() {
  const [lang, setLang] = useState<LangKey>("nextjs");
  const [copied, setCopied] = useState(false);
  const SNIPPETS = buildSnippets(getPublicIngestEndpoint("https://api.yourdomain.com"));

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
    <div className="grid lg:grid-cols-12 border border-slate-900 bg-[#0b0f17] text-white shadow-xl">
      {/* Request Snippet */}
      <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-800 bg-[#070a10]">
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
                    ? "bg-[#c8ff2e] text-[#0b0f17] font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-300 hover:text-[#c8ff2e] cursor-pointer"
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

        <pre className="p-6 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed flex-1 bg-[#06080d]">
          <code>{SNIPPETS[lang]}</code>
        </pre>
      </div>

      {/* JSON Verdict Response */}
      <div className="lg:col-span-5 flex flex-col bg-[#0b0f17]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-slate-300">
            <Terminal className="w-3.5 h-3.5 text-[#ff4d2e]" />
            Instant JSON Verdict
          </span>
          <span className="text-[10px] font-mono text-[#c8ff2e]">
            201 CREATED · 34ms
          </span>
        </div>
        <pre className="p-6 text-xs font-mono text-rose-300 overflow-x-auto leading-relaxed flex-1">
          <code>{SAMPLE_VERDICT}</code>
        </pre>
      </div>
    </div>
  );
}
