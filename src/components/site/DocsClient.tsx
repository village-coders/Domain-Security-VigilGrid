"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  KeyRound,
  Terminal,
  Activity,
  Copy,
  Check,
  Play,
  Loader2,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { getPublicIngestEndpoint } from "@/lib/api-url";

interface DocsClientProps {
  isAuthenticated: boolean;
}

function buildCodeExamples(ingestUrl: string) {
  return {
    nextjs: `// app/api/auth/login/route.ts (Next.js App Router)
const verdict = await fetch("${ingestUrl}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.ACCESSGUARD_API_KEY!,
  },
  body: JSON.stringify({
    accountEmail: user.email,
    ipAddress: request.headers.get("x-forwarded-for") ?? "0.0.0.0",
    device: request.headers.get("user-agent") ?? "Unknown",
    outcome: passwordValid ? "success" : "failed",
  }),
}).then((r) => r.json());

if (verdict.blocked || verdict.severity === "critical") {
  // Block user/IP or trigger step-up MFA
}`,
    express: `// Express / Node.js login handler
app.post("/login", async (req, res) => {
  // 1. Check user credentials
  // 2. Report login attempt to Access Guards
  const response = await fetch("${ingestUrl}", {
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
  });
  const verdict = await response.json();
  if (verdict.blocked) return res.status(429).json({ error: "Too many failed attempts" });
  res.json({ ok: true, riskScore: verdict.riskScore });
});`,
    python: `# FastAPI / Django — login security telemetry hook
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
    php: `<?php
// Laravel / PHP — login telemetry webhook
$ch = curl_init("${ingestUrl}");
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => [
    "Content-Type: application/json",
    "x-api-key: " . getenv("ACCESSGUARD_API_KEY"),
  ],
  CURLOPT_POSTFIELDS => json_encode([
    "accountEmail" => $user->email,
    "ipAddress" => $_SERVER["REMOTE_ADDR"] ?? "0.0.0.0",
    "device" => $_SERVER["HTTP_USER_AGENT"] ?? "Unknown",
    "outcome" => $passwordValid ? "success" : "failed",
  ]),
]);
$verdict = json_decode(curl_exec($ch), true);`,
    curl: `curl -X POST ${ingestUrl} \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ag_live_your_console_api_key" \\
  -d '{
    "accountEmail": "admin@yourdomain.com",
    "ipAddress": "185.220.101.47",
    "device": "Linux x86_64 · Firefox 132",
    "outcome": "failed"
  }'`,
  };
}

type LangKey = keyof ReturnType<typeof buildCodeExamples>;

const SECTIONS = [
  { id: "quickstart", label: "Quickstart", icon: BookOpen },
  { id: "api-keys", label: "API Keys & Rotation", icon: KeyRound },
  { id: "ingest-api", label: "Ingest Login API", icon: Terminal },
  { id: "live-tester", label: "Live API Tester", icon: Play },
  { id: "scoring", label: "Anomaly Scoring", icon: Activity },
];

export function DocsClient({ isAuthenticated }: DocsClientProps) {
  const [lang, setLang] = useState<LangKey>("nextjs");
  const [copied, setCopied] = useState(false);
  const ingestUrl = getPublicIngestEndpoint("https://api.yourdomain.com");
  const CODE_EXAMPLES = buildCodeExamples(ingestUrl);

  // Live API Tester state
  const [apiKey, setApiKey] = useState("");
  const [accountEmail, setAccountEmail] = useState("admin@example.com");
  const [ipAddress, setIpAddress] = useState("185.220.101.47");
  const [device, setDevice] = useState("macOS 15 · Chrome 131");
  const [outcome, setOutcome] = useState<"success" | "failed">("success");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: number;
    ok: boolean;
    body: string;
  } | null>(null);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(CODE_EXAMPLES[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  async function handleRunLiveTest(e: React.FormEvent) {
    e.preventDefault();
    setTesting(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/ingest/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey.trim(),
        },
        body: JSON.stringify({
          accountEmail: accountEmail.trim(),
          ipAddress: ipAddress.trim(),
          device: device.trim(),
          outcome,
        }),
      });
      const json = await res.json();
      setTestResult({
        status: res.status,
        ok: res.ok,
        body: JSON.stringify(json, null, 2),
      });
    } catch (err) {
      setTestResult({
        status: 0,
        ok: false,
        body: JSON.stringify(
          {
            error:
              err instanceof Error
                ? err.message
                : "Network error sending test request.",
          },
          null,
          2
        ),
      });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-start">
      {/* Left Static/Sticky Documentation Sidebar */}
      <aside className="lg:col-span-3 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
        <div className="space-y-6">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-emerald-700 mb-3">
              DOCUMENTATION
            </div>
            <nav className="space-y-1">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-colors"
                >
                  <s.icon className="w-4 h-4 text-emerald-700 shrink-0" />
                  {s.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="border border-slate-200 bg-[#f8fafc] p-4 space-y-3">
            <div className="text-xs font-mono font-bold text-[#0b0f17]">
              Need an API Key?
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every secured domain in your dashboard automatically receives an
              isolated <code className="font-mono text-emerald-800">ag_live_...</code>{" "}
              key—and you can generate a fresh key anytime.
            </p>
            <Link
              href={isAuthenticated ? "/dashboard" : "/signup"}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-[#0b0f17] text-white px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:bg-emerald-700 transition-colors"
            >
              {isAuthenticated ? "Open Dashboard" : "Get Started"}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Right Main Documentation Content */}
      <div className="lg:col-span-9 space-y-16 min-w-0">
        {/* 1. Quickstart */}
        <section id="quickstart" className="space-y-5 scroll-mt-24">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            01 // QUICKSTART
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#0b0f17]">
            Access Guards Developer Documentation
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
            Integrate real-time unusual login detection, automatic IP
            geolocation, and impossible-travel scoring into any web application
            in under 5 minutes using a single REST webhook.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            {[
              {
                step: "STEP 1",
                title: "Register Your Domain",
                body: "Open the dashboard, click Add Admin Console, enter your hostname, and choose Balanced, Strict, or Paranoid sensitivity.",
              },
              {
                step: "STEP 2",
                title: "Copy Your API Key",
                body: "Copy your domain's isolated ag_live_... key—and rotate it anytime from the dashboard if needed.",
              },
              {
                step: "STEP 3",
                title: "Stream Login Events",
                body: "Send a POST request to /api/ingest/login with your x-api-key whenever a user authenticates.",
              },
            ].map((card) => (
              <div
                key={card.step}
                className="border border-slate-200 bg-[#f8fafc] p-5 space-y-2"
              >
                <div className="font-mono text-[10px] font-bold text-emerald-700">
                  {card.step}
                </div>
                <div className="text-sm font-bold text-[#0b0f17]">
                  {card.title}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. API Keys & Rotation */}
        <section
          id="api-keys"
          className="space-y-5 pt-10 border-t border-slate-200 scroll-mt-24"
        >
          <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            02 // AUTHENTICATION &amp; KEY ROTATION
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0b0f17]">
            Generating &amp; Rotating Domain API Keys
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            Every domain in your dashboard is provisioned with an isolated{" "}
            <code className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-800 px-1.5 py-0.5">
              ag_live_...
            </code>{" "}
            API key. Pass it in the{" "}
            <code className="font-mono bg-slate-100 px-1.5 py-0.5">
              x-api-key
            </code>{" "}
            HTTP header on every ingestion call.
          </p>

          <div className="border border-slate-200 bg-white p-5 space-y-3 text-sm text-slate-700">
            <div className="font-bold text-[#0b0f17]">
              When &amp; how to generate a new API key:
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600">
              <li>
                Open your{" "}
                <Link
                  href="/dashboard"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  Dashboard
                </Link>{" "}
                and click the <strong>Rotate (↻)</strong> icon next to any
                domain&apos;s API key, or click <strong>Generate New Key</strong>{" "}
                inside the <strong>Integrate</strong> modal.
              </li>
              <li>
                Rotating a key immediately invalidates the previous key (old
                requests will receive{" "}
                <code className="font-mono text-red-600">401 Unauthorized</code>
                ).
              </li>
              <li>
                Store keys in server-side environment variables (e.g.{" "}
                <code className="font-mono">ACCESSGUARD_API_KEY</code>) and
                never expose them in public client-side bundles.
              </li>
            </ul>
          </div>
        </section>

        {/* 3. Ingest Login API + Multi-Language Examples */}
        <section
          id="ingest-api"
          className="space-y-6 pt-10 border-t border-slate-200 scroll-mt-24"
        >
          <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            03 // INGESTION ENDPOINT
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-2.5 py-1 bg-emerald-700 text-white font-mono text-xs font-bold">
              POST
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-mono text-[#0b0f17]">
              /api/ingest/login
            </h2>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            Call this endpoint right after your application verifies a
            user&apos;s credentials. Only{" "}
            <code className="font-mono bg-slate-100 px-1.5 py-0.5">
              accountEmail
            </code>{" "}
            is required—city, country, countryCode, and ISP are automatically
            resolved server-side from{" "}
            <code className="font-mono bg-slate-100 px-1.5 py-0.5">
              ipAddress
            </code>
            .
          </p>

          {/* Code Tabs */}
          <div className="border border-slate-900 bg-[#0b0f17] text-white overflow-hidden shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-[#06080d]">
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ["nextjs", "Next.js"],
                    ["express", "Express"],
                    ["python", "Python"],
                    ["php", "PHP"],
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
                onClick={handleCopyCode}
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
            <pre className="p-5 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
              <code>{CODE_EXAMPLES[lang]}</code>
            </pre>
          </div>
        </section>

        {/* 4. Working Live API Tester */}
        <section
          id="live-tester"
          className="space-y-6 pt-10 border-t border-slate-200 scroll-mt-24"
        >
          <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            04 // INTERACTIVE PLAYGROUND
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0b0f17]">
            Live API Tester
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            Paste one of your real domain{" "}
            <code className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-800 px-1.5 py-0.5">
              ag_live_...
            </code>{" "}
            API keys from your dashboard below to send a live request directly
            to <code className="font-mono">/api/ingest/login</code> and inspect
            the auto-resolved geolocation and risk verdict.
          </p>

          <div className="grid lg:grid-cols-12 border border-slate-200 bg-white shadow-xs">
            <form
              onSubmit={handleRunLiveTest}
              className="lg:col-span-6 p-6 space-y-4 border-b lg:border-b-0 lg:border-r border-slate-200"
            >
              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-bold uppercase text-slate-600">
                  x-api-key *
                </label>
                <input
                  type="text"
                  required
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="ag_live_..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-bold uppercase text-slate-600">
                  accountEmail *
                </label>
                <input
                  type="email"
                  required
                  value={accountEmail}
                  onChange={(e) => setAccountEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold uppercase text-slate-600">
                    ipAddress
                  </label>
                  <input
                    type="text"
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                    placeholder="8.8.8.8 or 185.220.101.47"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold uppercase text-slate-600">
                    device
                  </label>
                  <input
                    type="text"
                    value={device}
                    onChange={(e) => setDevice(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-bold uppercase text-slate-600">
                  outcome
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["success", "failed"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setOutcome(opt)}
                      className={`rounded-lg border px-3 py-2 text-xs font-mono font-bold uppercase cursor-pointer transition-colors ${
                        outcome === opt
                          ? "border-[#0b0f17] bg-[#0b0f17] text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-[#0b0f17]"
                      }`}
                    >
                      {opt === "success" ? "success (Valid Login)" : "failed (Wrong Credentials)"}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={testing}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b0f17] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Sending Request...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    Send Live Test Request
                  </>
                )}
              </button>
            </form>

            <div className="lg:col-span-6 bg-[#0b0f17] text-white p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs font-mono">
                <span className="text-slate-400">LIVE RESPONSE</span>
                {testResult && (
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      testResult.ok ? "text-[#c8ff2e]" : "text-[#ff4d2e]"
                    }`}
                  >
                    {testResult.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5" />
                    )}
                    HTTP {testResult.status}
                  </span>
                )}
              </div>

              <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed flex-1">
                <code>
                  {testResult
                    ? testResult.body
                    : `// Response JSON will appear here.\n// Try sending two requests with the same email\n// from 8.8.8.8 (US) and 185.220.101.47 (DE)\n// to see impossible-travel scoring live!`}
                </code>
              </pre>
            </div>
          </div>
        </section>

        {/* 5. Anomaly Scoring */}
        <section
          id="scoring"
          className="space-y-5 pt-10 border-t border-slate-200 scroll-mt-24"
        >
          <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
            05 // ANOMALY ENGINE
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0b0f17]">
            Risk Weights &amp; Sensitivity Multipliers
          </h2>
          <div className="border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-slate-500">
                  <th className="py-3 px-4">Signal</th>
                  <th className="py-3 px-4">Points</th>
                  <th className="py-3 px-4">Condition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {[
                  ["Unusual Country", "+42", "Country not seen in prior logins for this account"],
                  ["Impossible Travel", "+28", "Different country within 180 minutes of last login"],
                  ["Unrecognized IP", "+24", "IP address not present in account baseline"],
                  ["New City", "+22", "New city within a previously seen country"],
                  ["New Device", "+14", "Unrecognized browser / OS fingerprint"],
                ].map(([sig, pts, cond]) => (
                  <tr key={sig}>
                    <td className="py-3 px-4 font-bold text-[#0b0f17]">{sig}</td>
                    <td className="py-3 px-4 font-mono font-bold text-red-600">{pts}</td>
                    <td className="py-3 px-4 text-slate-600">{cond}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
