"use client";

import React, { useState } from "react";
import { ShieldAlert, ArrowLeft, Loader2 } from "lucide-react";

interface ImpersonationBannerProps {
  targetName: string;
  targetEmail: string;
  adminName: string;
}

export function ImpersonationBanner({
  targetName,
  targetEmail,
  adminName,
}: ImpersonationBannerProps) {
  const [exiting, setExiting] = useState(false);

  async function handleReturn() {
    setExiting(true);
    try {
      const res = await fetch("/api/admin/stop-impersonate", {
        method: "POST",
      });
      if (res.ok) {
        window.location.assign("/dashboard/admin");
        return;
      }
    } finally {
      setExiting(false);
    }
  }

  return (
    <div className="w-full bg-amber-500 text-[#0b0f17] px-4 py-2 text-xs font-mono font-bold flex flex-wrap items-center justify-between gap-3 z-50 relative border-b border-amber-600">
      <div className="flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>
          IMPERSONATING: {targetName} ({targetEmail}) · Signed in by {adminName}
        </span>
      </div>
      <button
        type="button"
        disabled={exiting}
        onClick={handleReturn}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b0f17] text-white px-3 py-1 text-[11px] font-bold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
      >
        {exiting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <ArrowLeft className="w-3.5 h-3.5" />
        )}
        Return to Admin
      </button>
    </div>
  );
}
