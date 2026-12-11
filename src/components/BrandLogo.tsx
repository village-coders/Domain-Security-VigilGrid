import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function BrandLogo({ size = "md", showTagline = false }: BrandLogoProps) {
  const iconDim = size === "sm" ? 32 : size === "lg" ? 44 : 38;
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        style={{ width: iconDim, height: iconDim }}
        className="relative shrink-0 overflow-hidden rounded-xl border border-[#c8ff2e]/30 bg-[#08090a] shadow-[0_0_20px_rgba(200,255,46,0.16)]"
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
          className={`${textSize} font-semibold tracking-tight text-white`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          Access<span className="text-[#c8ff2e]">Guard</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 mt-1">
            Domain Security Portal
          </span>
        )}
      </div>
    </div>
  );
}
