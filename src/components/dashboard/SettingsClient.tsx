"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  User,
  ShieldCheck,
  KeyRound,
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Smartphone,
  Lock,
  Save,
} from "lucide-react";
import { ParticleField } from "@/components/ParticleField";
import { ClientSidebar } from "@/components/dashboard/ClientSidebar";
import type { QuotaInfo, UserProfile } from "@/types/dashboard";

interface SettingsClientProps {
  user: UserProfile;
  accountSecurity: {
    emailVerified: boolean;
    twoFactorEnabled: boolean;
    loginEmailAlerts: boolean;
    lastLoginLocation: string;
  };
  quota: QuotaInfo;
  openAlertsCount: number;
}

export function SettingsClient({
  user,
  accountSecurity,
  quota,
  openAlertsCount,
}: SettingsClientProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Profile & Email Alerts state
  const [name, setName] = useState(user.name);
  const [organization, setOrganization] = useState(user.organization);
  const [loginEmailAlerts, setLoginEmailAlerts] = useState(
    accountSecurity.loginEmailAlerts
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    accountSecurity.twoFactorEnabled
  );
  const [setupData, setSetupData] = useState<{
    secret: string;
    otpauthUrl: string;
  } | null>(null);
  const [starting2fa, setStarting2fa] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [confirming2fa, setConfirming2fa] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");
  const [disabling2fa, setDisabling2fa] = useState(false);
  const [showDisableForm, setShowDisableForm] = useState(false);
  const [twoFaError, setTwoFaError] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setSavingProfile(true);

    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, organization, loginEmailAlerts }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error || "Unable to update profile.");
        return;
      }
      showToast("Account settings saved.");
      router.refresh();
    } catch {
      setProfileError("Network error while saving settings.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleStart2FA() {
    setTwoFaError(null);
    setStarting2fa(true);
    try {
      const res = await fetch("/api/account/2fa/setup", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setTwoFaError(data.error || "Unable to start 2FA setup.");
        return;
      }
      setSetupData({ secret: data.secret, otpauthUrl: data.otpauthUrl });
    } catch {
      setTwoFaError("Network error while initializing 2FA.");
    } finally {
      setStarting2fa(false);
    }
  }

  async function handleEnable2FA(e: React.FormEvent) {
    e.preventDefault();
    setTwoFaError(null);
    setConfirming2fa(true);
    try {
      const res = await fetch("/api/account/2fa/enable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: totpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTwoFaError(data.error || "Invalid verification code.");
        return;
      }
      setTwoFactorEnabled(true);
      setSetupData(null);
      setTotpCode("");
      showToast("Two-Factor Authentication enabled!");
      router.refresh();
    } catch {
      setTwoFaError("Network error while enabling 2FA.");
    } finally {
      setConfirming2fa(false);
    }
  }

  async function handleDisable2FA(e: React.FormEvent) {
    e.preventDefault();
    setTwoFaError(null);
    setDisabling2fa(true);
    try {
      const res = await fetch("/api/account/2fa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: disablePassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTwoFaError(data.error || "Unable to disable 2FA.");
        return;
      }
      setTwoFactorEnabled(false);
      setDisablePassword("");
      setShowDisableForm(false);
      showToast("Two-Factor Authentication disabled.");
      router.refresh();
    } catch {
      setTwoFaError("Network error while disabling 2FA.");
    } finally {
      setDisabling2fa(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error || "Unable to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password updated successfully.");
    } catch {
      setPasswordError("Network error while updating password.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleCopySecret() {
    if (!setupData) return;
    try {
      await navigator.clipboard.writeText(setupData.secret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f8fafc] text-[#0b0f17] flex relative">
      <ParticleField count={28} linkDistance={115} opacity={0.45} theme="light" />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-900 bg-[#0b0f17] px-4 py-3 text-sm text-white shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-[#c8ff2e] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <ClientSidebar
        user={{ ...user, name, organization }}
        quota={quota}
        openAlertsCount={openAlertsCount}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto flex flex-col bg-telemetry-grid relative z-10">
        <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
          <div className="max-w-7xl w-full mx-auto px-5 lg:px-8 h-[68px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3">
                <h1 className="text-base sm:text-lg font-bold text-[#0b0f17] tracking-tight">
                  Account Settings
                </h1>
                <span className="hidden sm:block h-4 w-px bg-slate-300" />
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono font-bold ${
                    twoFactorEnabled
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-slate-100 text-slate-600"
                  }`}
                >
                  2FA {twoFactorEnabled ? "ENABLED" : "OFF"}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-4xl w-full mx-auto space-y-6">
          {/* 1. Profile & Login Email Alerts */}
          <form
            onSubmit={handleSaveProfile}
            className="glass-panel rounded-2xl p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0b0f17]">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Profile &amp; Login Notifications
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage your workspace identity and sign-in email alerts.
                  </p>
                </div>
              </div>
              {accountSecurity.emailVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-mono font-bold text-emerald-800">
                  <CheckCircle2 className="w-3 h-3" />
                  EMAIL VERIFIED
                </span>
              )}
            </div>

            {profileError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{profileError}</span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  Organization
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Your Company"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-mono text-slate-500 cursor-not-allowed"
              />
            </div>

            {/* Email Alert on Every Login Toggle */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#0b0f17]">
                    Email Alert on Every Login
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Send an instant security email with IP address, location,
                    and device details whenever your account signs in.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={loginEmailAlerts}
                onClick={() => setLoginEmailAlerts((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                  loginEmailAlerts ? "bg-emerald-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    loginEmailAlerts ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {savingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </button>
            </div>
          </form>

          {/* 2. Two-Factor Authentication (2FA) */}
          <section className="glass-panel rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0b0f17]">
                    Two-Factor Authentication (2FA)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Protect your sign-ins with a 6-digit code from Google
                    Authenticator, Authy, or 1Password.
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full border px-2.5 py-1 text-[10px] font-mono font-bold uppercase ${
                  twoFactorEnabled
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-slate-100 text-slate-600"
                }`}
              >
                {twoFactorEnabled ? "ACTIVE" : "NOT ENABLED"}
              </span>
            </div>

            {twoFaError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{twoFaError}</span>
              </div>
            )}

            {twoFactorEnabled ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-xs text-emerald-900 font-medium">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      Your account requires a 6-digit authenticator code on
                      every sign-in.
                    </span>
                  </div>
                  {!showDisableForm && (
                    <button
                      type="button"
                      onClick={() => setShowDisableForm(true)}
                      className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      Disable 2FA
                    </button>
                  )}
                </div>

                {showDisableForm && (
                  <form
                    onSubmit={handleDisable2FA}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                  >
                    <label className="block text-xs font-semibold text-slate-700">
                      Confirm your password to disable 2FA
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="password"
                        required
                        value={disablePassword}
                        onChange={(e) => setDisablePassword(e.target.value)}
                        placeholder="Enter current password"
                        className="flex-1 min-w-[200px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={disabling2fa}
                        className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                      >
                        {disabling2fa ? "Disabling..." : "Confirm Disable"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDisableForm(false);
                          setDisablePassword("");
                        }}
                        className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : setupData ? (
              <div className="grid sm:grid-cols-12 gap-6 items-start">
                <div className="sm:col-span-5 flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                      setupData.otpauthUrl
                    )}`}
                    alt="Scan this QR code in your authenticator app"
                    className="w-44 h-44 rounded-lg border border-slate-200"
                  />
                  <span className="text-[11px] font-mono text-slate-500 text-center">
                    Scan with Google Authenticator or Authy
                  </span>
                </div>

                <div className="sm:col-span-7 space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                      Or enter setup key manually
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                      <code className="font-mono text-xs font-bold text-emerald-800 break-all">
                        {setupData.secret}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopySecret}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b0f17] cursor-pointer shrink-0"
                      >
                        {copiedSecret ? (
                          <Check className="w-4 h-4 text-emerald-700" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleEnable2FA} className="space-y-3">
                    <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                      Enter 6-Digit Code to Activate
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={totpCode}
                      onChange={(e) =>
                        setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="000000"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-lg font-bold tracking-[0.35em] text-center text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={confirming2fa || totpCode.length !== 6}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                      >
                        {confirming2fa ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ShieldCheck className="w-4 h-4 text-[#c8ff2e]" />
                        )}
                        Verify &amp; Enable 2FA
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSetupData(null);
                          setTotpCode("");
                        }}
                        className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                  Add an extra layer of protection to your workspace. When
                  enabled, signing in requires both your password and a
                  time-based 6-digit code from your authenticator app.
                </p>
                <button
                  type="button"
                  disabled={starting2fa}
                  onClick={handleStart2FA}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {starting2fa ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4 text-[#c8ff2e]" />
                  )}
                  Enable 2FA
                </button>
              </div>
            )}
          </section>

          {/* 3. Change Password */}
          <form
            onSubmit={handleChangePassword}
            className="glass-panel rounded-2xl p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0b0f17]">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0b0f17]">
                  Change Password
                </h2>
                <p className="text-xs text-slate-500">
                  Update your account password (minimum 8 characters).
                </p>
              </div>
            </div>

            {passwordError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{passwordError}</span>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0b0f17] focus:border-[#0b0f17] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                {savingPassword ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                Update Password
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
