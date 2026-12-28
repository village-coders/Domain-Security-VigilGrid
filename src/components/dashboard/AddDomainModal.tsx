"use client";

import React, { useState } from "react";
import { X, Globe, Shield, Loader2, AlertCircle, Plus } from "lucide-react";
import type { DomainItem, QuotaInfo } from "@/types/dashboard";

interface AddDomainModalProps {
  open: boolean;
  quota: QuotaInfo;
  onClose: () => void;
  onCreated: (domain: DomainItem, quota: QuotaInfo) => void;
}

const ENVIRONMENTS = [
  { value: "production", label: "Production" },
  { value: "admin", label: "Admin Portal" },
  { value: "staging", label: "Staging" },
  { value: "internal", label: "Internal App" },
] as const;

const SENSITIVITIES = [
  {
    value: "balanced",
    label: "Balanced",
    desc: "Flags new countries and impossible travel.",
  },
  {
    value: "strict",
    label: "Strict",
    desc: "Flags new IPs, cities, and unfamiliar devices.",
  },
  {
    value: "paranoid",
    label: "Paranoid",
    desc: "Alerts on every unrecognized login baseline.",
  },
] as const;

export function AddDomainModal({
  open,
  quota,
  onClose,
  onCreated,
}: AddDomainModalProps) {
  const [hostname, setHostname] = useState("");
  const [label, setLabel] = useState("");
  const [environment, setEnvironment] = useState<
    "production" | "staging" | "admin" | "internal"
  >("admin");
  const [sensitivity, setSensitivity] = useState<
    "balanced" | "strict" | "paranoid"
  >("strict");
  const [maxFailedAttempts, setMaxFailedAttempts] = useState<number>(5);
  const [lockoutMinutes, setLockoutMinutes] = useState<number>(30);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const isFull = quota.used >= quota.limit;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isFull) return;

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hostname,
          label,
          environment,
          sensitivity,
          maxFailedAttempts,
          lockoutMinutes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to add admin console.");
        setLoading(false);
        return;
      }

      onCreated(data.domain, data.quota);
      setHostname("");
      setLabel("");
      setEnvironment("admin");
      setSensitivity("strict");
      setMaxFailedAttempts(5);
      setLockoutMinutes(30);
      setLoading(false);
      onClose();
    } catch {
      setError("Network error while adding admin console.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-slate-200 bg-white text-[#0b0f17] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0b0f17]">
                Add Admin Console
              </h2>
              <p className="text-xs font-mono text-slate-500">
                Slot {Math.min(quota.used + 1, quota.limit)} of {quota.limit}{" "}
                available
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="domain-hostname"
              className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
            >
              Admin Console URL / Hostname *
            </label>
            <input
              id="domain-hostname"
              type="text"
              required
              value={hostname}
              onChange={(e) => setHostname(e.target.value)}
              placeholder="e.g. admin.yourcompany.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <p className="text-[11px] text-slate-500">
              Protocols like <span className="font-mono">https://</span> and
              paths are automatically stripped.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="domain-label"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
              >
                Admin Console Label
              </label>
              <input
                id="domain-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Primary Admin Console"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] placeholder-slate-400 focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="domain-env"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600"
              >
                Environment
              </label>
              <select
                id="domain-env"
                value={environment}
                onChange={(e) =>
                  setEnvironment(
                    e.target.value as
                      | "production"
                      | "staging"
                      | "admin"
                      | "internal"
                  )
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {ENVIRONMENTS.map((env) => (
                  <option key={env.value} value={env.value}>
                    {env.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
              <Shield className="w-3.5 h-3.5 text-emerald-700" />
              Anomaly Detection Sensitivity
            </label>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {SENSITIVITIES.map((opt) => {
                const active = sensitivity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSensitivity(opt.value)}
                    className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                      active
                        ? "border-emerald-600 bg-emerald-50 text-[#0b0f17]"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="text-[11px] text-slate-600 mt-1 leading-snug">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per-Console Failed Login Attempt Lockout Rule */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
            <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
              Brute-Force Block Threshold (Per User / IP)
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="max-failed-attempts"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  Wrong Attempts Before Block
                </label>
                <div className="flex items-center gap-1.5">
                  {[3, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setMaxFailedAttempts(n)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                        maxFailedAttempts === n
                          ? "border-[#0b0f17] bg-[#0b0f17] text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-[#0b0f17]"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <input
                    id="max-failed-attempts"
                    type="number"
                    min={1}
                    max={50}
                    value={maxFailedAttempts}
                    onChange={(e) =>
                      setMaxFailedAttempts(
                        Math.max(1, Math.min(50, Number(e.target.value) || 1))
                      )
                    }
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="lockout-minutes"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  Block Duration
                </label>
                <select
                  id="lockout-minutes"
                  value={lockoutMinutes}
                  onChange={(e) => setLockoutMinutes(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={360}>6 hours</option>
                  <option value={1440}>24 hours</option>
                </select>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Blocks any user or IP address after{" "}
              <strong className="text-[#0b0f17]">{maxFailedAttempts}</strong>{" "}
              wrong credential attempts within{" "}
              <strong className="text-[#0b0f17]">{lockoutMinutes} min</strong>.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-[#0b0f17] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isFull}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Provisioning...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Admin Console
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
