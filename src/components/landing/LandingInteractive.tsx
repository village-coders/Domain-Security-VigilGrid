"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  ShieldAlert,
  Lock,
  Crosshair,
  Layers,
  Terminal,
  ShieldCheck,
  Globe2,
  Cpu,
  Clock,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PricingSection } from "@/components/site/PricingSection";
import { TermsBottomBanner } from "@/components/site/TermsBottomBanner";
import { ScrollReveal } from "@/components/site/ScrollReveal";
import { ParticleField } from "@/components/ParticleField";
import type { PlanTierKey, TierPlanBundle } from "@/lib/billing-plans";

interface LandingInteractiveProps {
  isAuthenticated: boolean;
  tiers: Record<PlanTierKey, TierPlanBundle>;
}

interface ThreatScenario {
  id: string;
  title: string;
  account: string;
  domain: string;
  originCity: string;
  originCoords: { x: number; y: number };
  rogueCity: string;
  rogueCoords: { x: number; y: number };
  rogueIp: string;
  asn: string;
  device: string;
  distance: string;
  elapsed: string;
  riskScore: number;
  severity: "CRITICAL" | "HIGH";
  reasons: string[];
}

const SCENARIOS: ThreatScenario[] = [
  {
    id: "impossible-travel",
    title: "Impossible Travel",
    account: "cfo@meridian-fin.io",
    domain: "vault.meridian-fin.io",
    originCity: "New York, US",
    originCoords: { x: 178, y: 122 },
    rogueCity: "Frankfurt, DE",
    rogueCoords: { x: 355, y: 102 },
    rogueIp: "185.220.101.47",
    asn: "AS24940 · Hetzner / Tor Exit",
    device: "Linux x86_64 · Firefox 132",
    distance: "6,204 km",
    elapsed: "11 min",
    riskScore: 96,
    severity: "CRITICAL",
    reasons: [
      "Impossible travel velocity (33,840 km/h)",
      "Unrecognized foreign IP address",
      "Tor exit node ASN signature",
    ],
  },
  {
    id: "foreign-ip",
    title: "Rogue Foreign IP",
    account: "devops@kestrelcloud.dev",
    domain: "admin.kestrelcloud.dev",
    originCity: "London, UK",
    originCoords: { x: 326, y: 98 },
    rogueCity: "Singapore, SG",
    rogueCoords: { x: 525, y: 196 },
    rogueIp: "103.21.244.14",
    asn: "AS14061 · DigitalOcean SGP1",
    device: "Windows 11 · Headless Chrome",
    distance: "10,855 km",
    elapsed: "24 min",
    riskScore: 89,
    severity: "CRITICAL",
    reasons: [
      "First-seen country (Singapore)",
      "Datacenter IP range on admin portal",
      "Automated browser fingerprint",
    ],
  },
  {
    id: "new-device",
    title: "Unfamiliar Device",
    account: "ops@heliohealth.com",
    domain: "portal.heliohealth.com",
    originCity: "San Francisco, US",
    originCoords: { x: 106, y: 128 },
    rogueCity: "Bucharest, RO",
    rogueCoords: { x: 392, y: 116 },
    rogueIp: "45.155.205.93",
    asn: "AS9009 · M247 Europe SRL",
    device: "Android 15 · Chrome Mobile",
    distance: "10,120 km",
    elapsed: "42 min",
    riskScore: 78,
    severity: "HIGH",
    reasons: [
      "Commercial VPN / proxy ASN",
      "Unrecognized mobile device",
      "Outside established geo-baseline",
    ],
  },
];

export function LandingInteractive({
  isAuthenticated,
  tiers,
}: LandingInteractiveProps) {
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [radarPaused, setRadarPaused] = useState(false);
  const scenario = SCENARIOS[activeScenarioIdx];

  useEffect(() => {
    if (radarPaused) return;
    const timer = window.setInterval(() => {
      setActiveScenarioIdx((prev) => (prev + 1) % SCENARIOS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [radarPaused]);

  const midX = (scenario.originCoords.x + scenario.rogueCoords.x) / 2;
  const midY = Math.min(scenario.originCoords.y, scenario.rogueCoords.y) - 52;
  const arcPath = `M ${scenario.originCoords.x} ${scenario.originCoords.y} Q ${midX} ${midY} ${scenario.rogueCoords.x} ${scenario.rogueCoords.y}`;

  const gaugeRadius = 32;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference - (scenario.riskScore / 100) * gaugeCircumference;

  return (
    <div className="min-h-screen bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* HERO SECTION: CRISP WHITE EDITORIAL + HIGH-CONTRAST OBSIDIAN RADAR */}
      <section className="border-b border-slate-200 bg-tactical-lines relative overflow-hidden">
        <ParticleField count={44} linkDistance={130} opacity={0.75} theme="light" />

        <div className="max-w-[1380px] mx-auto grid lg:grid-cols-12 relative z-10">
          {/* Left Editorial Column (Pure White Contrast) */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 lg:border-r border-slate-200 bg-white/80 backdrop-blur-[2px] flex flex-col justify-between gap-10">
            <div className="space-y-7">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 text-[11px] font-mono uppercase tracking-[0.16em]">
                <span className="inline-flex items-center gap-2 text-emerald-700 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  DOMAIN SECURITY INTELLIGENCE
                </span>
                <span className="text-slate-500 font-semibold">
                  REAL-TIME DEFENSE
                </span>
              </div>

              <h1 className="animate-hero-1 text-4xl sm:text-5xl xl:text-[58px] font-bold tracking-[-0.03em] leading-[1.03] text-[#0b0f17]">
                Every rogue IP.
                <br />
                Every foreign login.
                <br />
                <span className="text-red-600">Caught in transit.</span>
              </h1>

              <p className="animate-hero-2 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Access Guards is a dedicated domain security platform. Connect
                your critical domains and expose unusual IP addresses,
                unexpected countries, and impossible-travel logins before
                hijacked sessions touch your infrastructure.
              </p>

              <div className="animate-hero-3 flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={isAuthenticated ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2.5 bg-[#0b0f17] text-white px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.14em] hover:bg-emerald-700 transition-all shadow-sm"
                >
                  {isAuthenticated
                    ? "Enter Command Center"
                    : "Initialize Workspace"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/platform"
                  className="inline-flex items-center gap-2 border border-slate-300 bg-white px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#0b0f17] hover:border-[#0b0f17] hover:bg-slate-50 transition-all"
                >
                  Explore Platform
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Bottom Precision Telemetry Strip */}
            <div className="grid grid-cols-3 border-t border-slate-200 pt-6 gap-4">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 font-semibold">
                  Coverage
                </div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold font-mono text-[#0b0f17]">
                  24/7{" "}
                  <span className="text-xs text-emerald-700 font-bold">
                    ACTIVE
                  </span>
                </div>
              </div>
              <div className="border-l border-slate-200 pl-4">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 font-semibold">
                  Scoring Latency
                </div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold font-mono text-[#0b0f17]">
                  38<span className="text-xs text-slate-500">ms</span>
                </div>
              </div>
              <div className="border-l border-slate-200 pl-4">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 font-semibold">
                  Defense Model
                </div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold font-mono text-[#0b0f17]">
                  ZERO
                  <span className="text-xs text-emerald-700 font-bold">
                    -TRUST
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right High-Contrast White Telemetry Console */}
          <div className="lg:col-span-6 bg-[#f8fafc]/90 backdrop-blur-[2px] text-[#0b0f17] p-6 sm:p-10 flex flex-col justify-between gap-5">
            {/* Scenario Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-slate-700">
                <Crosshair className="w-3.5 h-3.5 text-red-600" />
                Interactive Intercept Radar
              </div>
              <div className="inline-flex border border-slate-300 bg-white shadow-2xs">
                {SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setRadarPaused(true);
                      setActiveScenarioIdx(idx);
                    }}
                    className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      activeScenarioIdx === idx
                        ? "bg-[#0b0f17] text-white font-bold"
                        : "text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100"
                    }`}
                  >
                    0{idx + 1} · {sc.title.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Animated Vector Map + Vertical Scanline on Crisp White */}
            <div className="relative border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-emerald-500/[0.08] to-transparent animate-scan-vertical z-10" />

              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 text-[10px] font-mono text-slate-500 relative z-20 bg-slate-50">
                <span>
                  TARGET:{" "}
                  <strong className="text-[#0b0f17]">{scenario.domain}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-red-600 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                  {scenario.severity} ANOMALY
                </span>
              </div>

              <div className="relative px-3 py-4">
                <svg
                  viewBox="0 0 640 250"
                  className="w-full h-auto"
                  aria-label="Animated Geo-IP Intercept Vector Map"
                >
                  <g opacity="0.35">
                    <circle
                      cx="320"
                      cy="125"
                      r="96"
                      fill="none"
                      stroke="#059669"
                      strokeWidth="0.9"
                      strokeDasharray="4 8"
                      className="animate-orbit-slow"
                    />
                    <circle
                      cx="320"
                      cy="125"
                      r="68"
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="0.9"
                      strokeDasharray="10 6"
                      className="animate-orbit-reverse"
                    />
                  </g>

                  {[50, 100, 150, 200].map((y) => (
                    <line
                      key={`lat-${y}`}
                      x1="0"
                      y1={y}
                      x2="640"
                      y2={y}
                      stroke="rgba(15,23,42,0.06)"
                      strokeWidth="1"
                    />
                  ))}
                  {[80, 160, 240, 320, 400, 480, 560].map((x) => (
                    <line
                      key={`lon-${x}`}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="250"
                      stroke="rgba(15,23,42,0.06)"
                      strokeWidth="1"
                    />
                  ))}

                  <g
                    fill="rgba(15,23,42,0.07)"
                    stroke="rgba(15,23,42,0.18)"
                    strokeWidth="0.8"
                  >
                    <path d="M55,62 L185,54 L212,92 L190,136 L142,155 L92,138 L66,105 Z" />
                    <path d="M168,162 L222,175 L210,232 L174,236 L154,195 Z" />
                    <path d="M302,58 L412,52 L428,96 L388,124 L318,118 L296,86 Z" />
                    <path d="M312,130 L402,132 L420,185 L378,234 L334,220 L304,168 Z" />
                    <path d="M424,54 L592,62 L608,136 L555,186 L498,198 L452,158 L428,112 Z" />
                    <path d="M526,204 L594,202 L600,236 L534,238 Z" />
                  </g>

                  <path
                    d={arcPath}
                    fill="none"
                    stroke="rgba(220,38,38,0.22)"
                    strokeWidth="6"
                  />
                  <path
                    d={arcPath}
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth="2.2"
                    strokeDasharray="6 6"
                    className="animate-dash-flow"
                  />

                  <g>
                    <circle
                      cx={scenario.originCoords.x}
                      cy={scenario.originCoords.y}
                      r="5"
                      fill="#047857"
                    />
                    <circle
                      cx={scenario.originCoords.x}
                      cy={scenario.originCoords.y}
                      r="12"
                      fill="none"
                      stroke="#047857"
                      strokeOpacity="0.45"
                    />
                    <text
                      x={scenario.originCoords.x}
                      y={scenario.originCoords.y + 22}
                      textAnchor="middle"
                      fill="#047857"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      BASELINE: {scenario.originCity.toUpperCase()}
                    </text>
                  </g>

                  <g>
                    <circle
                      cx={scenario.rogueCoords.x}
                      cy={scenario.rogueCoords.y}
                      r="6"
                      fill="#dc2626"
                    />
                    <circle
                      cx={scenario.rogueCoords.x}
                      cy={scenario.rogueCoords.y}
                      r="18"
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={scenario.rogueCoords.x}
                      y={scenario.rogueCoords.y - 22}
                      textAnchor="middle"
                      fill="#dc2626"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      ROGUE: {scenario.rogueCity.toUpperCase()}
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Animated Risk Dial + Packet Readout */}
            <div className="grid sm:grid-cols-12 gap-4 items-center border border-slate-200 bg-white p-4 shadow-xs">
              <div className="sm:col-span-4 flex items-center gap-3 sm:border-r border-slate-200 sm:pr-4">
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle
                      cx="40"
                      cy="40"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="6"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="6"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeOffset}
                      strokeLinecap="butt"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                    <span className="text-lg font-bold text-red-600 leading-none">
                      {scenario.riskScore}
                    </span>
                    <span className="text-[9px] font-semibold text-slate-500">
                      RISK
                    </span>
                  </div>
                </div>
                <div className="font-mono text-[11px] space-y-1">
                  <div className="text-slate-500 font-semibold">VELOCITY</div>
                  <div className="text-[#0b0f17] font-bold">
                    {scenario.distance}
                  </div>
                  <div className="text-red-600 font-bold">
                    in {scenario.elapsed}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-8 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#0b0f17] font-bold">
                    {scenario.account}
                  </span>
                  <span className="text-emerald-700 font-bold">
                    {scenario.rogueIp}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-500">
                  {scenario.asn} · {scenario.device}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scenario.reasons.map((r) => (
                    <span
                      key={r}
                      className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-mono font-semibold text-red-700"
                    >
                      <ShieldAlert className="w-3 h-3 text-red-600" />
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MULTI-PAGE EXPLORATION HUB */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        <ScrollReveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700 mb-3">
                ARCHITECTURE MODULES
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-[#0b0f17]">
                Built for precision domain defense.
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Explore dedicated breakdowns of our multi-domain perimeter engine,
              developer webhook integrations, and zero-trust security guarantees.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="up" delayMs={120}>
          <div className="grid lg:grid-cols-3 gap-6">
          {/* Card 1 -> /platform */}
          <Link
            href="/platform"
            className="group border border-slate-200 bg-white hover:border-[#0b0f17] hover:shadow-lg transition-all p-7 flex flex-col justify-between gap-8"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-emerald-700">
                  <Layers className="w-4 h-4" />
                  01 // PLATFORM
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0b0f17] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div className="border border-slate-200 bg-[#0b0f17] p-4 space-y-2.5 animate-float">
                <div className="flex justify-between font-mono text-[10px] text-slate-400">
                  <span>ISOLATED PERIMETER</span>
                  <span className="text-[#c8ff2e]">MULTI-DOMAIN</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <div className="h-8 bg-[#c8ff2e]/20 border border-[#c8ff2e]/60 flex items-center justify-center font-mono text-[10px] text-[#c8ff2e]">
                    01
                  </div>
                  <div className="h-8 bg-[#ff4d2e]/20 border border-[#ff4d2e]/70 flex items-center justify-center font-mono text-[10px] text-[#ff4d2e] animate-pulse">
                    02
                  </div>
                  <div className="h-8 bg-[#c8ff2e]/20 border border-[#c8ff2e]/60 flex items-center justify-center font-mono text-[10px] text-[#c8ff2e]">
                    03
                  </div>
                  <div className="h-8 border border-dashed border-slate-600 flex items-center justify-center font-mono text-[10px] text-slate-400">
                    +
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-bold text-[#0b0f17]">
                Detection Engine &amp; Isolated Perimeters
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                See how Access Guards scores impossible travel, isolates each
                domain&apos;s telemetry stream, and surfaces instant triage
                actions.
              </p>
            </div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 group-hover:text-[#0b0f17]">
              Inspect Platform →
            </div>
          </Link>

          {/* Card 2 -> /integrations */}
          <Link
            href="/integrations"
            className="group border border-slate-200 bg-white hover:border-[#0b0f17] hover:shadow-lg transition-all p-7 flex flex-col justify-between gap-8"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-emerald-700">
                  <Terminal className="w-4 h-4" />
                  02 // INTEGRATIONS
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0b0f17] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div className="border border-slate-200 bg-[#0b0f17] p-4 animate-float-delayed">
                <svg viewBox="0 0 260 54" className="w-full h-12">
                  <rect
                    x="4"
                    y="12"
                    width="64"
                    height="30"
                    fill="#111827"
                    stroke="rgba(255,255,255,0.28)"
                  />
                  <text
                    x="36"
                    y="31"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    AUTH APP
                  </text>
                  <line
                    x1="68"
                    y1="27"
                    x2="104"
                    y2="27"
                    stroke="#c8ff2e"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="animate-dash-flow"
                  />
                  <rect
                    x="104"
                    y="12"
                    width="58"
                    height="30"
                    fill="rgba(200,255,46,0.14)"
                    stroke="#c8ff2e"
                  />
                  <text
                    x="133"
                    y="31"
                    textAnchor="middle"
                    fill="#c8ff2e"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    SCORER
                  </text>
                  <line
                    x1="162"
                    y1="27"
                    x2="196"
                    y2="27"
                    stroke="#ff4d2e"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="animate-dash-flow"
                  />
                  <rect
                    x="196"
                    y="12"
                    width="60"
                    height="30"
                    fill="rgba(255,77,46,0.16)"
                    stroke="#ff4d2e"
                  />
                  <text
                    x="226"
                    y="31"
                    textAnchor="middle"
                    fill="#ff4d2e"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    ALERT
                  </text>
                </svg>
              </div>

              <h3 className="text-xl font-bold text-[#0b0f17]">
                One-Call REST API &amp; Code Hooks
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Copy ready-to-deploy Next.js, Express, Python, and cURL login
                hooks authenticated with per-domain API keys.
              </p>
            </div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 group-hover:text-[#0b0f17]">
              View Integrations →
            </div>
          </Link>

          {/* Card 3 -> /security */}
          <Link
            href="/security"
            className="group border border-slate-200 bg-white hover:border-[#0b0f17] hover:shadow-lg transition-all p-7 flex flex-col justify-between gap-8"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  03 // SECURITY
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0b0f17] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div className="border border-slate-200 bg-[#0b0f17] p-3 flex items-center justify-center h-[74px]">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-[#c8ff2e]/40 border-dashed animate-orbit-slow" />
                  <div className="absolute inset-2 rounded-full border border-[#ff4d2e]/45 animate-orbit-reverse" />
                  <Lock className="w-4 h-4 text-[#c8ff2e]" />
                </div>
                <div className="ml-4 font-mono text-[10px] space-y-1">
                  <div className="text-[#c8ff2e]">HTTP-ONLY SESSIONS</div>
                  <div className="text-slate-400">BCRYPT + SIGNED JWT</div>
                </div>
              </div>

              <h3 className="text-xl font-bold text-[#0b0f17]">
                Zero-Trust Architecture &amp; Briefing
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Compare Access Guards against raw server logs, review our
                encryption controls, and read the technical engineering FAQ.
              </p>
            </div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 group-hover:text-[#0b0f17]">
              Read Security Specs →
            </div>
          </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* ANATOMY OF AN INTERCEPT — 38MS LIFECYCLE */}
      <section className="border-y border-slate-200 bg-[#f6f8fa] overflow-hidden">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
          <ScrollReveal direction="up">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700 mb-3">
                  <Clock className="w-3.5 h-3.5" />
                  ANATOMY OF AN INTERCEPT
                </div>
                <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-[#0b0f17] leading-[1.06]">
                  What happens in 38 milliseconds.
                </h2>
              </div>
              <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                From the moment a user submits credentials on your domain to the
                instant an impossible-travel alert reaches your console—every step
                runs automatically with zero manual overhead.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delayMs={120}>
            <div className="relative">
              <div className="hidden lg:block absolute top-11 left-0 right-0 h-px bg-gradient-to-r from-emerald-500/60 via-slate-300 to-red-500/60 overflow-hidden">
                <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-emerald-600 to-transparent animate-scan-beam" />
              </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
              {[
                {
                  ms: "00ms",
                  step: "STAGE 01",
                  title: "Login Event Captured",
                  desc: "Your domain sends the account email, IP address, and user-agent via a single lightweight HTTPS call.",
                  accent: "text-emerald-800 border-emerald-300 bg-emerald-50",
                },
                {
                  ms: "12ms",
                  step: "STAGE 02",
                  title: "Geo-IP & ISP Resolved",
                  desc: "Access Guards automatically resolves city, country, and network ISP from the IP—no third-party geo SDK required.",
                  accent: "text-[#0b0f17] border-slate-300 bg-slate-100",
                },
                {
                  ms: "26ms",
                  step: "STAGE 03",
                  title: "Baseline & Velocity Scored",
                  desc: "Compares against the account's historical login baseline to detect foreign origins, rogue IPs, and impossible travel.",
                  accent: "text-[#0b0f17] border-slate-300 bg-slate-100",
                },
                {
                  ms: "38ms",
                  step: "STAGE 04",
                  title: "Verdict & Instant Alert",
                  desc: "Returns a real-time 0–100 risk verdict to your app and surfaces the flagged session in your security console.",
                  accent: "text-red-700 border-red-300 bg-red-50",
                },
              ].map((stage) => (
                <div
                  key={stage.ms}
                  className="border border-slate-200 bg-white p-6 flex flex-col justify-between gap-6 hover:border-[#0b0f17] transition-colors shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-1 text-xs font-mono font-bold border ${stage.accent}`}
                    >
                      {stage.ms}
                    </span>
                    <span className="text-[10px] font-mono tracking-[0.16em] text-slate-500 font-semibold">
                      {stage.step}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="text-lg font-bold text-[#0b0f17]">
                      {stage.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {stage.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </ScrollReveal>
        </div>
      </section>

      {/* HIGH-STAKES LOGIN SURFACES & POSTURE SHOWCASE */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 border-b border-slate-200 overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <ScrollReveal direction="left" className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-700">
                <Globe2 className="w-3.5 h-3.5" />
                EVERY CRITICAL LOGIN SURFACE
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-[#0b0f17] leading-[1.06]">
                Tailored protection for every domain you run.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                Different domains carry different risk profiles. Tune
                sensitivity independently—keep customer apps smooth while
                locking admin portals to strict or paranoid rules.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  host: "admin.yourdomain.com",
                  tag: "PARANOID MODE",
                  title: "Admin & Backoffice",
                  desc: "Flag every unrecognized IP, VPN exit node, or unfamiliar device touching privileged staff portals.",
                },
                {
                  host: "app.yourdomain.com",
                  tag: "STRICT MODE",
                  title: "Customer SaaS Portals",
                  desc: "Expose account takeovers and impossible-travel sessions without slowing down legitimate users.",
                },
                {
                  host: "auth.yourdomain.com",
                  tag: "GEO-VELOCITY",
                  title: "SSO & Identity Gateways",
                  desc: "Centralize login anomaly scoring across your core authentication entry point with instant JSON verdicts.",
                },
                {
                  host: "ops.yourdomain.com",
                  tag: "INTERNAL",
                  title: "Engineering & Staging",
                  desc: "Protect internal tooling and staging consoles with isolated API keys and instant key rotation.",
                },
              ].map((surface) => (
                <div
                  key={surface.host}
                  className="border border-slate-200 bg-[#f8fafc] p-5 space-y-3 hover:border-[#0b0f17] hover:bg-white transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="text-emerald-700 font-bold truncate">
                      {surface.host}
                    </span>
                    <span className="text-slate-500 font-semibold shrink-0">
                      {surface.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0b0f17]">
                    {surface.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {surface.desc}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>

          {/* Right High-Contrast Dark Posture Panel */}
          <ScrollReveal
            direction="right"
            delayMs={120}
            className="lg:col-span-5 border border-slate-900 bg-[#0b0f17] text-white p-6 sm:p-8 space-y-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-white">
                <Activity className="w-4 h-4 text-[#c8ff2e]" />
                DEFENSE POSTURE ENGINE
              </div>
              <span className="text-[10px] font-mono text-[#c8ff2e] px-2 py-0.5 border border-[#c8ff2e]/35 bg-[#c8ff2e]/10">
                ARMED
              </span>
            </div>

            <div className="space-y-4">
              {[
                {
                  label: "Automatic IP Geolocation",
                  detail: "City, Country & ISP resolved server-side",
                  pct: "100%",
                },
                {
                  label: "Impossible Travel Detection",
                  detail: "Cross-country velocity checks per account",
                  pct: "98%",
                },
                {
                  label: "On-Demand API Key Rotation",
                  detail: "Generate fresh ag_live keys in one click",
                  pct: "100%",
                },
                {
                  label: "One-Click Alert Triage",
                  detail: "Mark Safe or Flag & Revoke sessions",
                  pct: "100%",
                },
              ].map((row) => (
                <div key={row.label} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">
                        {row.label}
                      </div>
                      <div className="text-xs text-slate-400">{row.detail}</div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-[#c8ff2e] shrink-0" />
                  </div>
                  <div className="h-1 w-full bg-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-[#c8ff2e] to-emerald-400"
                      style={{ width: row.pct }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="text-xs font-mono text-slate-400">
                Ready to inspect the full engine?
              </div>
              <Link
                href="/security"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#c8ff2e] hover:text-white transition-colors shrink-0"
              >
                Security Specs
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* THREATS ACCESSGUARD EXPOSES */}
      <section className="bg-[#f6f8fa] border-b border-slate-200 overflow-hidden">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
          <ScrollReveal direction="up">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-red-600 mb-3">
                <ShieldAlert className="w-3.5 h-3.5" />
                THREAT COVERAGE
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-[#0b0f17] leading-[1.06]">
                Four intrusion patterns caught before damage spreads.
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Passwords leak, cookies get phished, and staff reuse credentials.
              Access Guards watches the origin and physics of every sign-in so
              stolen access never goes unnoticed.
            </p>
          </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                code: "VECTOR 01",
                title: "Impossible-Travel Account Takeovers",
                signal: "Cross-country login within < 3 hours",
                what: "An attacker uses phished credentials from another continent minutes after the real employee signed in from their office.",
                action:
                  "Flagged Critical (80–99) immediately with exact origin-to-rogue distance and elapsed minutes.",
              },
              {
                code: "VECTOR 02",
                title: "Foreign IP & Datacenter Impersonation",
                signal: "First-seen country + cloud/Tor ASN",
                what: "Automated scripts or remote intruders authenticate through residential proxies, Tor exit nodes, or cloud VPS servers.",
                action:
                  "Auto-resolves city, country, and ISP from the IP and surfaces the unrecognized network on your feed.",
              },
              {
                code: "VECTOR 03",
                title: "Unrecognized Device & Headless Logins",
                signal: "New OS / browser fingerprint delta",
                what: "A user who always logs in from macOS Chrome suddenly authenticates from Linux Firefox or an automated headless browser.",
                action:
                  "Adds device-delta weight to the risk score and highlights the exact user-agent mismatch.",
              },
              {
                code: "VECTOR 04",
                title: "Silent Admin Portal Compromises",
                signal: "Paranoid baseline enforcement",
                what: "Privileged staff accounts are targeted quietly off-hours from unfamiliar cities or mobile networks.",
                action:
                  "Paranoid sensitivity scales every deviation by 1.3× so operators can mark safe or flag for revocation immediately.",
              },
            ].map((item, idx) => (
              <ScrollReveal
                key={item.code}
                direction={idx % 2 === 0 ? "left" : "right"}
                delayMs={(idx % 2) * 100}
              >
                <div className="h-full border border-slate-200 bg-white p-6 sm:p-7 flex flex-col justify-between gap-5 hover:border-[#0b0f17] hover:-translate-y-1 hover:shadow-md transition-all duration-300 shadow-xs">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 font-mono text-[10px]">
                    <span className="text-red-600 font-bold tracking-wider">
                      {item.code}
                    </span>
                    <span className="px-2 py-0.5 border border-slate-200 bg-slate-50 text-slate-700 font-semibold">
                      {item.signal}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0b0f17]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.what}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 text-xs font-mono font-semibold text-emerald-800 leading-relaxed">
                  → {item.action}
                </div>
              </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SUBSCRIPTION PLANS SECTION */}
      <PricingSection
        tiers={tiers}
        isAuthenticated={isAuthenticated}
        compact
      />

      {/* ENGINEERING GUARANTEES STRIP */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16">
        <ScrollReveal direction="up">
          <div className="grid md:grid-cols-3 border border-slate-200 divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-white shadow-xs">
          {[
            {
              icon: Cpu,
              metric: "ZERO SDK",
              title: "Single REST Webhook",
              desc: "Works with Next.js, Express, Python, PHP, or any auth provider—no bloated client bundles.",
            },
            {
              icon: ShieldCheck,
              metric: "KEY ROTATION",
              title: "Instant API Key Generation",
              desc: "Generate or rotate isolated per-domain ag_live keys anytime directly from your dashboard.",
            },
            {
              icon: Lock,
              metric: "HTTP-ONLY",
              title: "Hardened Operator Portal",
              desc: "Protected with salted password hashing, signed edge sessions, and isolated per-domain API keys.",
            },
          ].map((item) => (
            <div key={item.title} className="p-7 space-y-3">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-emerald-700 font-bold">{item.metric}</span>
                <item.icon className="w-4 h-4 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-[#0b0f17]">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
        </ScrollReveal>
      </section>

      {/* INVERTED HIGH-CONTRAST DARK EDITORIAL CTA */}
      <section className="bg-[#0b0f17] text-white overflow-hidden">
        <ScrollReveal direction="scale">
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 lg:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
              <span className="w-2 h-2 bg-[#ff4d2e]" />
              READY FOR DEPLOYMENT
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.03]">
              Lock down your domains today.
            </h2>
            <p className="text-base text-slate-300 max-w-xl">
              Create your operator account, register your domains, and start
              catching unusual IP addresses and geo-location anomalies right
              now.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={isAuthenticated ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2.5 bg-[#c8ff2e] text-[#0b0f17] px-7 py-4 text-xs font-mono font-bold uppercase tracking-[0.15em] hover:bg-white transition-colors"
            >
              {isAuthenticated ? "Open Dashboard" : "Create Free Portal"}
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 border border-slate-600 px-7 py-4 text-xs font-mono font-bold uppercase tracking-[0.15em] text-white hover:border-white transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
        </ScrollReveal>
      </section>

      <SiteFooter />
      <TermsBottomBanner />
    </div>
  );
}
