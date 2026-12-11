"use client";

import React, { useState } from "react";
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
import { ParticleField } from "@/components/ParticleField";

interface LandingInteractiveProps {
  isAuthenticated: boolean;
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
}: LandingInteractiveProps) {
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const scenario = SCENARIOS[activeScenarioIdx];

  const midX = (scenario.originCoords.x + scenario.rogueCoords.x) / 2;
  const midY = Math.min(scenario.originCoords.y, scenario.rogueCoords.y) - 52;
  const arcPath = `M ${scenario.originCoords.x} ${scenario.originCoords.y} Q ${midX} ${midY} ${scenario.rogueCoords.x} ${scenario.rogueCoords.y}`;

  // Animated radial SVG gauge calculation
  const gaugeRadius = 32;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference - (scenario.riskScore / 100) * gaugeCircumference;

  return (
    <div className="min-h-screen bg-[#08090a] text-[#f4f3ee] selection:bg-[#c8ff2e] selection:text-[#08090a]">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* HERO SECTION WITH ANIMATED ORBITAL & GEODESIC GRAPHICS */}
      <section className="border-b border-[#f4f3ee]/10 bg-tactical-lines relative overflow-hidden">
        {/* Ambient Green Particle Field */}
        <ParticleField count={52} linkDistance={135} opacity={0.85} />
        {/* Ambient kinetic glow orbs */}
        <div className="pointer-events-none absolute -top-24 left-1/4 w-[420px] h-[420px] rounded-full bg-[#c8ff2e]/[0.05] blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-10 w-[440px] h-[440px] rounded-full bg-[#ff4d2e]/[0.07] blur-[130px]" />

        <div className="max-w-[1380px] mx-auto grid lg:grid-cols-12 relative z-10">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 lg:border-r border-[#f4f3ee]/10 flex flex-col justify-between gap-10">
            <div className="space-y-7">
              <div className="flex items-center justify-between border-b border-[#f4f3ee]/10 pb-4 text-[11px] font-mono uppercase tracking-[0.18em]">
                <span className="inline-flex items-center gap-2 text-[#c8ff2e]">
                  <span className="w-2 h-2 rounded-full bg-[#c8ff2e] animate-pulse" />
                  DOMAIN SECURITY INTELLIGENCE
                </span>
                <span className="text-[#f4f3ee]/45">REAL-TIME DEFENSE</span>
              </div>

              <h1
                className="text-4xl sm:text-6xl xl:text-[64px] font-semibold tracking-[-0.035em] leading-[0.98] text-[#f4f3ee]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Every rogue IP.
                <br />
                Every foreign login.
                <br />
                <span className="text-[#ff4d2e]">Caught in transit.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#f4f3ee]/65 leading-relaxed max-w-xl">
                AccessGuard is a dedicated domain security platform. Connect your
                critical domains and expose unusual IP addresses, unexpected
                countries, and impossible-travel logins before hijacked sessions
                touch your infrastructure.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={isAuthenticated ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2.5 bg-[#c8ff2e] text-[#08090a] px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.14em] hover:bg-[#d8ff66] transition-all"
                >
                  {isAuthenticated
                    ? "Enter Command Center"
                    : "Initialize Workspace"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/platform"
                  className="inline-flex items-center gap-2 border border-[#f4f3ee]/20 bg-[#0d0f12] px-6 py-3.5 text-xs font-mono uppercase tracking-[0.14em] text-[#f4f3ee] hover:border-[#c8ff2e]/60 hover:text-[#c8ff2e] transition-all"
                >
                  Explore Platform
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Bottom Precision Telemetry Strip */}
            <div className="grid grid-cols-3 border-t border-[#f4f3ee]/10 pt-6 gap-4">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#f4f3ee]/45">
                  Coverage
                </div>
                <div
                  className="mt-1 text-2xl sm:text-3xl font-semibold font-mono text-[#f4f3ee]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  24/7 <span className="text-xs text-[#c8ff2e]">ACTIVE</span>
                </div>
              </div>
              <div className="border-l border-[#f4f3ee]/10 pl-4">
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#f4f3ee]/45">
                  Scoring Latency
                </div>
                <div
                  className="mt-1 text-2xl sm:text-3xl font-semibold font-mono text-[#f4f3ee]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  38<span className="text-xs text-[#f4f3ee]/50">ms</span>
                </div>
              </div>
              <div className="border-l border-[#f4f3ee]/10 pl-4">
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#f4f3ee]/45">
                  Defense Model
                </div>
                <div
                  className="mt-1 text-2xl sm:text-3xl font-semibold font-mono text-[#f4f3ee]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  ZERO<span className="text-xs text-[#c8ff2e]">-TRUST</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Animated Threat Visualizer */}
          <div className="lg:col-span-6 bg-[#0b0d10]/90 p-6 sm:p-10 flex flex-col justify-between gap-5">
            {/* Scenario Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#f4f3ee]/65">
                <Crosshair className="w-3.5 h-3.5 text-[#ff4d2e]" />
                Interactive Intercept Radar
              </div>
              <div className="inline-flex border border-[#f4f3ee]/15 bg-[#08090a]">
                {SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setActiveScenarioIdx(idx)}
                    className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      activeScenarioIdx === idx
                        ? "bg-[#f4f3ee] text-[#08090a] font-bold"
                        : "text-[#f4f3ee]/55 hover:text-[#f4f3ee]"
                    }`}
                  >
                    0{idx + 1} · {sc.title.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Animated Vector Map + Vertical Laser Scanline */}
            <div className="relative border border-[#f4f3ee]/12 bg-[#07080a] overflow-hidden">
              {/* Animated vertical scan beam */}
              <div className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-[#c8ff2e]/[0.07] to-transparent animate-scan-vertical z-10" />

              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#f4f3ee]/10 text-[10px] font-mono text-[#f4f3ee]/50 relative z-20 bg-[#07080a]/80">
                <span>
                  TARGET:{" "}
                  <strong className="text-[#f4f3ee]">{scenario.domain}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#ff4d2e] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d2e] animate-ping" />
                  {scenario.severity} ANOMALY
                </span>
              </div>

              <div className="relative px-3 py-4">
                <svg
                  viewBox="0 0 640 250"
                  className="w-full h-auto"
                  aria-label="Animated Geo-IP Intercept Vector Map"
                >
                  {/* Animated Orbital Target Rings behind map */}
                  <g opacity="0.22">
                    <circle
                      cx="320"
                      cy="125"
                      r="96"
                      fill="none"
                      stroke="#c8ff2e"
                      strokeWidth="0.8"
                      strokeDasharray="4 8"
                      className="animate-orbit-slow"
                    />
                    <circle
                      cx="320"
                      cy="125"
                      r="68"
                      fill="none"
                      stroke="#ff4d2e"
                      strokeWidth="0.8"
                      strokeDasharray="10 6"
                      className="animate-orbit-reverse"
                    />
                  </g>

                  {/* Meridian & Parallel Grid Lines */}
                  {[50, 100, 150, 200].map((y) => (
                    <line
                      key={`lat-${y}`}
                      x1="0"
                      y1={y}
                      x2="640"
                      y2={y}
                      stroke="rgba(244,243,238,0.06)"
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
                      stroke="rgba(244,243,238,0.06)"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Minimalist Continental Silhouettes */}
                  <g
                    fill="rgba(244,243,238,0.07)"
                    stroke="rgba(244,243,238,0.16)"
                    strokeWidth="0.75"
                  >
                    <path d="M55,62 L185,54 L212,92 L190,136 L142,155 L92,138 L66,105 Z" />
                    <path d="M168,162 L222,175 L210,232 L174,236 L154,195 Z" />
                    <path d="M302,58 L412,52 L428,96 L388,124 L318,118 L296,86 Z" />
                    <path d="M312,130 L402,132 L420,185 L378,234 L334,220 L304,168 Z" />
                    <path d="M424,54 L592,62 L608,136 L555,186 L498,198 L452,158 L428,112 Z" />
                    <path d="M526,204 L594,202 L600,236 L534,238 Z" />
                  </g>

                  {/* Geodesic Glow + Animated Dashed Arc */}
                  <path
                    d={arcPath}
                    fill="none"
                    stroke="rgba(255,77,46,0.28)"
                    strokeWidth="6"
                  />
                  <path
                    d={arcPath}
                    fill="none"
                    stroke="#ff4d2e"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    className="animate-dash-flow"
                  />

                  {/* Baseline Origin Node */}
                  <g>
                    <circle
                      cx={scenario.originCoords.x}
                      cy={scenario.originCoords.y}
                      r="5"
                      fill="#c8ff2e"
                    />
                    <circle
                      cx={scenario.originCoords.x}
                      cy={scenario.originCoords.y}
                      r="12"
                      fill="none"
                      stroke="#c8ff2e"
                      strokeOpacity="0.45"
                    />
                    <text
                      x={scenario.originCoords.x}
                      y={scenario.originCoords.y + 22}
                      textAnchor="middle"
                      fill="#c8ff2e"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      BASELINE: {scenario.originCity.toUpperCase()}
                    </text>
                  </g>

                  {/* Rogue Anomaly Node with Rotating Crosshair */}
                  <g>
                    <circle
                      cx={scenario.rogueCoords.x}
                      cy={scenario.rogueCoords.y}
                      r="6"
                      fill="#ff4d2e"
                    />
                    <circle
                      cx={scenario.rogueCoords.x}
                      cy={scenario.rogueCoords.y}
                      r="18"
                      fill="none"
                      stroke="#ff4d2e"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={scenario.rogueCoords.x}
                      y={scenario.rogueCoords.y - 22}
                      textAnchor="middle"
                      fill="#ff4d2e"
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
            <div className="grid sm:grid-cols-12 gap-4 items-center border border-[#f4f3ee]/12 bg-[#08090a] p-4">
              {/* Animated Radial SVG Risk Dial */}
              <div className="sm:col-span-4 flex items-center gap-3 sm:border-r border-[#f4f3ee]/10 sm:pr-4">
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle
                      cx="40"
                      cy="40"
                      r={gaugeRadius}
                      fill="none"
                      stroke="rgba(244,243,238,0.1)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#ff4d2e"
                      strokeWidth="6"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeOffset}
                      strokeLinecap="butt"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                    <span className="text-lg font-bold text-[#ff4d2e] leading-none">
                      {scenario.riskScore}
                    </span>
                    <span className="text-[9px] text-[#f4f3ee]/45">RISK</span>
                  </div>
                </div>
                <div className="font-mono text-[11px] space-y-1">
                  <div className="text-[#f4f3ee]/45">VELOCITY</div>
                  <div className="text-[#f4f3ee] font-semibold">
                    {scenario.distance}
                  </div>
                  <div className="text-[#ff4d2e]">in {scenario.elapsed}</div>
                </div>
              </div>

              {/* Account & Flagged Signals */}
              <div className="sm:col-span-8 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#f4f3ee] font-semibold">
                    {scenario.account}
                  </span>
                  <span className="text-[#c8ff2e]">{scenario.rogueIp}</span>
                </div>
                <div className="text-[11px] font-mono text-[#f4f3ee]/50">
                  {scenario.asn} · {scenario.device}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scenario.reasons.map((r) => (
                    <span
                      key={r}
                      className="inline-flex items-center gap-1 border border-[#ff4d2e]/35 bg-[#ff4d2e]/10 px-2 py-0.5 text-[10px] font-mono text-[#ff8b75]"
                    >
                      <ShieldAlert className="w-3 h-3 text-[#ff4d2e]" />
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MULTI-PAGE EXPLORATION HUB WITH ANIMATED GRAPHICS */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e] mb-3">
              ARCHITECTURE MODULES
            </div>
            <h2
              className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#f4f3ee]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Built for precision domain defense.
            </h2>
          </div>
          <p className="text-sm text-[#f4f3ee]/60 max-w-md">
            Explore dedicated breakdowns of our multi-domain perimeter engine,
            developer webhook integrations, and zero-trust security guarantees.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Card 1 -> /platform */}
          <Link
            href="/platform"
            className="group border border-[#f4f3ee]/12 bg-[#0b0d10] hover:border-[#c8ff2e]/60 transition-all p-7 flex flex-col justify-between gap-8"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono text-[#c8ff2e]">
                  <Layers className="w-4 h-4" />
                  01 // PLATFORM
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#f4f3ee]/40 group-hover:text-[#c8ff2e] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              {/* Animated 4-Slot Graphic */}
              <div className="border border-[#f4f3ee]/10 bg-[#07080a] p-4 space-y-2.5 animate-float">
                <div className="flex justify-between font-mono text-[10px] text-[#f4f3ee]/45">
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
                  <div className="h-8 border border-dashed border-[#f4f3ee]/25 flex items-center justify-center font-mono text-[10px] text-[#f4f3ee]/40">
                    +
                  </div>
                </div>
              </div>

              <h3
                className="text-2xl font-semibold text-[#f4f3ee]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Detection Engine &amp; Isolated Perimeters
              </h3>
              <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
                See how AccessGuard scores impossible travel, isolates each
                domain&apos;s telemetry stream, and surfaces instant triage actions.
              </p>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#c8ff2e]">
              Inspect Platform →
            </div>
          </Link>

          {/* Card 2 -> /integrations */}
          <Link
            href="/integrations"
            className="group border border-[#f4f3ee]/12 bg-[#0b0d10] hover:border-[#c8ff2e]/60 transition-all p-7 flex flex-col justify-between gap-8"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono text-[#c8ff2e]">
                  <Terminal className="w-4 h-4" />
                  02 // INTEGRATIONS
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#f4f3ee]/40 group-hover:text-[#c8ff2e] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              {/* Animated Webhook Flow Graphic */}
              <div className="border border-[#f4f3ee]/10 bg-[#07080a] p-4 animate-float-delayed">
                <svg viewBox="0 0 260 54" className="w-full h-12">
                  <rect
                    x="4"
                    y="12"
                    width="64"
                    height="30"
                    fill="#0d0f12"
                    stroke="rgba(244,243,238,0.25)"
                  />
                  <text
                    x="36"
                    y="31"
                    textAnchor="middle"
                    fill="#f4f3ee"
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
                    fill="rgba(200,255,46,0.12)"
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
                    fill="rgba(255,77,46,0.14)"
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

              <h3
                className="text-2xl font-semibold text-[#f4f3ee]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                One-Call REST API &amp; Code Hooks
              </h3>
              <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
                Copy ready-to-deploy Next.js, Express, Python, and cURL login
                hooks authenticated with per-domain API keys.
              </p>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#c8ff2e]">
              View Integrations →
            </div>
          </Link>

          {/* Card 3 -> /security */}
          <Link
            href="/security"
            className="group border border-[#f4f3ee]/12 bg-[#0b0d10] hover:border-[#c8ff2e]/60 transition-all p-7 flex flex-col justify-between gap-8"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono text-[#c8ff2e]">
                  <ShieldCheck className="w-4 h-4" />
                  03 // SECURITY
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#f4f3ee]/40 group-hover:text-[#c8ff2e] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              {/* Animated Shield Orbit Graphic */}
              <div className="border border-[#f4f3ee]/10 bg-[#07080a] p-3 flex items-center justify-center h-[74px]">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-[#c8ff2e]/35 border-dashed animate-orbit-slow" />
                  <div className="absolute inset-2 rounded-full border border-[#ff4d2e]/40 animate-orbit-reverse" />
                  <Lock className="w-4 h-4 text-[#c8ff2e]" />
                </div>
                <div className="ml-4 font-mono text-[10px] space-y-1">
                  <div className="text-[#c8ff2e]">HTTP-ONLY SESSIONS</div>
                  <div className="text-[#f4f3ee]/50">BCRYPT + SIGNED JWT</div>
                </div>
              </div>

              <h3
                className="text-2xl font-semibold text-[#f4f3ee]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Zero-Trust Architecture &amp; Briefing
              </h3>
              <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
                Compare AccessGuard against raw server logs, review our encryption
                controls, and read the technical engineering FAQ.
              </p>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#c8ff2e]">
              Read Security Specs →
            </div>
          </Link>
        </div>
      </section>

      {/* ANATOMY OF AN INTERCEPT — 38MS LIFECYCLE */}
      <section className="border-y border-[#f4f3ee]/10 bg-[#0b0d10]">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e] mb-3">
                <Clock className="w-3.5 h-3.5" />
                ANATOMY OF AN INTERCEPT
              </div>
              <h2
                className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#f4f3ee] leading-[1.05]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                What happens in 38 milliseconds.
              </h2>
            </div>
            <p className="text-sm text-[#f4f3ee]/60 max-w-md leading-relaxed">
              From the moment a user submits credentials on your domain to the
              instant an impossible-travel alert reaches your console—every step
              runs automatically with zero manual overhead.
            </p>
          </div>

          {/* 4-Stage Millisecond Pipeline */}
          <div className="relative">
            {/* Subtle connecting rail on desktop */}
            <div className="hidden lg:block absolute top-11 left-0 right-0 h-px bg-gradient-to-r from-[#c8ff2e]/40 via-[#f4f3ee]/20 to-[#ff4d2e]/50" />

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
              {[
                {
                  ms: "00ms",
                  step: "STAGE 01",
                  title: "Login Event Captured",
                  desc: "Your domain sends the account email, IP address, and user-agent via a single lightweight HTTPS call.",
                  accent: "text-[#c8ff2e] border-[#c8ff2e]/40 bg-[#c8ff2e]/10",
                },
                {
                  ms: "12ms",
                  step: "STAGE 02",
                  title: "Geo-IP & ISP Resolved",
                  desc: "AccessGuard automatically resolves city, country, and network ISP from the IP—no third-party geo SDK required.",
                  accent: "text-[#f4f3ee] border-[#f4f3ee]/25 bg-[#f4f3ee]/5",
                },
                {
                  ms: "26ms",
                  step: "STAGE 03",
                  title: "Baseline & Velocity Scored",
                  desc: "Compares against the account's historical login baseline to detect foreign origins, rogue IPs, and impossible travel.",
                  accent: "text-[#f4f3ee] border-[#f4f3ee]/25 bg-[#f4f3ee]/5",
                },
                {
                  ms: "38ms",
                  step: "STAGE 04",
                  title: "Verdict & Instant Alert",
                  desc: "Returns a real-time 0–100 risk verdict to your app and surfaces the flagged session in your security console.",
                  accent: "text-[#ff4d2e] border-[#ff4d2e]/45 bg-[#ff4d2e]/10",
                },
              ].map((stage) => (
                <div
                  key={stage.ms}
                  className="border border-[#f4f3ee]/12 bg-[#08090a] p-6 flex flex-col justify-between gap-6 hover:border-[#f4f3ee]/25 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-1 text-xs font-mono font-bold border ${stage.accent}`}
                    >
                      {stage.ms}
                    </span>
                    <span className="text-[10px] font-mono tracking-[0.18em] text-[#f4f3ee]/40">
                      {stage.step}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    <h3
                      className="text-lg font-semibold text-[#f4f3ee]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {stage.title}
                    </h3>
                    <p className="text-sm text-[#f4f3ee]/55 leading-relaxed">
                      {stage.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HIGH-STAKES LOGIN SURFACES & POSTURE SHOWCASE */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 border-b border-[#f4f3ee]/10">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left: Domain Surfaces Grid */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8ff2e]">
                <Globe2 className="w-3.5 h-3.5" />
                EVERY CRITICAL LOGIN SURFACE
              </div>
              <h2
                className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#f4f3ee] leading-[1.06]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Tailored protection for every domain you run.
              </h2>
              <p className="text-sm sm:text-base text-[#f4f3ee]/60 max-w-xl leading-relaxed">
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
                  desc: "Verify domain ownership via DNS TXT or HTML Meta tags and isolate internal tooling telemetry.",
                },
              ].map((surface) => (
                <div
                  key={surface.host}
                  className="border border-[#f4f3ee]/12 bg-[#0b0d10] p-5 space-y-3 hover:border-[#c8ff2e]/45 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="text-[#c8ff2e] truncate">
                      {surface.host}
                    </span>
                    <span className="text-[#f4f3ee]/45 shrink-0">
                      {surface.tag}
                    </span>
                  </div>
                  <h3
                    className="text-base font-semibold text-[#f4f3ee]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {surface.title}
                  </h3>
                  <p className="text-xs text-[#f4f3ee]/55 leading-relaxed">
                    {surface.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live-Styled Domain Defense Posture Panel */}
          <div className="lg:col-span-5 border border-[#f4f3ee]/12 bg-[#0b0d10] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#f4f3ee]/10 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-[#f4f3ee]">
                <Activity className="w-4 h-4 text-[#c8ff2e]" />
                DEFENSE POSTURE ENGINE
              </div>
              <span className="text-[10px] font-mono text-[#c8ff2e] px-2 py-0.5 border border-[#c8ff2e]/30 bg-[#c8ff2e]/10">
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
                  label: "Domain Ownership Verification",
                  detail: "DNS TXT record or HTML <meta> tag",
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
                      <div className="text-sm font-medium text-[#f4f3ee]">
                        {row.label}
                      </div>
                      <div className="text-xs text-[#f4f3ee]/45">
                        {row.detail}
                      </div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-[#c8ff2e] shrink-0" />
                  </div>
                  <div className="h-1 w-full bg-[#f4f3ee]/10">
                    <div
                      className="h-full bg-gradient-to-r from-[#c8ff2e] to-emerald-400"
                      style={{ width: row.pct }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#f4f3ee]/10 flex items-center justify-between gap-3">
              <div className="text-xs font-mono text-[#f4f3ee]/50">
                Ready to inspect the full engine?
              </div>
              <Link
                href="/security"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#c8ff2e] hover:text-[#d8ff66] transition-colors shrink-0"
              >
                Security Specs
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* THREATS ACCESSGUARD EXPOSES — CONCRETE ATTACK BREAKDOWN */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 border-b border-[#f4f3ee]/10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d2e] mb-3">
              <ShieldAlert className="w-3.5 h-3.5" />
              THREAT COVERAGE
            </div>
            <h2
              className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#f4f3ee] leading-[1.05]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Four intrusion patterns caught before damage spreads.
            </h2>
          </div>
          <p className="text-sm text-[#f4f3ee]/60 max-w-md leading-relaxed">
            Passwords leak, cookies get phished, and staff reuse credentials.
            AccessGuard watches the origin and physics of every sign-in so stolen
            access never goes unnoticed.
          </p>
        </div>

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
          ].map((item) => (
            <div
              key={item.code}
              className="border border-[#f4f3ee]/12 bg-[#0b0d10] p-6 sm:p-7 flex flex-col justify-between gap-5 hover:border-[#f4f3ee]/25 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 font-mono text-[10px]">
                  <span className="text-[#ff4d2e] font-bold tracking-wider">
                    {item.code}
                  </span>
                  <span className="px-2 py-0.5 border border-[#f4f3ee]/15 bg-[#08090a] text-[#f4f3ee]/65">
                    {item.signal}
                  </span>
                </div>
                <h3
                  className="text-xl font-semibold text-[#f4f3ee]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {item.title}
                </h3>
                <p className="text-sm text-[#f4f3ee]/60 leading-relaxed">
                  {item.what}
                </p>
              </div>

              <div className="pt-4 border-t border-[#f4f3ee]/10 text-xs font-mono text-[#c8ff2e]/90 leading-relaxed">
                → {item.action}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ENGINEERING GUARANTEES STRIP */}
      <section className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16">
        <div className="grid md:grid-cols-3 border border-[#f4f3ee]/12 divide-y md:divide-y-0 md:divide-x divide-[#f4f3ee]/12 bg-[#0b0d10]">
          {[
            {
              icon: Cpu,
              metric: "ZERO SDK",
              title: "Single REST Webhook",
              desc: "Works with Next.js, Express, Python, PHP, or any auth provider—no bloated client bundles.",
            },
            {
              icon: ShieldCheck,
              metric: "DNS + META",
              title: "Dual Ownership Verification",
              desc: "Verify any domain in seconds using either a DNS TXT record or a simple HTML <meta> tag.",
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
                <span className="text-[#c8ff2e] font-bold">{item.metric}</span>
                <item.icon className="w-4 h-4 text-[#f4f3ee]/45" />
              </div>
              <h3
                className="text-lg font-semibold text-[#f4f3ee]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {item.title}
              </h3>
              <p className="text-sm text-[#f4f3ee]/55 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* INVERTED HIGH-CONTRAST EDITORIAL CTA */}
      <section className="bg-[#f4f3ee] text-[#08090a]">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-20 lg:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#08090a]/60">
              <span className="w-2 h-2 bg-[#ff4d2e]" />
              READY FOR DEPLOYMENT
            </div>
            <h2
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] leading-[1.02]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Lock down your domains today.
            </h2>
            <p className="text-base text-[#08090a]/70 max-w-xl">
              Create your operator account, register your domains, and start
              catching unusual IP addresses and geo-location anomalies right
              now.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={isAuthenticated ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2.5 bg-[#08090a] text-[#f4f3ee] px-7 py-4 text-xs font-mono font-bold uppercase tracking-[0.15em] hover:bg-[#ff4d2e] hover:text-[#08090a] transition-colors"
            >
              {isAuthenticated ? "Open Dashboard" : "Create Free Portal"}
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 border border-[#08090a]/25 px-7 py-4 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#08090a] hover:bg-[#08090a]/5 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
