import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  inverted?: boolean;
}

export function BrandLogo({
  size = "md",
  showTagline = false,
  inverted = false,
}: BrandLogoProps) {
  const iconDim = size === "sm" ? 32 : size === "lg" ? 44 : 38;
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        style={{ width: iconDim, height: iconDim }}
        className="relative shrink-0 overflow-hidden rounded-xl border border-slate-900/15 bg-[#08090a] shadow-sm"
      >
        <Image
          src="/accessguard-logo.png"
          alt="AccessGuard Logo"
          width={iconDim}
          height={iconDim}
          priority
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-bold tracking-tight ${
            inverted ? "text-white" : "text-[#0b0f17]"
          }`}
        >
          Access
          <span className={inverted ? "text-[#c8ff2e]" : "text-emerald-700"}>
            Guard
          </span>
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-mono uppercase tracking-[0.18em] mt-1 ${
              inverted ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Domain Security Portal
          </span>
        )}
      </div>
    </div>
  );
}
